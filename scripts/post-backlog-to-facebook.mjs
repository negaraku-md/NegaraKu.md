// post-backlog-to-facebook.mjs — post the EXISTING published corpus to the
// Facebook Pages as NATIVE IMAGE posts (each article's OG card), placing the
// article link per LINK_MODE.
//
// Why this is separate from post-to-facebook.mjs:
//  • post-to-facebook.mjs announces a NEW article as a link post (its push
//    trigger is currently paused during this backlog rollout).
//  • This poster drains the ~1,000-article backlog as a native photo (FB favours
//    photos over off-site link previews). The link goes either in the CAPTION
//    (default — visible, tappable, needs only pages_manage_posts) or in the
//    FIRST COMMENT (max reach — needs pages_manage_engagement at Advanced Access).
//  • Post ids are persisted the instant the photo posts, so a comment failure
//    never recreates a post; switching modes later is just FB_LINK_MODE.
//  • Attribution is preserved: the link is UTM-tagged (utm_source=facebook).
//
// Invoked with article files/bases (the daily queue passes the day's batch), or
// via the CHANGED_FILES env var. Each PUBLISHED article yields one post per
// language Page, in that language.
//
// Env:
//   FB_PAGE_ACCESS_TOKEN  — system-user token (mints each Page's own token).
//   SITE_URL              — default https://negaraku.md
//   FB_LINK_MODE          — 'caption' (default) or 'comment'.
//   FB_DRY_RUN=1          — log what would be posted, don't call the API.

import { readFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import matter from 'gray-matter';
import {
  PAGES, LANGS, LANG_POLICY, WINDOWS, GRAPH, localePrefix,
  articleBases, langFile, isPublishedBase,
  hashtags, withUtm, articleUrl, pillarOf, pageTokenFor, gfetch,
} from './lib/facebook.mjs';
import {
  loadManifest, saveManifest, isDone, hasPost, entryFor, markPost, markComment, markSponsorComment,
  listPublishedBases, nextForLang, perLangPerDay, postedTodayCountMYTForLang, isLangEnabled,
} from './lib/fb-queue.mjs';
// Sponsor funnel — SAME data + routing the on-site CTA uses (src/lib/sponsors.ts
// re-exports these). Reused here so the second FB comment matches the page.
import { resolveSponsor, sponsorUrl, SPONSOR_LABEL } from '../src/lib/sponsors.data.mjs';

const SITE_URL = process.env.SITE_URL ?? 'https://negaraku.md';
// OG cards are offloaded to Cloudflare R2 when OG_BASE_URL is set (the live
// config). When offloaded, the same-origin /og/* path 404s, so the photo URL
// MUST point at the R2 host — else Facebook rejects every post with code 324
// "Missing or invalid image file". Mirrors src/lib/og.ts (strip the /og prefix).
const OG_BASE = (process.env.OG_BASE_URL ?? '').replace(/\/+$/, '');
const TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;
const DRY_RUN = process.env.FB_DRY_RUN === '1';
// Queue mode: with no explicit files, drain the ranked backlog (the daily cron
// path). With files/CHANGED_FILES, post exactly those (manual/one-off).
const QUEUE = process.env.FB_BACKLOG_QUEUE === '1';
// Set only on GitHub `schedule` (cron) runs. The cron fires DAILY_TICKS times a
// day; each scheduled tick tops up toward the daily target (perLangPerDay), so a
// skipped 13:00 tick is self-healed by a later one AND the day's articles are
// spread across the ticks instead of dumped in one feed-flooding burst. Manual
// dispatches never set it, so a manual run always posts the full day's batch.
const SCHEDULED = process.env.FB_SCHEDULED === '1';
// Optional allow-list to restrict a run to specific languages, comma-separated
// (e.g. a launch smoke-test: FB_ONLY_LANGS=ja posts only the Japanese Page).
// Empty = every enabled language (the normal behaviour).
const ONLY_LANGS = (process.env.FB_ONLY_LANGS || '')
  .split(',').map((s) => s.trim()).filter(Boolean);
const langAllowed = (lang) => ONLY_LANGS.length === 0 || ONLY_LANGS.includes(lang);
// The number of scheduled cron ticks per day (keep in sync with the `schedule:`
// cron in .github/workflows/facebook-backlog.yml). Used to size each tick's share
// of the daily target.
const DAILY_TICKS = 3;
// Where the article link goes: 'caption' (a visible, tappable link on line 2 —
// works with just pages_manage_posts, best for clicks) or 'comment' (link in the
// first comment for maximum reach — needs pages_manage_engagement on the token AND
// the MODERATE task on each Page; both confirmed present for our own Business-owned
// Pages via the system-user token, so NO App Review — see check-fb-token-scopes.mjs).
// Default caption here; the workflow sets FB_LINK_MODE=comment for live runs.
const LINK_MODE = process.env.FB_LINK_MODE === 'comment' ? 'comment' : 'caption';

// A comment-prompt question per pillar × language — invites a reply, and
// comments are Facebook's strongest reach signal. Unknown pillar → 'understand'.
const PROMPT = {
  'understand': {
    ms: 'Ingin memahami Malaysia dengan lebih mendalam?',
    en: 'Want to understand Malaysia better?',
    zh: '想更深入了解马来西亚吗？',
    ta: 'மலேசியாவை இன்னும் ஆழமாகப் புரிந்துகொள்ள விரும்புகிறீர்களா?',
    ja: 'マレーシアをもっと深く知りたいですか？',
    ko: '말레이시아를 더 깊이 이해하고 싶으신가요?',
    th: 'อยากเข้าใจมาเลเซียให้ลึกซึ้งยิ่งขึ้นไหม?',
    vi: 'Muốn hiểu Malaysia sâu sắc hơn?',
    id: 'Ingin memahami Malaysia lebih dalam?',
    ar: 'هل تريد فهم ماليزيا بشكل أعمق؟',
    hi: 'मलेशिया को और गहराई से समझना चाहते हैं?',
    es: '¿Quieres entender mejor Malasia?',
    fr: 'Envie de mieux comprendre la Malaisie ?',
  },
  'living': {
    ms: 'Tinggal, bekerja atau belajar di Malaysia?',
    en: 'Living, working or studying in Malaysia?',
    zh: '在马来西亚生活、工作或求学吗？',
    ta: 'மலேசியாவில் வாழ்கிறீர்களா, வேலை செய்கிறீர்களா அல்லது படிக்கிறீர்களா?',
    ja: 'マレーシアで暮らす・働く・学んでいますか？',
    ko: '말레이시아에서 살거나 일하거나 공부하고 계신가요?',
    th: 'อาศัย ทำงาน หรือเรียนอยู่ในมาเลเซียใช่ไหม?',
    vi: 'Đang sống, làm việc hay học tập tại Malaysia?',
    id: 'Tinggal, bekerja, atau belajar di Malaysia?',
    ar: 'تعيش أو تعمل أو تدرس في ماليزيا؟',
    hi: 'मलेशिया में रहते, काम करते या पढ़ते हैं?',
    es: '¿Vives, trabajas o estudias en Malasia?',
    fr: 'Vous vivez, travaillez ou étudiez en Malaisie ?',
  },
  'doing-business': {
    ms: 'Memulakan atau mengembangkan perniagaan di Malaysia?',
    en: 'Starting or growing a business in Malaysia?',
    zh: '在马来西亚创业或拓展业务吗？',
    ta: 'மலேசியாவில் வணிகத்தைத் தொடங்குகிறீர்களா அல்லது வளர்க்கிறீர்களா?',
    ja: 'マレーシアでビジネスを始める・成長させる予定ですか？',
    ko: '말레이시아에서 사업을 시작하거나 키우고 계신가요?',
    th: 'กำลังเริ่มต้นหรือขยายธุรกิจในมาเลเซียใช่ไหม?',
    vi: 'Đang khởi nghiệp hay mở rộng kinh doanh tại Malaysia?',
    id: 'Memulai atau mengembangkan bisnis di Malaysia?',
    ar: 'هل تبدأ أو تنمّي عملاً تجارياً في ماليزيا؟',
    hi: 'मलेशिया में व्यवसाय शुरू या विकसित कर रहे हैं?',
    es: '¿Vas a iniciar o hacer crecer un negocio en Malasia?',
    fr: 'Vous lancez ou développez une entreprise en Malaisie ?',
  },
};
// Caption mode: precedes the tappable link on line 2. Comment mode: points to
// the first comment. Chosen by LINK_MODE.
const CTA_CAPTION = {
  ms: '🔗 Baca panduan penuh:',
  en: '🔗 Read the full guide:',
  zh: '🔗 阅读完整指南：',
  ta: '🔗 முழு வழிகாட்டியைப் படியுங்கள்:',
  ja: '🔗 完全ガイドを読む：',
  ko: '🔗 전체 가이드 읽기:',
  th: '🔗 อ่านคู่มือฉบับเต็ม:',
  vi: '🔗 Đọc hướng dẫn đầy đủ:',
  id: '🔗 Baca panduan lengkap:',
  ar: '🔗 اقرأ الدليل الكامل:',
  hi: '🔗 पूरी गाइड पढ़ें:',
  es: '🔗 Lee la guía completa:',
  fr: '🔗 Lisez le guide complet :',
};
const CTA_COMMENT = {
  ms: '🔗 Panduan penuh dalam komen pertama 👇',
  en: '🔗 Full guide in the first comment 👇',
  zh: '🔗 完整指南见首条评论 👇',
  ta: '🔗 முழு வழிகாட்டி முதல் கருத்தில் 👇',
  ja: '🔗 完全ガイドは最初のコメントへ 👇',
  ko: '🔗 전체 가이드는 첫 번째 댓글에서 👇',
  th: '🔗 คู่มือฉบับเต็มอยู่ในคอมเมนต์แรก 👇',
  vi: '🔗 Hướng dẫn đầy đủ ở bình luận đầu tiên 👇',
  id: '🔗 Panduan lengkap di komentar pertama 👇',
  ar: '🔗 الدليل الكامل في أول تعليق 👇',
  hi: '🔗 पूरी गाइड पहली टिप्पणी में 👇',
  es: '🔗 Guía completa en el primer comentario 👇',
  fr: '🔗 Guide complet dans le premier commentaire 👇',
};
// Prefixed to the title so it stands out above the caption (FB text can't be
// bold). Matches the per-publish poster's 📌. Set to '' to drop it.
const TITLE_EMOJI = '📌 ';

function fileList() {
  const args = process.argv.slice(2);
  if (args.length) return args;
  return (process.env.CHANGED_FILES ?? '')
    .split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
}

// Expand a list of article bases into one target per (base, language): the file
// to read, the locale prefix, and the base (for manifest keying). Skips a
// (base, lang) that is FULLY done (post + comment); a target whose post exists
// but whose comment failed is kept so post() retries just the comment.
function targetsForBases(bases, manifest) {
  const out = [];
  const seen = new Set();
  for (const base of bases) {
    if (!isPublishedBase(base)) continue;
    for (const lang of LANGS) {
      if (!PAGES[lang]) continue;
      if (!langAllowed(lang)) continue; // FB_ONLY_LANGS allow-list (empty = all)
      if (isDone(manifest, base, lang)) continue; // post + comment both up — nothing to do
      const file = langFile(base, lang);
      const k = `${base}|${lang}`;
      if (existsSync(file) && !seen.has(k)) {
        seen.add(k);
        out.push({ base, file, lang, prefix: localePrefix(lang) });
      }
    }
  }
  return out;
}

// Which Malaysia engagement window this run is for. The reliable trigger — the
// Cloudflare Worker cron (worker-fb-cron/) — fires repository_dispatch AT the window
// time and passes the window in FB_WINDOW, so a GitHub run that starts a little late
// still posts in the RIGHT window. We trust FB_WINDOW when present; otherwise fall
// back to wall-clock MYT (manual dispatch, or the disabled GitHub cron). This matters
// because GitHub's own scheduler drops the morning tick and delays the evening tick
// 5-9h — a run firing at 1am MYT would otherwise be mis-read as "morning".
function currentWindow(now = Date.now()) {
  const forced = process.env.FB_WINDOW;
  if (forced === 'morning' || forced === 'lunch' || forced === 'evening') return forced;
  const mytHour = new Date(now + 8 * 3600000).getUTCHours();
  if (mytHour < 11) return 'morning';
  if (mytHour < 17) return 'lunch';
  return 'evening';
}

// How many articles to post at THIS tick, allocating the day's target PEAK-FIRST:
// evening gets filled before lunch before morning (Malaysia FB engagement peaks
// evening > lunch > morning; a Page's reach is earned by engagement, so the day's
// posts should land where the audience is). Returns the cumulative allocation up to
// the current window minus what already went out today — so a skipped tick self-
// heals (its share rolls to the next window) and the evening tick catches up all.
const WINDOW_PEAK_RANK = { evening: 0, lunch: 1, morning: 2 }; // best first
function windowBudget(target, already, win, langWindows) {
  const active = WINDOWS.filter((w) => langWindows.includes(w)); // chronological order
  if (!active.length) return Math.max(0, target - already);
  const base = Math.floor(target / active.length);
  const rem = target % active.length;
  const byPeak = [...active].sort((a, b) => WINDOW_PEAK_RANK[a] - WINDOW_PEAK_RANK[b]);
  const alloc = {};
  for (const w of active) alloc[w] = base;
  for (let i = 0; i < rem; i++) alloc[byPeak[i]] += 1; // remainder to the best windows
  let cum = 0;
  for (const w of active) { cum += alloc[w]; if (w === win) break; }
  if (win === 'evening') cum = target; // last tick of the day catches up everything left
  return Math.max(0, cum - already);
}

// The targets for this run. Two paths:
//   • files named (CLI / CHANGED_FILES): post exactly those, to every language.
//   • queue mode (cron): each language drains its OWN demand-ranked queue up to
//     its own daily target — so on a given day different Pages post different
//     articles, ordered by each audience's own search demand.
function resolveTargets(files, manifest, { scheduled }) {
  if (files.length) return targetsForBases(articleBases(files), manifest);

  const bases = listPublishedBases();
  const out = [];
  const seen = new Set();
  for (const lang of LANGS) {
    if (!isLangEnabled(lang) || !PAGES[lang]) continue;
    if (!langAllowed(lang)) continue; // FB_ONLY_LANGS allow-list (empty = all)
    const dayTarget = perLangPerDay(lang, manifest);
    let budget = dayTarget;
    if (scheduled) {
      // Post in the language's preferred WINDOWS (its audience's peak times), and
      // drip its daily target across the windows it still has left today. The
      // evening tick is a catch-up: a language behind its target posts there even
      // if evening is not its window, so a GitHub-skipped tick never loses a day.
      const win = currentWindow();
      const isEvening = win === 'evening';
      const langWindows = LANG_POLICY?.[lang]?.windows || WINDOWS;
      const already = postedTodayCountMYTForLang(manifest, lang);
      const remaining = dayTarget - already;
      if (remaining <= 0) {
        console.log(`[fb-backlog] [${lang}] daily target met (${already}/${dayTarget} today, MYT) — skip.`);
        continue;
      }
      if (!langWindows.includes(win) && !isEvening) {
        console.log(`[fb-backlog] [${lang}] not its window (${win}; wants ${langWindows.join('/')}) — waits.`);
        continue;
      }
      // Growth-first: allocate the day's target PEAK-FIRST (evening > lunch > morning),
      // because a Page's reach is earned by engagement and engagement is highest at
      // peak audience times — so a single daily post lands in the evening, not 8am.
      budget = windowBudget(dayTarget, already, win, langWindows);
      // Resilience vs GitHub cron drift: a young Page's single daily post is
      // allocated PEAK-FIRST (evening), but GH frequently fires the evening tick
      // hours late so it lands in the next MYT morning — meaning NO run is ever
      // classified 'evening' and a target-1 language would post 0 all day (this
      // silently froze ja/ko/th/vi). Floor: if a language has posted nothing today,
      // guarantee its first article on whatever tick fires first. Later ticks see
      // already>0 and self-limit via windowBudget, so this never double-posts.
      if (budget <= 0 && already === 0) {
        budget = 1;
        console.log(`[fb-backlog] [${lang}] cron-drift floor — posting 1 (no tick reached its peak window today).`);
      }
      if (budget <= 0) {
        console.log(`[fb-backlog] [${lang}] nothing due this window (${win}) — waits for a later peak.`);
        continue;
      }
    }
    const picks = nextForLang(manifest, lang, budget, bases);
    for (const b of picks) {
      const file = langFile(b.base, lang);
      const k = `${b.base}#${lang}`;
      if (existsSync(file) && !isDone(manifest, b.base, lang) && !seen.has(k)) {
        seen.add(k);
        out.push({ base: b.base, file, lang, prefix: localePrefix(lang) });
      }
    }
    if (picks.length) console.log(`[fb-backlog] queue [${lang}]: ${picks.length} article(s) (target ${dayTarget}/day).`);
  }
  return out;
}

// Build the native-photo post for a target: the OG-card image URL, the
// value-first caption, and the UTM link for the first comment. Null if the file
// lacks slug/category.
function buildPost(file, data, lang, prefix) {
  if (!data.slug || !data.category) {
    console.warn(`[fb-backlog] skip ${file}: missing slug/category`);
    return null;
  }
  const rel = `/${data.category}/${data.slug}`;
  // OG cards are generated per language at /og/<lang>/<category>/<slug>.png, but
  // are offloaded to R2 (og.negaraku.md, no /og prefix) when OG_BASE_URL is set;
  // the same-origin /og/* path 404s there, which Facebook rejects (code 324).
  const ogPath = `/og/${lang}${rel}.png`;
  const image = OG_BASE ? OG_BASE + ogPath.replace(/^\/og/, '') : `${SITE_URL}${ogPath}`;
  // Canonical (trailing-slash) URL so Facebook's scraper never follows a 301.
  const link = withUtm(articleUrl(SITE_URL, prefix, data.category, data.slug), 'facebook', 'social');
  const prompt = (PROMPT[pillarOf(data.category)] ?? PROMPT.understand)[lang];
  const tags = hashtags(data, lang);
  // caption mode: the tappable link sits on line 2, above Facebook's "See more"
  // fold, so it shows without expanding. comment mode: no link in the body (it
  // goes in the first comment for max reach) — just a nudge to the comment.
  const title = `${TITLE_EMOJI}${data.title}`;
  const caption = LINK_MODE === 'caption'
    ? [title, `${CTA_CAPTION[lang]} ${link}`, '', data.summary, '', prompt, '', tags].join('\n')
    : [title, '', data.summary, '', prompt, CTA_COMMENT[lang], '', tags].join('\n');
  return { image, caption, link };
}

// The SECOND comment (comment mode only): a disclosed sponsor CTA that reuses the
// SAME funnel as the on-site CTA — 1company on business/company articles,
// 1financing on genuinely financing topics — and its integrity guard: sensitive
// (3R+1) content is NEVER sponsored. Mirrors ArticleView's resolveSponsor call
// (sensitivity defaults to 'none' per the content schema, so a missing field is
// non-sensitive, exactly as the page computes it). Returns the localized comment
// text, or null when no sponsor applies (then no second comment is posted).
function buildSponsorComment(data, lang) {
  const sensitive = (data.sensitivity ?? 'none') !== 'none';
  const sponsor = resolveSponsor(data.sponsor, pillarOf(data.category), sensitive, data.category, data.slug);
  if (!sponsor) return null;
  // Distinct UTM channel so sponsor clicks from FB comments are measured apart
  // from the on-site article-cta clicks.
  const url = sponsorUrl(sponsor, data.category, data.slug, { source: 'facebook', medium: 'sponsor-comment' });
  const heading = sponsor.heading[lang] ?? sponsor.heading.en;
  const blurb = sponsor.blurb[lang] ?? sponsor.blurb.en;      // begins with a leading space
  const cta = sponsor.cta[lang] ?? sponsor.cta.en;
  const label = SPONSOR_LABEL[lang] ?? SPONSOR_LABEL.en;
  return [heading, `${label} · ${sponsor.name}${blurb}`, `${cta}: ${url}`].join('\n');
}

// Confirm the article page is actually live (HTTP 200, following redirects)
// before posting — cheap insurance against posting a link Facebook would scrape
// as a 404 (e.g. a page not yet deployed). Any network error counts as not-live.
async function isLive(url) {
  try {
    // Short timeout + no retries: a liveness probe that hangs or flaps should just
    // read as "not live" and skip this post, not stall the run or burn backoff.
    const res = await gfetch(url, { redirect: 'follow' }, { timeout: 10000, retries: 1, label: 'liveness' });
    return res.ok;
  } catch {
    return false;
  }
}

async function preview(t) {
  const data = matter(await readFile(t.file, 'utf8')).data;
  const p = buildPost(t.file, data, t.lang, t.prefix);
  if (!p) return;
  const live = await isLive(p.link);
  const sponsorText = LINK_MODE === 'comment' ? buildSponsorComment(data, t.lang) : null;
  console.log(
    `[fb-backlog] ${DRY_RUN ? 'DRY_RUN' : 'no credentials'} — would post [${t.lang}] → page ${PAGES[t.lang]}` +
    `${live ? '' : '  ⚠️ URL NOT LIVE — would be SKIPPED'}\n` +
    `  photo:   ${p.image}\n` +
    `  link:    ${p.link}\n` +
    `  caption:\n${p.caption.split('\n').map((l) => '    | ' + l).join('\n')}\n` +
    (sponsorText
      ? `  sponsor comment (2nd):\n${sponsorText.split('\n').map((l) => '    | ' + l).join('\n')}\n`
      : `  sponsor comment (2nd): — none (non-business or sensitive)\n`),
  );
}

// Mint the Page token for a language (cached in the lib). Null on failure.
async function tokenFor(lang) {
  try {
    return await pageTokenFor(PAGES[lang], TOKEN);
  } catch (err) {
    console.error(`[fb-backlog] FAILED [${lang}] mint token:`, err.message);
    return null;
  }
}

// Post the article link as a comment on an existing story. True on success.
async function postComment(storyId, link, pageToken) {
  const res = await gfetch(`${GRAPH}/${storyId}/comments`, {
    method: 'POST',
    body: new URLSearchParams({ message: link, access_token: pageToken }),
  }, { label: `comment ${storyId}` });
  if (res.ok) return true;
  const j = await res.json().catch(() => ({}));
  console.error(`[fb-backlog] COMMENT FAILED ${storyId}:`, JSON.stringify(j));
  return false;
}

// Post the disclosed sponsor CTA as a SECOND comment (comment mode, business/
// company articles only). Best-effort: tracked in the manifest but NEVER gates
// isDone, so it adds no re-processing of already-complete posts; a failure is
// soft (logged, not separately retried). Idempotent — skips if already posted.
async function postSponsorCommentIfAny(storyId, data, t, manifest, pageToken) {
  if (LINK_MODE !== 'comment') return;
  if (entryFor(manifest, t.base, t.lang)?.sponsor_status === 'posted') return; // never double-post
  const text = buildSponsorComment(data, t.lang);
  if (!text) { // no sponsor applies (non-business, or sensitive) — record so retries skip it
    markSponsorComment(manifest, t.base, t.lang, 'na');
    saveManifest(manifest);
    return;
  }
  const ok = await postComment(storyId, text, pageToken);
  markSponsorComment(manifest, t.base, t.lang, ok ? 'posted' : 'failed');
  saveManifest(manifest);
  console.log(`[fb-backlog] sponsor-comment [${t.lang}] ${storyId} → ${ok ? 'posted ✅' : 'failed (soft)'}`);
}

// Handle one target, persisting to the manifest after EACH successful API call
// so a failure never loses a post id or recreates a post. Returns:
//   'skip' | 'error' | 'full' | 'comment-ok' | 'comment-pending'.
async function handle(t, manifest) {
  const data = matter(await readFile(t.file, 'utf8')).data;
  const p = buildPost(t.file, data, t.lang, t.prefix);
  if (!p) return 'skip';
  const pageToken = await tokenFor(t.lang);
  if (!pageToken) return 'error';
  const existing = entryFor(manifest, t.base, t.lang);

  // A post already exists for this (base, lang).
  if (existing?.post_id) {
    // caption mode: the link is in the caption, so the post is already complete.
    if (LINK_MODE === 'caption') {
      markComment(manifest, t.base, t.lang, 'na');
      saveManifest(manifest);
      return 'full';
    }
    // comment mode: retry ONLY the first comment on the saved id — never recreate.
    const ok = await postComment(existing.post_id, p.link, pageToken);
    markComment(manifest, t.base, t.lang, ok ? 'posted' : 'failed');
    saveManifest(manifest);
    console.log(`[fb-backlog] retry-comment [${t.lang}] ${existing.post_id} → ${ok ? 'posted' : 'still pending'}`);
    if (ok) await postSponsorCommentIfAny(existing.post_id, data, t, manifest, pageToken);
    return ok ? 'comment-ok' : 'comment-pending';
  }

  // NEW path — create the native photo post.
  if (!(await isLive(p.link))) {
    console.error(`[fb-backlog] SKIP [${t.lang}] page not live (not HTTP 200): ${p.link}`);
    return 'error';
  }
  const photoRes = await gfetch(`${GRAPH}/${PAGES[t.lang]}/photos`, {
    method: 'POST',
    body: new URLSearchParams({ url: p.image, caption: p.caption, published: 'true', access_token: pageToken }),
  }, { label: `photo ${t.lang}` });
  const photoJson = await photoRes.json().catch(() => ({}));
  if (!photoRes.ok) {
    console.error(`[fb-backlog] FAILED [${t.lang}] photo ${p.image}:`, JSON.stringify(photoJson));
    return 'error';
  }
  const storyId = photoJson.post_id || photoJson.id;
  // Persist the post id IMMEDIATELY — before any comment — so it can never be lost.
  markPost(manifest, t.base, t.lang, storyId);
  manifest.meta.startedAt ??= new Date().toISOString();
  saveManifest(manifest);
  console.log(`[fb-backlog] posted [${t.lang}] ${p.image} → ${storyId}`);

  // caption mode: link is in the caption — done, no comment needed.
  if (LINK_MODE === 'caption') {
    markComment(manifest, t.base, t.lang, 'na');
    saveManifest(manifest);
    return 'full';
  }
  // comment mode: post the link as the first comment.
  const ok = await postComment(storyId, p.link, pageToken);
  markComment(manifest, t.base, t.lang, ok ? 'posted' : 'failed');
  saveManifest(manifest);
  if (ok) await postSponsorCommentIfAny(storyId, data, t, manifest, pageToken);
  if (!ok) console.error(`[fb-backlog] [${t.lang}] ${storyId} — first comment pending (needs pages_manage_engagement); a later run retries ONLY the comment.`);
  return ok ? 'full' : 'comment-pending';
}

// Preflight: log the token's scopes AND each Page's tasks. Creating a comment
// needs BOTH pages_manage_engagement (scope) AND the MODERATE task on the Page —
// posting only needs CREATE_CONTENT, which is why posts work but comments #200.
// Logs both so the exact gap is visible in the run, never a guess. Non-fatal.
async function reportScopes() {
  try {
    const pageToken = await pageTokenFor(PAGES.ms, TOKEN);
    const dbg = await (await gfetch(`${GRAPH}/debug_token?input_token=${encodeURIComponent(pageToken)}&access_token=${encodeURIComponent(TOKEN)}`, {}, { label: 'debug_token' })).json().catch(() => ({}));
    const scopes = dbg?.data?.scopes;
    if (Array.isArray(scopes)) {
      console.log(`[fb-backlog] page-token scopes: ${scopes.join(', ') || '(none)'}`);
      console.log(`[fb-backlog] scope pages_manage_engagement: ${scopes.includes('pages_manage_engagement') ? 'YES ✅' : 'NO ❌'}`);
    }
    // Page-level tasks — MODERATE is what comment-creation requires.
    const acc = await (await gfetch(`${GRAPH}/me/accounts?fields=id,name,tasks&access_token=${encodeURIComponent(TOKEN)}`, {}, { label: 'me/accounts' })).json().catch(() => ({}));
    if (Array.isArray(acc?.data) && acc.data.length) {
      for (const pg of acc.data) {
        const tasks = pg.tasks || [];
        console.log(`[fb-backlog] page ${pg.id} (${pg.name}) tasks: ${tasks.join(', ') || '(none)'} — MODERATE: ${tasks.includes('MODERATE') ? 'YES ✅' : 'NO ❌'}`);
      }
    } else {
      console.log('[fb-backlog] /me/accounts returned no pages:', JSON.stringify(acc).slice(0, 300));
    }
  } catch (err) {
    console.warn('[fb-backlog] preflight skipped:', err.message);
  }
}

async function main() {
  const files = fileList();
  // Safety: a no-files run does nothing unless queue mode is explicitly on.
  if (!files.length && !QUEUE) {
    console.log('[fb-backlog] no files and not queue mode (set FB_BACKLOG_QUEUE=1) — nothing to do.');
    return;
  }
  const manifest = loadManifest();
  // Each language drains its own demand-ranked queue up to its own daily target;
  // on scheduled runs the target drips across the day's cron ticks (per language).
  const ts = resolveTargets(files, manifest, { scheduled: SCHEDULED && !files.length });
  if (!ts.length) { console.log('[fb-backlog] nothing to do (all caught up).'); return; }

  // Dry run / no token: log what would be posted, never call the API, exit 0.
  if (DRY_RUN || !TOKEN) { for (const t of ts) await preview(t); return; }

  if (LINK_MODE === 'comment') await reportScopes(); // scope/task diagnostic matters only for comments

  const tally = { full: 0, 'comment-ok': 0, 'comment-pending': 0, error: 0, skip: 0 };
  for (const t of ts) {
    // Isolate each target: a hard network failure (gfetch exhausting its retries)
    // on one language must not abort the rest — count it as an error and continue,
    // so one flaky Page never costs every other Page its daily post. Post ids are
    // already persisted incrementally inside handle(), so nothing is lost.
    try {
      tally[await handle(t, manifest)] += 1;
    } catch (err) {
      console.error(`[fb-backlog] FAILED [${t.lang}] ${t.base}:`, err.message);
      tally.error += 1;
    }
  }
  console.log(`[fb-backlog] done — post+comment ${tally.full}, comment-retried ${tally['comment-ok']}, comment-pending ${tally['comment-pending']}, error ${tally.error}; ${Object.keys(manifest.posted).length} in manifest.`);

  // A pending comment is SOFT: the post is saved and a later run retries only the
  // comment, so the run stays GREEN and the manifest commits (a post id is never
  // lost). A photo/token error is HARD.
  if (tally['comment-pending'] > 0) {
    console.error(`[fb-backlog] NOTE — ${tally['comment-pending']} first-comment(s) pending (needs pages_manage_engagement). Posts saved; auto-retried next run.`);
  }
  if (tally.error > 0) {
    console.error(`[fb-backlog] FAILED — ${tally.error} post/token error(s).`);
    process.exit(1);
  }
}

main().catch((err) => { console.error('[fb-backlog] error:', err); process.exit(1); });
