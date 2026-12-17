// inject-restaurant-unsplash-heroes.mjs — inject the Unsplash hero block into the
// 20 heroless MICHELIN restaurant articles (master .md = en + 12 translations).
// Reads:
//   public/media/food/_restaurant-unsplash-b2-meta.json   (slug, credit, license, source, en heroAlt)
//   scratchpad heroalt-translations.json                  (slug -> {lang: localized heroAlt})
// Inserts, after the `slug: "..."` line, matching the live schema (see aliyaa.md):
//   hero / heroKind:"representative" / heroOrigin:"third-party" / heroAlt / heroCredit /
//   heroLicense:"Unsplash License" / heroSource
// Idempotent: a file that already has a `hero:` line is skipped. Freshness-neutral
// (hero* fields are not translated-content fields), so no translate:stamp needed.
import fs from 'node:fs';

const TRANS = process.argv[2]; // path to heroalt-translations.json
const META = process.argv[3] || 'public/media/food/_restaurant-unsplash-b2-meta.json'; // meta file (restaurant default; pass drink meta for that batch)
if (!TRANS || !fs.existsSync(TRANS)) { console.error('usage: node inject-restaurant-unsplash-heroes.mjs <translations.json>'); process.exit(1); }
const meta = JSON.parse(fs.readFileSync(META, 'utf8'));
const trans = JSON.parse(fs.readFileSync(TRANS, 'utf8'));
const LANGS = ['ms', 'zh', 'ta', 'ja', 'ko', 'th', 'vi', 'id', 'ar', 'hi', 'es', 'fr'];

// YAML double-quoted scalar safety: no straight double-quotes or newlines inside.
const yq = (s) => String(s).replace(/"/g, '').replace(/\s*[\r\n]+\s*/g, ' ').trim();

let injected = 0, skipped = 0, failed = [];
for (const m of meta) {
  const variants = [['', 'en'], ...LANGS.map((l) => [`.${l}`, l])];
  for (const [suf, lang] of variants) {
    const f = `knowledge/food-lifestyle/${m.slug}${suf}.md`;
    if (!fs.existsSync(f)) { failed.push(`${f} (missing)`); continue; }
    let raw = fs.readFileSync(f, 'utf8');
    if (/^hero:\s*/m.test(raw)) { skipped++; continue; } // already has a hero
    const eol = raw.includes('\r\n') ? '\r\n' : '\n';
    const alt = lang === 'en' ? m.heroAlt : (trans[m.slug]?.[lang] || m.heroAlt);
    const block = [
      `hero: "/media/food/${m.slug}/hero.webp"`,
      `heroKind: "representative"`,
      `heroOrigin: "third-party"`,
      `heroAlt: "${yq(alt)}"`,
      `heroCredit: "${yq(m.heroCredit)}"`,
      `heroLicense: "Unsplash License"`,
      `heroSource: "${yq(m.heroSource)}"`,
    ].join(eol);
    // Insert right after the `slug: "..."` line.
    const slugRe = new RegExp(`^(slug:\\s*"[^"]*"\\s*)$`, 'm');
    if (!slugRe.test(raw)) { failed.push(`${f} (no slug line)`); continue; }
    raw = raw.replace(slugRe, (mm) => `${mm.replace(/\s*$/, '')}${eol}${block}`);
    fs.writeFileSync(f, raw);
    injected++;
  }
}
console.log(`injected: ${injected}  skipped(already-hero): ${skipped}  failed: ${failed.length}`);
if (failed.length) console.log(failed.join('\n'));
