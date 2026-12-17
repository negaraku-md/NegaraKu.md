// build-drink-unsplash-heroes-b2.mjs — representative appetite-first Unsplash heroes
// for the heroless food-lifestyle drink/food articles whose exact Malaysian item is
// not available as a free photo. Same ToS-compliant pipeline as the restaurant batch
// (download endpoint triggered, two-link attribution). heroKind "representative".
// Output: public/media/food/<slug>/hero.webp + _drink-unsplash-b2-meta.json + QA sheet.
import { readFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path'; import sharp from 'sharp';
const ROOT = process.cwd();
function loadKey() {
  if (process.env.UNSPLASH_ACCESS_KEY) return process.env.UNSPLASH_ACCESS_KEY.trim();
  const p = path.join(ROOT, '.env.local');
  if (existsSync(p)) { const m = readFileSync(p, 'utf8').match(/^UNSPLASH_ACCESS_KEY=(.+)$/m); if (m) return m[1].trim(); }
  throw new Error('UNSPLASH_ACCESS_KEY not found');
}
const KEY = loadKey();
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const TARGETS = [
  { slug: 'barley',          q: 'iced barley tea glass',            alt: 'A cold glass of barley drink (representative of barley water)' },
  { slug: 'horlicks',        q: 'iced malted chocolate drink',     alt: 'An iced malted drink (representative of Horlicks)' },
  { slug: 'michael-jackson', q: 'grass jelly drink',               alt: 'A grass-jelly drink (representative of soya cincau)' },
  { slug: 'nutmeg-juice',    q: 'iced fruit cordial glass',        alt: 'A chilled fruit cordial (representative of nutmeg juice)' },
  { slug: 'three-layer-tea', q: 'iced milk tea glass layered',     alt: 'A layered iced milk tea (representative of three-layer tea)' },
  { slug: 'orang-asli-food', q: 'foraged jungle vegetables cooked', alt: 'Foraged foods (representative of Orang Asli foodways)' },
];
const PICK = JSON.parse(process.env.PICK || '{}');
async function api(url) { for (let i = 0; i < 4; i++) { try { const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (r.ok) return r; } catch {} await sleep(1500 * (i + 1)); } return null; }
async function dlBuf(url) { for (let i = 0; i < 4; i++) { try { const r = await fetch(url, { signal: AbortSignal.timeout(60000) }); if (r.ok) return Buffer.from(await r.arrayBuffer()); } catch {} await sleep(1500 * (i + 1)); } return null; }
const meta = [];
const only = process.argv.slice(2);
for (const t of TARGETS) {
  if (only.length && !only.includes(t.slug)) continue;
  const sres = await api(`https://api.unsplash.com/search/photos?query=${encodeURIComponent(t.q)}&orientation=landscape&per_page=10&content_filter=high&client_id=${KEY}`);
  if (!sres) { console.log('SEARCH-FAIL', t.slug); continue; }
  const results = (await sres.json()).results || [];
  if (!results.length) { console.log('NO-RESULTS', t.slug, `(q="${t.q}")`); continue; }
  const idx = Math.min(PICK[t.slug] ?? 0, results.length - 1);
  const photo = results[idx];
  const name = photo.user?.name || '', profile = photo.user?.links?.html || '';
  if (photo.links?.download_location) { try { await api(`${photo.links.download_location}&client_id=${KEY}`); } catch {} }
  const raw = photo.urls?.raw ? `${photo.urls.raw}&w=2000&q=85&fm=jpg&fit=max` : photo.urls?.full;
  const buf = await dlBuf(raw);
  if (!buf) { console.log('DL-FAIL', t.slug); continue; }
  const dir = path.join('public', 'media', 'food', t.slug); mkdirSync(dir, { recursive: true });
  let q = 82, out;
  for (; q >= 30; q -= 6) { out = await sharp(buf).rotate().resize(1600, 900, { fit: 'cover', position: 'attention' }).modulate({ saturation: 1.06, brightness: 1.02 }).webp({ quality: q }).toBuffer(); if (out.length <= 180 * 1024) break; }
  writeFileSync(path.join(dir, 'hero.webp'), out);
  meta.push({ slug: t.slug, heroKind: 'representative', heroAlt: t.alt, heroCredit: name, heroLicense: 'Unsplash License', heroSource: profile, photoId: photo.id, query: t.q, idx, candidates: results.slice(0, 10).map((r) => r.id) });
  console.log(`${t.slug.padEnd(18)} ${Math.round(out.length / 1024)}KB  ${name} (${photo.id}) [${idx}/${results.length}]`);
  await sleep(400);
}
const mp = 'public/media/food/_drink-unsplash-b2-meta.json';
let merged = meta;
if (existsSync(mp)) { const prev = JSON.parse(readFileSync(mp, 'utf8')); const by = new Map(prev.map((m) => [m.slug, m])); for (const m of meta) by.set(m.slug, m); merged = [...by.values()].sort((a, b) => a.slug.localeCompare(b.slug)); }
writeFileSync(mp, JSON.stringify(merged, null, 2));
console.log('\ndone this run:', meta.length, '| total meta:', merged.length);
