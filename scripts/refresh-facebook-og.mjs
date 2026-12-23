// refresh-facebook-og.mjs — force Facebook to re-fetch the Open Graph card for
// already-posted articles whose cards were FIXED, so the live posts stop showing
// the stale/broken image.
//
// Why: two OG-card bugs were cached by Facebook at post time —
//   1. CJK (zh/ja/ko) summaries rendered as tofu boxes (normal-weight CJK had no
//      font until a later build); and
//   2. breadcrumbs for 13 subcategories (restaurants, income-tax, …) showed the
//      raw English key instead of a localized label.
// Both are fixed in the current build, but Facebook keeps its own cached copy of
// each shared URL's OG tags/image until asked to re-scrape. This script issues the
// Graph API scrape (`POST /?id=<url>&scrape=true`) for the AFFECTED posted URLs,
// which makes Facebook re-pull the (now-correct) card.
//
// TARGETED — only posts that were actually affected are refreshed:
//   • any post in a CJK language (zh/ja/ko)  — the summary-tofu fix; OR
//   • any post whose article subcategory is one of the newly-localized clusters —
//     the breadcrumb fix.
//
// Run order matters: deploy the corrected cards FIRST (so R2 serves the fixed
// PNGs), THEN run this. Re-scraping before the fix is live just re-caches the bug.
//
// Required env:
//   FB_PAGE_ACCESS_TOKEN  — the System-User token (GitHub secret); this script
//                           mints each Page's own token from it, like the posters.
// Optional:
//   SITE_URL              — defaults to https://negaraku.md
//   FB_DRY_RUN=1          — list the URLs that WOULD be refreshed, call nothing.
//   REFRESH_LIMIT=<n>     — cap the number of refreshes (debugging).

import { readFile } from 'node:fs/promises';
import matter from 'gray-matter';
import {
  PAGES, GRAPH, localePrefix, langFile, withUtm, articleUrl, pageTokenFor, gfetch,
} from './lib/facebook.mjs';

const SITE_URL = process.env.SITE_URL ?? 'https://negaraku.md';
const TOKEN = process.env.FB_PAGE_ACCESS_TOKEN;
const DRY_RUN = process.env.FB_DRY_RUN === '1';
const LIMIT = Number(process.env.REFRESH_LIMIT) || 0;
// The live posting state lives on the `fb-state` branch (the FB cron commits
// there to dodge GH006 manifest-freezes); `main`'s analytics/posted.json is a
// clean-slate stub. The workflow fetches fb-state's copy and points POSTED_FILE
// at it, so this must stay env-overridable.
const POSTED_FILE = process.env.POSTED_FILE || 'analytics/posted.json';

// Languages whose OG card rendered as tofu before the non-Latin font fixes
// (summary first, then title/breadcrumb/chips) — every non-Latin script, not
// just CJK. ta/th/hi/ar were boxed too and must be re-scraped. Latin langs
// (en/ms/vi/id/es/fr) were never affected.
const CJK_LANGS = new Set(['zh', 'ja', 'ko', 'ta', 'th', 'hi', 'ar']);
// Subcategory clusters that gained a localized breadcrumb label (were English).
const AFFECTED_SUBCATS = new Set([
  'restaurants', 'cuisines', 'dishes', 'drinks', 'ingredients', 'income-tax',
  'islamic-finance', 'literature', 'regional', 'religion', 'growth',
  'telecommunications', 'traditional-medicine',
]);

async function frontmatter(file, cache) {
  if (cache.has(file)) return cache.get(file);
  let data = null;
  try { data = matter(await readFile(file, 'utf8')).data; } catch { data = null; }
  cache.set(file, data);
  return data;
}

async function collectTargets() {
  let posted;
  try { posted = JSON.parse(await readFile(POSTED_FILE, 'utf8')).posted || {}; }
  catch (e) { throw new Error(`cannot read ${POSTED_FILE}: ${e.message}`); }

  const fmCache = new Map();
  const out = [];
  const seen = new Set();
  for (const key of Object.keys(posted)) {
    const hash = key.lastIndexOf('#');
    if (hash < 0) continue;
    const base = key.slice(0, hash);          // knowledge/<cat>/<slug>
    const lang = key.slice(hash + 1);         // ms | en | zh | …
    if (!base.startsWith('knowledge/') || !PAGES[lang]) continue;

    const data = await frontmatter(langFile(base, lang), fmCache);
    if (!data || !data.slug || !data.category) continue;
    const sub = Array.isArray(data.subcategory) ? data.subcategory[0] : data.subcategory;

    const affected = CJK_LANGS.has(lang) || (sub && AFFECTED_SUBCATS.has(sub));
    if (!affected) continue;

    const url = withUtm(articleUrl(SITE_URL, localePrefix(lang), data.category, data.slug), 'facebook', 'social');
    const dedupe = `${lang}|${url}`;
    if (seen.has(dedupe)) continue;
    seen.add(dedupe);
    out.push({ lang, url, reason: CJK_LANGS.has(lang) ? 'cjk' : `subcat:${sub}` });
  }
  return out;
}

// Ask Facebook to re-scrape one URL's OG tags/image.
async function rescrape(url, pageToken, lang) {
  // Retry FB's TRANSIENT throttle errors (code 4 "Application request limit
  // reached", code 17 "User request limit reached", code 341, or is_transient)
  // with exponential backoff — the scrape endpoint is heavily rate-limited.
  for (let attempt = 1; attempt <= 5; attempt++) {
    const body = new URLSearchParams({ id: url, scrape: 'true', access_token: pageToken });
    const res = await gfetch(`${GRAPH}/`, { method: 'POST', body }, { label: `scrape ${lang}` });
    const json = await res.json().catch(() => ({}));
    if (res.ok) return json; // { id, title, image: [...], updated_time, … }
    const e = json?.error || {};
    // Code 4 = APP-level request limit, shared across every page and URL: retrying
    // this (or any later URL) just burns time — surface it so main() stops cleanly.
    if (e.code === 4) { const err = new Error('FB app-level request limit reached'); err.fbCode = 4; throw err; }
    const transient = e.is_transient || [17, 32, 341, 613].includes(e.code);
    if (transient && attempt < 5) {
      await new Promise((r) => setTimeout(r, Math.min(60000, 5000 * 2 ** (attempt - 1))));
      continue;
    }
    const err = new Error(JSON.stringify(json)); err.fbCode = e.code; throw err;
  }
}

async function main() {
  let targets = await collectTargets();
  // FB's app-level hourly scrape quota (~22/run) means one run can't finish all of
  // them. Shuffle first (so repeated runs vary WITHIN a language), then stable-sort
  // by language priority so each run's quota goes to the longest-broken cards first
  // — ko/ja/zh summary-tofu — clearing the languages that matter most in the fewest
  // runs. (Array.sort is stable, so the shuffle is preserved within each group.)
  for (let i = targets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [targets[i], targets[j]] = [targets[j], targets[i]];
  }
  const LANG_PRIORITY = { ko: 0, ja: 1, zh: 2, ta: 3, th: 4, hi: 5, ar: 6, ms: 7 };
  targets.sort((a, b) => (LANG_PRIORITY[a.lang] ?? 9) - (LANG_PRIORITY[b.lang] ?? 9));
  if (LIMIT > 0) targets = targets.slice(0, LIMIT);

  console.log(`[fb-refresh] ${targets.length} affected posted URL(s) to re-scrape`);
  const byLang = targets.reduce((a, t) => ((a[t.lang] = (a[t.lang] || 0) + 1), a), {});
  console.log('[fb-refresh] by language:', JSON.stringify(byLang));

  if (!targets.length) return;

  if (DRY_RUN || !TOKEN) {
    console.log(`[fb-refresh] ${DRY_RUN ? 'DRY_RUN' : 'no FB_PAGE_ACCESS_TOKEN'} — listing only, no API calls:`);
    for (const t of targets) console.log(`  [${t.lang}] (${t.reason}) ${t.url}`);
    return;
  }

  const tokenCache = new Map();
  const pageToken = async (lang) => {
    if (!tokenCache.has(lang)) tokenCache.set(lang, await pageTokenFor(PAGES[lang], TOKEN));
    return tokenCache.get(lang);
  };

  let ok = 0, fail = 0, consecFail = 0, stoppedEarly = false;
  for (const t of targets) {
    try {
      await rescrape(t.url, await pageToken(t.lang), t.lang);
      ok++; consecFail = 0;
      if (ok % 25 === 0) console.log(`[fb-refresh] …${ok}/${targets.length} refreshed`);
    } catch (err) {
      // Circuit-breaker: stop the whole run cleanly when Facebook is throttling —
      // the explicit app-level limit (code 4), or a run of consecutive failures
      // (page-level throttle). Thrashing every remaining URL through the full
      // back-off would otherwise take hours and still mostly fail.
      if (err.fbCode === 4 || consecFail + 1 >= 8) {
        stoppedEarly = true;
        console.log(`[fb-refresh] stopping early after ${ok} refreshed — ${err.fbCode === 4 ? 'FB app-level rate limit' : '8 consecutive failures (throttled)'}. Re-run later to continue; runs cover different URLs.`);
        break;
      }
      fail++; consecFail++;
      console.error(`[fb-refresh] FAIL [${t.lang}] ${t.url}: ${err.message}`);
    }
    await new Promise((r) => setTimeout(r, 1200)); // pacing — FB scrape limits are strict
  }
  console.log(`[fb-refresh] done — ${ok} refreshed, ${fail} failed${stoppedEarly ? ', stopped early at FB rate limit' : ''}, of ${targets.length}.`);
  if (fail && !stoppedEarly) process.exit(1);
}

main().catch((err) => { console.error('[fb-refresh] error:', err); process.exit(1); });
