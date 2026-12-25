// facebook.mjs — shared helpers for the Facebook posters.
//
// Used by both scripts/post-to-facebook.mjs (per-publish announcer, currently
// paused) and scripts/post-backlog-to-facebook.mjs (the backlog drip). Keeps the
// Page map, token minting, hashtag/UTM builders and the article-file helpers in
// one place so the two posters can't drift apart.

import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import matter from 'gray-matter';

export const GRAPH = 'https://graph.facebook.com/v21.0';
export const LANGS = ['ms', 'en', 'zh', 'ta', 'ja', 'ko', 'th', 'vi', 'id', 'ar', 'hi', 'es', 'fr']; // ms at "/", en /en, zh /zh, ta /ta, ja /ja, ko /ko, th /th, vi /vi, id /id, ar /ar, hi /hi, es /es, fr /fr

// Posting WINDOWS = Malaysia's daily engagement peaks. The cron fires one tick per
// window (see .github/workflows/facebook-backlog.yml: 08:17 / 13:17 / 20:17 MYT).
export const WINDOWS = ['morning', 'lunch', 'evening'];

// Per-language posting policy. Each language:
//  • drains its OWN priority-ranked queue (ordered by that language's OWN search
//    demand — see fb-queue.mjs), because the most-wanted article differs by
//    audience: an English and a Tamil reader do not click the same things;
//  • RAMPS its daily volume by how NEW its Page is (`since` = Page launch date).
//    The AGREED ramp is 1/3/5 (perLangPerDay, by each Page's own age): 1/day the first 2 weeks, 3/day
//    weeks 3-4, then 5/day — same for every language. `perDay` is just the ceiling
//    and is set to 5 so the ramp is the pure 1/3/5 schedule; raising to 10 is ON
//    HOLD (decided 2026-09-11) — monitor 1/3/5 first, then adjust if it helps growth;
//  • posts only in its preferred `windows` (its audience's peak times), EXCEPT the
//    evening tick is a catch-up: any language behind target posts there too, so a
//    GitHub-skipped tick never makes a language miss the day.
// Every Page is only days old, so all currently post ~1/day and climb over the
// coming weeks. Add a row (and to LANGS) when a new language launches.
// DECIDED 2026-09-14: all languages post at the SAME times (morning/lunch/evening),
// so the daily 1/3/5 distributes identically across every Page. Per-language
// differentiation is in QUEUE ORDER (own demand), not timing. (The `windows`
// mechanism stays per-language so a single language can be retimed later if wanted.)
const ALL_WINDOWS = ['morning', 'lunch', 'evening'];
export const LANG_POLICY = {
  ms: { enabled: true, perDay: 5, since: '2026-09-09', windows: ALL_WINDOWS },
  en: { enabled: true, perDay: 5, since: '2026-09-09', windows: ALL_WINDOWS },
  zh: { enabled: true, perDay: 5, since: '2026-09-10', windows: ALL_WINDOWS },
  ta: { enabled: true, perDay: 5, since: '2026-09-11', windows: ALL_WINDOWS },
  // ja ACTIVATED 2026-09-20 — Japanese is a full public language (1,094 published
  // articles at /ja); its Page is assigned to the system user, so it's in LANGS.
  ja: { enabled: true, perDay: 5, since: '2026-09-20', windows: ALL_WINDOWS },
  // ko ACTIVATED 2026-09-26 — Korean is a full public language (1,073 published
  // articles at /ko); its Page is assigned to the system user, so it's in LANGS.
  ko: { enabled: true, perDay: 5, since: '2026-09-26', windows: ALL_WINDOWS },
  // th ACTIVATED 2026-09-28 — Thai is a full public language (1,073 published
  // articles at /th); its Page is assigned to the system user, so it's in LANGS.
  th: { enabled: true, perDay: 5, since: '2026-09-28', windows: ALL_WINDOWS },
  // vi ACTIVATED 2026-09-29 — Vietnamese is a full public language (1,073 published
  // articles at /vi); its Page is assigned to the system user, so it's in LANGS.
  vi: { enabled: true, perDay: 5, since: '2026-09-29', windows: ALL_WINDOWS },
  // id ACTIVATED 2026-10-04 — Indonesian is a full public language (1,073 published
  // articles at /id); its Page (facebook.com/negaraku.md.id) is assigned to the
  // "NegaraKu Poster" system user with Full access, so it's in LANGS above.
  id: { enabled: true, perDay: 5, since: '2026-10-04', windows: ALL_WINDOWS },
  // ar + hi ACTIVATED 2026-10-14 — both full public languages (1,074 published articles
  // each at /ar and /hi); their Pages are assigned to the "NegaraKu Poster" system user,
  // so they drip like the rest and ramp daily volume by how new the Page is (`since`).
  ar: { enabled: true, perDay: 5, since: '2026-10-13', windows: ALL_WINDOWS },
  hi: { enabled: true, perDay: 5, since: '2026-10-14', windows: ALL_WINDOWS },
  // es + fr ACTIVATED 2026-10-19 — both full public languages (1,074 published
  // articles each at /es and /fr); their Pages (Español 1411931938662385, Français
  // 1344235862113902) are assigned to the "NegaraKu Poster" system user with Full access,
  // so they drip like the rest and ramp daily volume by how new the Page is (`since`).
  es: { enabled: true, perDay: 5, since: '2026-10-19', windows: ALL_WINDOWS },
  fr: { enabled: true, perDay: 5, since: '2026-10-19', windows: ALL_WINDOWS },
};

// One Facebook Page PER language. Page IDs are PUBLIC (they appear in each Page's
// URL), so they live here rather than in secrets; override with FB_PAGE_ID_<LANG>
// if ever needed. The one secret is FB_PAGE_ACCESS_TOKEN. A language with a blank
// id is skipped, not posted. These are the Graph/business-asset ids (what the
// Page is assigned to the system user by, and what /{id}/... acts on) — NOT the
// page-backed profile ids in the profile.php?id=… URLs.
export const PAGES = {
  ms: process.env.FB_PAGE_ID_MS || process.env.FB_PAGE_ID || '1227711683752433',
  en: process.env.FB_PAGE_ID_EN || '1334373156431426',
  zh: process.env.FB_PAGE_ID_ZH || '1382294921622880',
  // ta ACTIVATED 2026-09-13 — Tamil is a full public language (1073 published
  // articles at /ta) and its Page is assigned to the "NegaraKu Poster" system user,
  // so it's in LANGS above and posts like ms/en/zh.
  ta: process.env.FB_PAGE_ID_TA || '1317515884777917',
  // ja ACTIVATED 2026-09-20 (full public language at /ja, Page assigned to the
  // system user, in LANGS above). ko's Page exists + is assigned but is NOT in
  // LANGS: no published /ko corpus yet, so there is nothing to post — activate it
  // by adding it to LANGS + LANG_POLICY once its corpus ships.
  ja: process.env.FB_PAGE_ID_JA || '1234264816444540',
  ko: process.env.FB_PAGE_ID_KO || '1308994995630346',
  // th ACTIVATED 2026-09-28 — Thai is a full public language (1,073 published
  // articles at /th); its Page (facebook.com/negaraku.md.th) is assigned to the
  // "NegaraKu Poster" system user with Full access, so it's in LANGS above.
  th: process.env.FB_PAGE_ID_TH || '1328187273714373',
  // vi Page created 2026-09-28 (facebook.com/negaraku.md.vi), assigned to the
  // system user with Full access. NOT in LANGS/LANG_POLICY yet: Vietnamese is
  // still a soft-launch (no published /vi corpus), so there is nothing to post.
  // Activate by adding vi to LANGS + LANG_POLICY once the /vi corpus ships.
  vi: process.env.FB_PAGE_ID_VI || '1351336844728158',
  // id Page created 2026-09-29 (facebook.com/negaraku.md.id). NOT in LANGS/LANG_POLICY
  // yet — Indonesian is soft-launch (no published /id corpus). Activate at Phase 4 (also
  // assign the Page to the "NegaraKu Poster" system user, currently only Ashton/Yvonne).
  id: process.env.FB_PAGE_ID_ID || '1344600845403169',
  // ar + hi Pages created 2026-10-14 (facebook.com/negaraku.md.ar and .hi), assigned to
  // the "NegaraKu Poster" system user with Full access. Both are full public languages
  // (1,074 published articles each), so they're in LANGS + LANG_POLICY above and post.
  ar: process.env.FB_PAGE_ID_AR || '1414178765105306',
  hi: process.env.FB_PAGE_ID_HI || '1328393130363663',
  es: process.env.FB_PAGE_ID_ES || '1411931938662385',
  fr: process.env.FB_PAGE_ID_FR || '1344235862113902',
};

// The URL locale prefix for a language: ms lives at "/", en at "/en", zh at "/zh".
export const localePrefix = (lang) => (lang === 'ms' ? '' : `/${lang}`);

// --- Article files ---------------------------------------------------------

// Matches a translation file's `.<lang>.md` suffix. DERIVED FROM LANGS so a newly
// launched language can NEVER become a phantom posting base — the earlier bug
// (hard-coded ms..id list left .ar/.hi/.es/.fr.md unrecognised, so each
// translation file was posted to every Page as if it were a new article) can't
// recur. Used by articleBases here AND listPublishedBases in fb-queue.mjs.
export const LANG_MD_SUFFIX = new RegExp('\\.(' + LANGS.join('|') + ')\\.md$');

// Reduce a list of changed/queued files to unique article "bases" (path minus
// any lang suffix and .md), skipping non-knowledge and about/ pages.
export function articleBases(files) {
  const bases = new Set();
  for (const f of files) {
    const p = f.replace(/\\/g, '/');
    if (!p.startsWith('knowledge/') || !p.endsWith('.md')) continue;
    if (p.startsWith('knowledge/about/')) continue;
    bases.add(p.replace(LANG_MD_SUFFIX, '').replace(/\.md$/, ''));
  }
  return [...bases];
}

// The file holding a given language for an article base: `<base>.<lang>.md`, or
// the master `<base>.md` when the master itself is that language.
export function langFile(base, lang) {
  const f = `${base}.${lang}.md`;
  return existsSync(f) ? f : `${base}.md`;
}

// Only PUBLISHED, non-hidden masters may be posted — a draft/in-review page isn't
// built into the public site, so its link would 404. The master (<base>.md)
// carries the canonical status.
export function isPublishedBase(base) {
  try {
    const data = matter(readFileSync(`${base}.md`, 'utf8')).data;
    return data.status === 'published' && !data.hidden;
  } catch {
    return false;
  }
}

// --- category → pillar -----------------------------------------------------

// The three pillars are defined in src/lib/categories.ts (the SSOT). Rather than
// duplicate the map, read each category's `pillar` from that file once.
//
// Each category object is `{ id: '<id>' … pillar: '<pillar>' … }`: `id:` is the
// FIRST key after the object's opening brace, whereas the nested `name`/`blurb`
// objects start with `ms:` and merely CONTAIN an `id:` key (the Indonesian
// language). Anchoring the match to `{`-then-`id:` is what distinguishes the
// category id from that nested Indonesian `id:` — an earlier lookahead-based
// regex tripped on the nested key and left the map EMPTY, silently defaulting
// every category to 'understand'. We also slice to the CATEGORIES array so the
// PILLARS defs (which have `id:` but no `pillar:`) can't mispair. Unknown →
// 'understand'.
let _pillarMap = null;
function pillarMap() {
  if (_pillarMap) return _pillarMap;
  _pillarMap = {};
  try {
    const src = readFileSync(
      path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/lib/categories.ts'),
      'utf8',
    );
    const start = src.indexOf('export const CATEGORIES');
    const arr = start >= 0 ? src.slice(start) : src;
    // `{` (optionally followed by comment lines) → `id: '<id>'` → … → `pillar: '<p>'`.
    const re = /\{\s*(?:\/\/[^\n]*\n\s*)*id:\s*'([^']+)'[\s\S]*?pillar:\s*'([^']+)'/g;
    let m;
    while ((m = re.exec(arr))) _pillarMap[m[1]] = m[2];
    if (Object.keys(_pillarMap).length === 0) {
      console.warn('[facebook] pillarMap parsed 0 categories from categories.ts — every category will default to \'understand\'. The parser likely needs updating.');
    }
  } catch { /* fall back to the default below */ }
  return _pillarMap;
}
export function pillarOf(category) {
  return pillarMap()[category] || 'understand';
}

// Localized category display names from categories.ts (id → {ms,en,zh}) so
// hashtags can be written in the post's own language. Parsed once. Same
// same-object lookahead as pillarMap; the name object is a single line
// `name: { ms: '…', en: '…', zh: '…' }`.
let _catNames = null;
function catNameMap() {
  if (_catNames) return _catNames;
  _catNames = {};
  try {
    const src = readFileSync(
      path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../src/lib/categories.ts'),
      'utf8',
    );
    const re = /id:\s*'([^']+)'(?:(?!id:\s*')[\s\S])*?name:\s*\{\s*ms:\s*'([^']*)',\s*en:\s*'([^']*)',\s*zh:\s*'([^']*)'(?:\s*,\s*ta:\s*'([^']*)')?(?:\s*,\s*ja:\s*'([^']*)')?(?:\s*,\s*ko:\s*'([^']*)')?(?:\s*,\s*th:\s*'([^']*)')?(?:\s*,\s*vi:\s*'([^']*)')?(?:\s*,\s*id:\s*'([^']*)')?(?:\s*,\s*ar:\s*'([^']*)')?(?:\s*,\s*hi:\s*'([^']*)')?(?:\s*,\s*es:\s*'([^']*)')?(?:\s*,\s*fr:\s*'([^']*)')?/g;
    let m;
    while ((m = re.exec(src))) _catNames[m[1]] = { ms: m[2], en: m[3], zh: m[4], ta: m[5] || '', ja: m[6] || '', ko: m[7] || '', th: m[8] || '', vi: m[9] || '', id: m[10] || '', ar: m[11] || '', hi: m[12] || '', es: m[13] || '', fr: m[14] || '' };
  } catch { /* graceful — no localized names, category tag is skipped */ }
  return _catNames;
}
export function categoryName(cat, lang = 'en') {
  const n = catNameMap()[cat];
  return n ? (n[lang] || n.en || '') : '';
}

// --- hashtags --------------------------------------------------------------

// Any string → a hyphen-safe PascalCase hashtag: "arts-culture" → "#ArtsCulture".
// (Facebook ends a tag at the first hyphen/space, so #arts-culture posts as
// "#arts".) Unicode-aware so localized tags survive: "控股公司" → "#控股公司".
export function hashtag(s) {
  const t = String(s)
    .replace(/^#/, '')
    // Keep letters, numbers AND combining marks (\p{M}) — Tamil/Indic vowel signs
    // are marks; dropping them corrupts the word (வணிகம் → வணகம). Latin/CJK have none.
    .replace(/[^\p{L}\p{N}\p{M}]+/gu, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join('');
  return t ? `#${t}` : '';
}

// A keyword phrase → hashtag, dropping a redundant trailing "malaysia" and
// skipping phrases that would make an ugly tag (>3 words or >24 chars).
export function keywordTag(kw) {
  const words = String(kw).trim().split(/\s+/).filter(Boolean);
  if (words.length && words[words.length - 1].toLowerCase() === 'malaysia') words.pop();
  if (!words.length || words.length > 3) return '';
  const t = hashtag(words.join(' '));
  return t.length <= 25 ? t : '';
}

const COUNTRY_TAG = { en: '#Malaysia', ms: '#Malaysia', zh: '#马来西亚', ta: '#மலேசியா', ja: '#マレーシア', ko: '#말레이시아', th: '#มาเลเซีย', vi: '#Malaysia', id: '#Malaysia', ar: '#ماليزيا', hi: '#मलेशिया', es: '#Malasia', fr: '#Malaisie' };
// Tamil block U+0B80–U+0BFF — used so ta posts keep only Tamil-script (or numeric) tags.
const hasTamil = (s) => /[஀-௿]/.test(String(s));
const hasCJK = (s) => /[㐀-鿿豈-﫿぀-ヿ]/.test(String(s));

// The hashtag line for an article, IN THE POST'S LANGUAGE. Leads with a
// localized country tag + the #NegaraKu brand + the localized category name
// (from categories.ts), then adds curated social.hashtags and a few keyword
// tags — but keeps only ones appropriate for the language: a numeric reference
// (e.g. "#Act777") is language-neutral and always kept; otherwise the tag must
// be in the post's script (CJK for zh, Latin for ms/en), so English generic
// tags don't leak onto a Malay or Chinese post. Capped so the line stays tidy.
export function hashtags(data, lang = 'en') {
  const hasHangul = (t) => /[가-힣]/.test(String(t)); // Korean syllables
  const hasThai = (t) => /[฀-๿]/.test(String(t)); // Thai script
  const hasArabic = (t) => /[؀-ۿ]/.test(String(t)); // Arabic script
  const hasDevanagari = (t) => /[ऀ-ॿ]/.test(String(t)); // Devanagari (Hindi)
  const okForLang = (t) =>
    /\d/.test(t) || // a numeric reference (e.g. "#Act777") is language-neutral
    (lang === 'zh' || lang === 'ja' ? hasCJK(t) // zh/ja posts: CJK/kana tags only
      : lang === 'ta' ? hasTamil(t) // ta posts: Tamil-script tags only
        : lang === 'ko' ? hasHangul(t) // ko posts: Hangul tags only
          : lang === 'th' ? hasThai(t) // th posts: Thai-script tags only
            : lang === 'ar' ? hasArabic(t) // ar posts: Arabic-script tags only
              : lang === 'hi' ? hasDevanagari(t) // hi posts: Devanagari tags only
                : !hasCJK(t) && !hasTamil(t) && !hasHangul(t) && !hasThai(t) && !hasArabic(t) && !hasDevanagari(t)); // ms/en/vi/id: Latin only (no non-Latin leak)
  const out = [COUNTRY_TAG[lang] || '#Malaysia', '#NegaraKu'];
  const catName = categoryName(data.category, lang);
  if (catName) { const t = hashtag(catName); if (t && !out.includes(t)) out.push(t); }
  for (const raw of data.social?.hashtags ?? []) {
    const t = hashtag(raw);
    if (t && okForLang(t) && !out.includes(t)) out.push(t);
  }
  let kw = 0;
  for (const k of data.keywords ?? []) {
    if (kw >= 3 || out.length >= 8) break;
    const t = keywordTag(k);
    // Same rule as curated: keep numeric references in any language, otherwise
    // only tags in the post's script — so an English keyword tag never lands on
    // a Malay or Chinese post, but "#Act777" does.
    if (t && okForLang(t) && !out.includes(t)) { out.push(t); kw++; }
  }
  return [...new Set(out.filter(Boolean))].join(' ');
}

// The canonical article URL for a language: SITE_URL + locale prefix + path +
// a TRAILING SLASH. That trailing slash is the site's canonical form — the
// no-slash URL 301-redirects to it, and emitting the canonical form directly
// keeps link scrapers (Facebook's included) from having to follow a redirect.
export function articleUrl(siteUrl, prefix, category, slug) {
  return `${siteUrl}${prefix}/${category}/${slug}/`;
}

// Append campaign tags so a click stays attributable even when the referrer is
// stripped (Facebook's in-app browser/link shim often drops it). The edge
// classifier (worker/src/referrer.js) reads utm_source/utm_medium.
export function withUtm(url, source, medium) {
  const u = new URL(url);
  u.searchParams.set('utm_source', source);
  u.searchParams.set('utm_medium', medium);
  return u.toString();
}

// --- hardened fetch --------------------------------------------------------

// Every Facebook/Graph network call goes through gfetch, never bare fetch. The
// posters run headless on a GitHub cron with no one watching: a plain fetch() has
// NO timeout, and a stalled TCP connection (dropped mid-handshake, a Graph edge
// hanging) never rejects — it just hangs until the job's wall-clock limit kills
// the whole run, so a single stuck call can make a language miss its window. An
// AbortController enforces a per-attempt deadline, and transient failures
// (timeout, network error, HTTP 429/5xx) are retried with exponential backoff +
// jitter. A non-retryable response (a 4xx other than 429) is returned unchanged
// so callers keep their existing `res.ok` / `res.json()` handling. On a 429/5xx
// the LAST attempt's response is also returned, so the caller still sees and logs
// the real Graph error body instead of a generic throw.
export const FB_FETCH_TIMEOUT_MS = Number(process.env.FB_FETCH_TIMEOUT_MS) || 20000;
export const FB_FETCH_RETRIES = Math.max(1, Number(process.env.FB_FETCH_RETRIES) || 3);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export async function gfetch(url, opts = {}, { timeout = FB_FETCH_TIMEOUT_MS, retries = FB_FETCH_RETRIES, label = '' } = {}) {
  let lastErr;
  for (let attempt = 1; attempt <= retries; attempt++) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeout);
    try {
      const res = await fetch(url, { ...opts, signal: ctrl.signal });
      clearTimeout(timer);
      // Retry throttling/server errors; return everything else (incl. the final
      // 429/5xx so the caller can read the Graph error body).
      if ((res.status === 429 || res.status >= 500) && attempt < retries) {
        lastErr = new Error(`HTTP ${res.status}`);
      } else {
        return res;
      }
    } catch (err) {
      clearTimeout(timer);
      lastErr = err?.name === 'AbortError' ? new Error(`timed out after ${timeout}ms`) : err;
      if (attempt >= retries) break;
    }
    await sleep(Math.min(1000 * 2 ** (attempt - 1), 8000) + Math.floor(Math.random() * 250));
  }
  throw new Error(`fetch failed${label ? ` (${label})` : ''} after ${retries} attempts for ${String(url).split('?')[0]}: ${lastErr?.message || lastErr}`);
}

// --- Graph token -----------------------------------------------------------

// Posting to a Page needs that Page's OWN access token. FB_PAGE_ACCESS_TOKEN (a
// System-User token with a role on the Page) mints it via this call; results are
// cached so each Page's token is fetched once per run. Posting with the raw
// system-user token instead hit "(#200) … requires … as an admin".
const _pageTokenCache = new Map();
export async function pageTokenFor(pageId, token) {
  if (_pageTokenCache.has(pageId)) return _pageTokenCache.get(pageId);
  const url = `${GRAPH}/${pageId}?fields=access_token&access_token=${encodeURIComponent(token)}`;
  const res = await gfetch(url, {}, { label: `mint-token ${pageId}` });
  const json = await res.json().catch(() => ({}));
  if (!res.ok || !json.access_token) {
    throw new Error(`could not mint a Page token for page ${pageId} from FB_PAGE_ACCESS_TOKEN (is the Page assigned to the system user?): ${JSON.stringify(json)}`);
  }
  _pageTokenCache.set(pageId, json.access_token);
  return json.access_token;
}
