// inject-barley-hero.mjs — insert the barley (air barli) hero block into the
// master + 12 translations, after the `slug:` line. Idempotent (skips a file
// that already has a `hero:`), EOL-aware. Hero fields match the teh-tarik
// "actual / third-party" CC convention; heroAlt is localized per language.
//
//   node scripts/inject-barley-hero.mjs            # dry-run
//   node scripts/inject-barley-hero.mjs --apply
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const APPLY = process.argv.includes('--apply');
const DIR = join('knowledge', 'food-lifestyle');
// barley's master language is EN (barley.md); ms is a suffixed translation.
const MASTER = 'en';
const LANGS = ['en', 'ms', 'zh', 'ta', 'ja', 'ko', 'th', 'vi', 'id', 'ar', 'hi', 'es', 'fr'];

const ALT = {
  ms: 'Dua mug kaca air barli pucat berawan dengan straw di atas meja kedai kopi di Malaysia',
  en: 'Two glass mugs of pale, cloudy barley water with straws on a table at a Malaysian coffee shop',
  zh: '马来西亚咖啡店桌上两杯插着吸管的淡色浑浊薏米水（barley water）',
  ta: 'மலேசியக் காபிக் கடை மேசையில் ஸ்ட்ரா வைத்த, வெளிர் கலங்கிய பார்லி நீர் (air barli) கொண்ட இரண்டு கண்ணாடி மக்குகள்',
  ja: 'マレーシアの喫茶店のテーブルに置かれた、ストロー付きの淡く濁ったバーリー水（air barli）のガラスマグ2杯',
  ko: '말레이시아 커피숍 테이블에 놓인, 빨대를 꽂은 뽀얗고 흐린 보리 음료(air barli) 유리 머그 두 잔',
  th: 'แก้วมัคแก้วสองใบใส่น้ำบาร์เลย์ (air barli) สีขุ่นอ่อน พร้อมหลอดดูด บนโต๊ะร้านกาแฟในมาเลเซีย',
  vi: 'Hai cốc thủy tinh nước lúa mạch (air barli) màu nhạt, đục, có ống hút, trên bàn một quán cà phê Malaysia',
  id: 'Dua mug kaca air barli pucat dan keruh dengan sedotan di atas meja kedai kopi di Malaysia',
  ar: 'كوبان زجاجيان من ماء الشعير (air barli) الباهت العكِر مع قشّتين على طاولة مقهى ماليزي',
  hi: 'मलेशियाई कॉफ़ी शॉप की मेज़ पर स्ट्रॉ लगे, हल्के धुंधले जौ के पानी (air barli) के दो काँच के मग',
  es: 'Dos tazas de vidrio de agua de cebada (air barli) pálida y turbia con pajitas en la mesa de una cafetería malasia',
  fr: "Deux mugs en verre d'eau d'orge (air barli) pâle et trouble avec des pailles, sur la table d'un café malaisien",
};

function block(lang, eol) {
  const L = [
    'hero: "/media/food/barley/hero.webp"',
    'heroKind: "actual"',
    'heroOrigin: "third-party"',
    `heroAlt: ${JSON.stringify(ALT[lang])}`,
    'heroCredit: "avlxyz / Flickr"',
    'heroLicense: "CC BY-SA 2.0"',
    'heroSource: "https://www.flickr.com/photos/10559879@N00/4581382498"',
  ];
  return L.join(eol) + eol;
}

let changed = 0, skipped = 0, missing = 0;
for (const lang of LANGS) {
  const f = join(DIR, lang === MASTER ? 'barley.md' : `barley.${lang}.md`);
  if (!existsSync(f)) { console.log(`  ✗ missing ${f}`); missing++; continue; }
  const raw = readFileSync(f, 'utf8');
  if (/^hero:/m.test(raw)) { console.log(`  = ${f} (already has hero)`); skipped++; continue; }
  const eol = raw.includes('\r\n') ? '\r\n' : '\n';
  const m = raw.match(/^slug:.*$/m);
  if (!m) { console.log(`  ✗ no slug line in ${f}`); missing++; continue; }
  const idx = raw.indexOf(m[0]) + m[0].length;
  // insert after slug line (consume its line break, then re-add)
  const after = raw.slice(idx).replace(/^\r?\n/, '');
  const out = raw.slice(0, idx) + eol + block(lang, eol) + after;
  if (APPLY) writeFileSync(f, out);
  console.log(`  + ${f}`);
  changed++;
}
console.log(`\n${APPLY ? 'APPLIED' : 'DRY-RUN'} — changed:${changed} skipped:${skipped} missing:${missing}`);
if (!APPLY) console.log('Re-run with --apply to write.');
