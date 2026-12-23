// backfill-sponsor-comments.mjs — ON-DEMAND repair sweep for the disclosed
// sponsor SECOND comment on already-posted Facebook photo posts.
//
// WHY THIS EXISTS (and why it is usually a no-op):
//   The live poster (post-backlog-to-facebook.mjs) adds the sponsor comment at
//   post time to every NEW business/financing post (comment mode). So the only
//   posts this sweep ever has work for are:
//     • business/financing articles posted BEFORE the sponsor-comment feature
//       shipped (pre-2026-12-23), and
//     • posts whose sponsor comment was ATTEMPTED but soft-failed
//       (sponsor_status === 'failed') — e.g. a transient rate limit.
//   It NEVER re-posts a comment already marked 'posted', and it records 'na' for
//   non-sponsored articles so a second run skips them with no API call. Safe to
//   run anytime; if there is nothing to do it exits 0 having done nothing.
//
// It reuses the SAME manifest (analytics/posted.json) and the SAME comment
// builder (lib/fb-sponsor.mjs) as the live poster, so the comment text and the
// sponsor routing are byte-identical to both the live poster and the on-site CTA.
//
// Pacing: FB comment creation shares an app-level rate limit. This posts at most
// FB_BACKFILL_LIMIT comments per run (default 40 — well under the ceiling the OG
// re-scrape hit), with a short delay between calls, and STOPS GRACEFULLY the
// moment Facebook signals a rate limit (state is saved after every call, so a
// later run resumes exactly where it left off).
//
// Env:
//   FB_PAGE_ACCESS_TOKEN — system-user token (mints each Page's own token).
//   SITE_URL             — default https://negaraku.md (liveness only; unused here).
//   FB_BACKFILL_LIMIT    — max comments to post this run (default 40).
//   FB_BACKFILL_DELAY_MS — delay between comment posts (default 1200).
//   FB_DRY_RUN=1         — report what WOULD be posted; no API calls, no writes.

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import matter from 'gray-matter';
import {
  PAGES, LANGS, GRAPH, langFile, pageTokenFor, gfetch,
} from './lib/facebook.mjs';
import {
  loadManifest, saveManifest, entryFor, markSponsorComment,
} from './lib/fb-queue.mjs';
import { buildSponsorComment } from './lib/fb-sponsor.mjs';

const TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;
const DRY_RUN = process.env.FB_DRY_RUN === '1';
const LIMIT = Number(process.env.FB_BACKFILL_LIMIT) > 0 ? Number(process.env.FB_BACKFILL_LIMIT) : 40;
const DELAY_MS = Number.isFinite(Number(process.env.FB_BACKFILL_DELAY_MS)) ? Number(process.env.FB_BACKFILL_DELAY_MS) : 1200;

// Facebook rate-limit signals — when any of these come back we stop the run
// cleanly (not an error): a later run picks up the rest once the window resets.
// 4 app-level, 17 user-level, 32 page-level, 613 custom; subcode 2446079 is the
// "app has reached its rate limit" detail seen on comment creation.
const RATE_LIMIT_CODES = new Set([4, 17, 32, 613]);
const isRateLimited = (err) =>
  err && (RATE_LIMIT_CODES.has(err.code) || err.error_subcode === 2446079);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Entries worth considering: a live photo post whose FIRST comment is up
// (comment mode — confirms the Page accepts comments) and whose sponsor comment
// is not already resolved ('posted' = done, 'na' = known non-sponsor). So:
// undefined (never attempted) or 'failed' (soft-failed earlier) qualify.
function candidates(manifest) {
  const out = [];
  for (const [k, e] of Object.entries(manifest.posted || {})) {
    if (!e?.post_id || e.comment_status !== 'posted') continue;
    if (e.sponsor_status === 'posted' || e.sponsor_status === 'na') continue;
    const base = k.slice(0, k.lastIndexOf('#'));
    const lang = k.slice(k.lastIndexOf('#') + 1);
    if (!PAGES[lang] || !LANGS.includes(lang)) continue;
    out.push({ base, lang, post_id: e.post_id });
  }
  return out;
}

// Read the per-language frontmatter for a base (same file the live poster reads),
// so category/slug/sensitivity/sponsor match exactly. Null if unreadable.
async function frontmatter(base, lang) {
  const file = langFile(base, lang);
  if (!existsSync(file)) return null;
  try {
    return matter(await readFile(file, 'utf8')).data;
  } catch {
    return null;
  }
}

// Post one sponsor comment on an existing story. Returns { ok, rateLimited }.
async function postSponsorComment(storyId, text, pageToken) {
  const res = await gfetch(`${GRAPH}/${storyId}/comments`, {
    method: 'POST',
    body: new URLSearchParams({ message: text, access_token: pageToken }),
  }, { label: `sponsor-comment ${storyId}` });
  if (res.ok) return { ok: true, rateLimited: false };
  const j = await res.json().catch(() => ({}));
  const err = j?.error || {};
  const rateLimited = isRateLimited(err);
  console.error(`[fb-sponsor-backfill] COMMENT FAILED ${storyId}: ${JSON.stringify(err)}`);
  return { ok: false, rateLimited };
}

const tokenCache = new Map();
async function tokenFor(lang) {
  if (tokenCache.has(lang)) return tokenCache.get(lang);
  try {
    const tok = await pageTokenFor(PAGES[lang], TOKEN);
    tokenCache.set(lang, tok);
    return tok;
  } catch (err) {
    console.error(`[fb-sponsor-backfill] FAILED [${lang}] mint token:`, err.message);
    tokenCache.set(lang, null);
    return null;
  }
}

async function main() {
  const manifest = loadManifest();
  const cands = candidates(manifest);
  if (!cands.length) {
    console.log('[fb-sponsor-backfill] nothing to consider — every comment-mode post already has a resolved sponsor status. No-op.');
    return;
  }
  console.log(`[fb-sponsor-backfill] ${cands.length} candidate post(s) to evaluate (limit ${LIMIT}/run${DRY_RUN ? ', DRY_RUN' : ''}).`);

  const tally = { posted: 0, na: 0, failed: 0, skipped: 0 };
  let postedThisRun = 0;

  for (const c of cands) {
    if (postedThisRun >= LIMIT) {
      console.log(`[fb-sponsor-backfill] hit per-run limit (${LIMIT}) — stopping; a later run continues.`);
      tally.skipped = cands.length - (tally.posted + tally.na + tally.failed);
      break;
    }
    const data = await frontmatter(c.base, c.lang);
    if (!data) { console.warn(`[fb-sponsor-backfill] skip ${c.base} [${c.lang}]: unreadable frontmatter`); tally.skipped++; continue; }
    const text = buildSponsorComment(data, c.lang);

    // No sponsor applies (non-business, or sensitive) — record 'na' so this post
    // is never reconsidered. Cheap, no API call.
    if (!text) {
      if (!DRY_RUN) { markSponsorComment(manifest, c.base, c.lang, 'na'); saveManifest(manifest); }
      tally.na++;
      continue;
    }

    if (DRY_RUN) {
      console.log(`[fb-sponsor-backfill] DRY_RUN would comment on ${c.post_id} [${c.lang}] ${c.base}:\n${text.split('\n').map((l) => '    | ' + l).join('\n')}`);
      tally.posted++;
      postedThisRun++;
      continue;
    }

    const pageToken = await tokenFor(c.lang);
    if (!pageToken) { tally.failed++; continue; }

    const { ok, rateLimited } = await postSponsorComment(c.post_id, text, pageToken);
    markSponsorComment(manifest, c.base, c.lang, ok ? 'posted' : 'failed');
    saveManifest(manifest);
    if (ok) {
      tally.posted++;
      postedThisRun++;
      console.log(`[fb-sponsor-backfill] sponsor-comment [${c.lang}] ${c.post_id} → posted ✅ (${postedThisRun}/${LIMIT})`);
    } else {
      tally.failed++;
      if (rateLimited) {
        console.log('[fb-sponsor-backfill] Facebook rate limit reached — stopping cleanly; state saved, a later run resumes.');
        break;
      }
    }
    if (postedThisRun < LIMIT) await sleep(DELAY_MS);
  }

  console.log(`[fb-sponsor-backfill] done — posted ${tally.posted}, na ${tally.na}, failed ${tally.failed}, skipped ${tally.skipped}; ${Object.keys(manifest.posted).length} in manifest.`);
}

main().catch((err) => { console.error('[fb-sponsor-backfill] error:', err); process.exit(1); });
