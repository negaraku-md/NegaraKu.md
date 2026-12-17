// build-barley-flickr-hero.mjs — source the `barley` (air barli) hero from a
// genuine Flickr photo of Malaysian barley-and-gingko water at a kopitiam.
//
// Why Flickr and not Unsplash/Wikimedia: Unsplash has no accurate air-barli
// photo (searches return beer, coffee, plain milk); Wikimedia's "Barley Water"
// is a river in England. Openverse surfaced this CC BY-SA 2.0 Flickr photo by
// avlxyz — two glass mugs of pale, cloudy barley water with straws on a yellow
// kopitiam table with the classic red plastic chairs. It is the ACTUAL drink in
// a real Malaysian setting, so heroKind is "actual" (credit line, no 示意图 badge).
//
// Only the 1024px (_b) size survives on Flickr; a ~1.56x upscale to 1600x900 is
// acceptable for a hero. Attention crop keeps the drinks centred.
//
//   node scripts/build-barley-flickr-hero.mjs
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import https from 'node:https';
import sharp from 'sharp';

const SRC = 'https://live.staticflickr.com/4010/4581382498_dc8c910e69_b.jpg';
const OUTDIR = join('public', 'media', 'food', 'barley');
const OUT = join(OUTDIR, 'hero.webp');
const META = join(OUTDIR, '_barley-flickr-meta.json');

const ATTR = {
  slug: 'barley',
  heroKind: 'actual',
  heroOrigin: 'third-party',
  heroCredit: 'avlxyz / Flickr',
  heroLicense: 'CC BY-SA 2.0',
  heroSource: 'https://www.flickr.com/photos/10559879@N00/4581382498',
  title: 'Barley and Gingko drink - Woo Pin Fish Head Noodle',
  source_image: SRC,
};

function fetchBuf(url) {
  return new Promise((res, rej) => {
    https.get(url, { headers: { 'User-Agent': 'negaraku-media-builder/1.0' } }, (r) => {
      if (r.statusCode !== 200) return rej(new Error(`HTTP ${r.statusCode} for ${url}`));
      const chunks = [];
      r.on('data', (c) => chunks.push(c));
      r.on('end', () => res(Buffer.concat(chunks)));
    }).on('error', rej);
  });
}

async function main() {
  mkdirSync(OUTDIR, { recursive: true });
  const buf = await fetchBuf(SRC);
  // cover-crop to 1600x900, attention keeps the high-contrast glasses in frame.
  let q = 82;
  let out;
  for (; q >= 55; q -= 6) {
    out = await sharp(buf)
      .resize(1600, 900, { fit: 'cover', position: sharp.strategy.attention })
      .webp({ quality: q })
      .toBuffer();
    if (out.length <= 180 * 1024) break;
  }
  writeFileSync(OUT, out);
  writeFileSync(META, JSON.stringify({ ...ATTR, bytes: out.length, quality: q }, null, 2));
  console.log(`wrote ${OUT} — ${Math.round(out.length / 1024)}KB @ q${q}`);
}
main().catch((e) => { console.error(e); process.exit(1); });
