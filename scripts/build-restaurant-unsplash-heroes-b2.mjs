// build-restaurant-unsplash-heroes-b2.mjs — appetite-first Unsplash heroes for the
// 20 MICHELIN place/restaurant articles that still have NO hero (specific venues
// not on Wikimedia Commons). Follows the established food-hero standard: the hero
// is a REPRESENTATIVE appetite-first stock image of the venue's cuisine/signature
// dish (never claimed as the restaurant's own plate; labelled representative in
// heroAlt), with full Unsplash attribution so ArticleView renders the two required
// links (photographer→profile + "Unsplash"→unsplash.com, both UTM-tagged) and the
// download event is triggered per the Unsplash API production guidelines.
//
// Env: UNSPLASH_ACCESS_KEY (.env.local or environment).
// Output: public/media/food/<slug>/hero.webp  +  a meta json + a QA contact sheet.
// Does NOT touch article frontmatter — injection is a separate reviewed step after
// the contact-sheet QA.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = process.cwd();
function loadKey() {
  if (process.env.UNSPLASH_ACCESS_KEY) return process.env.UNSPLASH_ACCESS_KEY.trim();
  const p = path.join(ROOT, '.env.local');
  if (existsSync(p)) { const m = readFileSync(p, 'utf8').match(/^UNSPLASH_ACCESS_KEY=(.+)$/m); if (m) return m[1].trim(); }
  throw new Error('UNSPLASH_ACCESS_KEY not found (.env.local or env)');
}
const KEY = loadKey();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Appetite-first, cuisine/signature-dish queries (NOT the venue name — the hero is
// representative stock, not the restaurant). `idx` lets a later pass pick a better
// candidate than [0] after contact-sheet QA; `alt` is the representative heroAlt.
const TARGETS = [
  { slug: 'akar',                   q: 'fine dining plated dish',        alt: 'A refined plated fine-dining course (representative)' },
  { slug: 'au-jardin',              q: 'european gourmet plate',          alt: 'An elegant European gourmet course (representative)' },
  { slug: 'beta',                   q: 'modern plated tasting dish',      alt: 'A modern plated tasting-menu course (representative)' },
  { slug: 'bibiks-kitchen',         q: 'laksa noodle soup',               alt: 'A bowl of laksa (representative of the Peranakan kitchen)' },
  { slug: 'bm-yam-rice',            q: 'braised pork rice bowl chinese',  alt: 'A braised pork rice bowl (representative of the Teochew shop)' },
  { slug: 'chim-by-chef-noom',      q: 'thai curry fine dining dish',     alt: 'A plated Thai course (representative of the cuisine)' },
  { slug: 'communal-table-by-gen',  q: 'gourmet tasting menu plate',      alt: 'A modern tasting-menu course (representative)' },
  { slug: 'dc-by-darren-chin',      q: 'french gourmet cuisine plate',    alt: 'A French fine-dining course (representative)' },
  { slug: 'de-wan-1958',            q: 'nasi lemak plate',                alt: 'A Malaysian nasi lemak plate (representative of the cuisine)' },
  { slug: 'dewakan',                q: 'fine dining degustation plate',   alt: 'A degustation course (representative of modern dining)' },
  { slug: 'gulainya',               q: 'malaysian curry dish',            alt: 'A Malaysian curry dish (representative of the cuisine)' },
  { slug: 'hai-kah-lang',           q: 'seafood noodle soup bowl',        alt: 'A bowl of seafood noodle soup (representative)' },
  { slug: 'ivys-nyonya-cuisine',    q: 'curry laksa bowl',                alt: 'A bowl of laksa (representative of Nyonya food)' },
  { slug: 'lai-foong-lala-noodles', q: 'clam noodle soup bowl',           alt: 'A bowl of clam (lala) noodle soup (representative)' },
  { slug: 'lama',                   q: 'malaysian curry noodle',          alt: 'A Malaysian curry dish (representative of the Nyonya kitchen)' },
  { slug: 'molina',                 q: 'modern gastronomy plate',         alt: 'A modern gastronomy course (representative)' },
  { slug: 'neighbourwood',          q: 'european bistro dish',            alt: 'A European bistro dish (representative of the cuisine)' },
  { slug: 'potager',                q: 'french vegetable fine dining',    alt: 'A vegetable-forward French course (representative)' },
  { slug: 'sifu',                   q: 'peranakan curry dish',            alt: 'A Peranakan curry dish (representative of the cuisine)' },
  { slug: 'terra-dining',           q: 'gourmet plated fine dining course', alt: 'A Malaysian fine-dining course (representative)' },
];

// optional per-slug override: pick candidate index N from the search (QA re-pick)
const PICK = JSON.parse(process.env.PICK || '{}'); // { slug: idx }

async function api(url) {
  for (let i = 0; i < 4; i++) {
    try { const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (r.ok) return r; if (r.status === 403) { console.error('  ! 403 (rate limit?) '); } }
    catch (e) { /* retry */ }
    await sleep(1500 * (i + 1));
  }
  return null;
}
async function dlBuf(url) {
  for (let i = 0; i < 4; i++) { try { const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch {} await sleep(1500 * (i + 1)); }
  return null;
}

const meta = [];
const only = process.argv.slice(2); // optional: limit to given slugs
for (const t of TARGETS) {
  if (only.length && !only.includes(t.slug)) continue;
  const sres = await api(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(t.q)}&orientation=landscape&per_page=10&content_filter=high&client_id=${KEY}`);
  if (!sres) { console.log('SEARCH-FAIL', t.slug); continue; }
  const results = (await sres.json()).results || [];
  if (!results.length) { console.log('NO-RESULTS', t.slug, `(q="${t.q}")`); continue; }
  const idx = Math.min(PICK[t.slug] ?? 0, results.length - 1);
  const photo = results[idx];
  const name = photo.user?.name || '';
  const profile = photo.user?.links?.html || '';
  // Trigger download event (Unsplash production compliance). Non-fatal.
  if (photo.links?.download_location) { try { await api(`${photo.links.download_location}&client_id=${KEY}`); } catch {} }
  const raw = photo.urls?.raw ? `${photo.urls.raw}&w=2000&q=85&fm=jpg&fit=max` : photo.urls?.full;
  const buf = await dlBuf(raw);
  if (!buf) { console.log('DL-FAIL', t.slug); continue; }
  const dir = path.join('public', 'media', 'food', t.slug);
  mkdirSync(dir, { recursive: true });
  let q = 82, out;
  for (; q >= 30; q -= 6) { out = await sharp(buf).rotate().resize(1600, 900, { fit: 'cover', position: 'attention' }).modulate({ saturation: 1.06, brightness: 1.02 }).webp({ quality: q }).toBuffer(); if (out.length <= 180 * 1024) break; }
  writeFileSync(path.join(dir, 'hero.webp'), out);
  meta.push({ slug: t.slug, heroAlt: t.alt, heroCredit: name, heroLicense: 'Unsplash License', heroSource: profile, photoId: photo.id, query: t.q, idx, candidates: results.slice(0, 10).map((r) => r.id) });
  console.log(`${t.slug.padEnd(26)} ${Math.round(out.length / 1024)}KB  ${name} (${photo.id}) [${idx}/${results.length}]`);
  await sleep(400);
}
// Merge with any existing meta so a partial re-run doesn't drop earlier results.
const metaPath = 'public/media/food/_restaurant-unsplash-b2-meta.json';
let merged = meta;
if (existsSync(metaPath)) {
  const prev = JSON.parse(readFileSync(metaPath, 'utf8'));
  const bySlug = new Map(prev.map((m) => [m.slug, m]));
  for (const m of meta) bySlug.set(m.slug, m);
  merged = [...bySlug.values()].sort((a, b) => a.slug.localeCompare(b.slug));
}
writeFileSync(metaPath, JSON.stringify(merged, null, 2));
console.log('\ndone this run:', meta.length, '/', (only.length || TARGETS.length), '| total meta:', merged.length);
