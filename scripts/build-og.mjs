// build-og.mjs — render Open Graph images (1200×630) for social/Facebook link
// previews. Generates a branded DEFAULT card plus a PER-ARTICLE card that mirrors
// the article hero (breadcrumb + status chips + title + summary) with the
// NegaraKu.md badge lockup top-right. Uses `sharp` to rasterise SVG → PNG.
// Non-fatal: if sharp is unavailable it warns, writes the default SVG, and skips.

import { mkdir, writeFile, readFile, readdir, unlink } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { esc, textWidth, bloom, badge, chip, CHIP_FONT, TITLE_FONT, BODY_FONT } from './lib/card-brand.mjs';
// Arabic (RTL) cards resolve 'Noto Naskh Arabic' via fontconfig — exactly like the
// CJK/Tamil/Thai cards — NOT via a per-card base64 @font-face. CI registers the vendored
// TTF (cp assets/og-fonts/*.ttf ~/.fonts/ + fc-cache -f in deploy.yml). An embedded
// data-URI @font-face with a variable weight range segfaults librsvg (inside sharp) on
// CI Linux; HarfBuzz shapes the RTL glyphs the same whether the font is embedded or not.
const AR_FONTS = '';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, 'public', 'og');
const MANIFEST = path.join(ROOT, 'public', 'api', 'articles.json');
// "Today" for the overdue-review check. Fixed per build; that is fine for a
// static site rebuilt on every deploy.
const NOW = new Date();
const CACHE_FILE = path.join(OUT_DIR, '.ogcache.json');

// Incremental key for one article card: every field that articleSvg() renders,
// plus the overdue flag (so a card flips to red on its due date without a global
// rebuild) and a template version (so a code/logo change regenerates everything).
const ogHash = (a, overdue, tv) =>
  createHash('sha256')
    .update(JSON.stringify([
      a.lang, a.title, a.summary, a.category,
      Array.isArray(a.subcategory) ? a.subcategory[0] : null,
      a.mode, a.sensitivity, a.published, a.reviewed, a.updated, a.reviewDue, overdue, a.hero ?? null, tv,
    ]))
    .digest('hex').slice(0, 16);

// All card files under public/og — PNG og:images + .thumb.webp card thumbnails
// (for pruning cards of deleted articles).
async function collectCards(dir) {
  const out = [];
  let entries = [];
  try { entries = await readdir(dir, { withFileTypes: true }); } catch { return out; }
  for (const e of entries) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...await collectCards(p));
    else if (e.name.endsWith('.png') || e.name.endsWith('.thumb.webp')) out.push(p);
  }
  return out;
}

// esc, textWidth, bloom, badge, chip, CHIP_FONT, TITLE_FONT, BODY_FONT now come
// from the shared brand standard (scripts/lib/card-brand.mjs).
const titleCase = (id) => id.split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

// --- taxonomy (mirrors src/lib/categories.ts) — pillar + localized category
// names, so the breadcrumb reads exactly like the article page. --------------
const PILLAR = {
  understand: { ms: 'Kenali Malaysia', en: 'Understand Malaysia', zh: '认识马来西亚' },
  living: { ms: 'Hidup di Malaysia', en: 'Living in Malaysia', zh: '在马来西亚生活' },
  'doing-business': { ms: 'Berniaga di Malaysia', en: 'Doing Business in Malaysia', zh: '在马来西亚经商' },
};
const CAT = Object.fromEntries(
  [
    ['malaysia','understand','Malaysia','Malaysia','马来西亚'],['states','understand','Negeri & Wilayah','States & Territories','州与联邦直辖区'],
    ['government','understand','Kerajaan','Government','政府'],['law','understand','Undang-Undang','Law & Regulations','法律与法规'],
    ['economy','understand','Ekonomi','Economy','经济'],['arts-culture','understand','Seni & Budaya','Arts & Culture','艺术与文化'],
    ['glossary','understand','Glosari','Glossary','术语库'],['international','understand','Antarabangsa','International','国际'],
    ['business','doing-business','Perniagaan','Business','商业'],['taxation','doing-business','Percukaian','Taxation','税务'],
    ['company-secretary','doing-business','Setiausaha Syarikat','Company Secretary','公司秘书'],['accounting','doing-business','Perakaunan','Accounting','会计'],
    ['audit','doing-business','Audit & Jaminan','Audit & Assurance','审计与鉴证'],['employment','doing-business','Pekerjaan & HR','Employment & HR','就业与人力资源'],
    ['finance','doing-business','Kewangan & Perbankan','Finance & Banking','金融与银行'],['industries','doing-business','Industri','Industries','行业'],
    ['companies','doing-business','Syarikat','Companies','公司'],['technology','doing-business','Teknologi & AI','Technology & AI','科技与人工智能'],
    ['education','living','Pendidikan','Education','教育'],['healthcare','living','Kesihatan','Healthcare','医疗保健'],
    ['property','living','Hartanah','Property','房地产'],['transport','living','Pengangkutan','Transport','交通'],
    ['tourism','living','Pelancongan','Tourism','旅游'],['food-lifestyle','living','Makanan & Gaya Hidup','Food & Lifestyle','美食与生活'],
    ['public-safety','living','Keselamatan Awam','Public Safety','公共安全'],['agriculture','living','Pertanian','Agriculture','农业'],
    ['energy','living','Tenaga & Utiliti','Energy & Utilities','能源与公用事业'],['environment','living','Alam Sekitar','Environment','环境'],
    ['sports','living','Sukan','Sports','体育'],['settling-in','living','Menetap di Malaysia','Settling In','落地安顿'],
    ['money-daily-life','living','Wang & Kehidupan Harian','Money & Daily Life','金钱与日常'],['cost-of-living','living','Kos Sara Hidup','Cost of Living','生活成本'],
  ].map(([id, pillar, ms, en, zh]) => [id, { pillar, ms, en, zh }]),
);
// Sensitivity labels in every launched locale (mirrors src/components/TrustBadge.astro).
const SENS = {
  race: { ms: 'Sensitif — kaum', en: 'Sensitive — race', zh: '敏感——种族', ta: 'உணர்திறன் மிக்கது — இனம்', ja: 'センシティブ — 人種', ko: '민감 — 인종', th: 'อ่อนไหว — เชื้อชาติ', vi: 'Nhạy cảm — chủng tộc', id: 'Sensitif — ras', ar: 'حساس — العرق', hi: 'संवेदनशील — नस्ल', es: 'Sensible — raza', fr: 'Sensible — race' },
  religion: { ms: 'Sensitif — agama', en: 'Sensitive — religion', zh: '敏感——宗教', ta: 'உணர்திறன் மிக்கது — மதம்', ja: 'センシティブ — 宗教', ko: '민감 — 종교', th: 'อ่อนไหว — ศาสนา', vi: 'Nhạy cảm — tôn giáo', id: 'Sensitif — agama', ar: 'حساس — الدين', hi: 'संवेदनशील — धर्म', es: 'Sensible — religión', fr: 'Sensible — religion' },
  royalty: { ms: 'Sensitif — institusi diraja', en: 'Sensitive — royalty', zh: '敏感——王室', ta: 'உணர்திறன் மிக்கது — அரச நிறுவனம்', ja: 'センシティブ — 王室', ko: '민감 — 왕실', th: 'อ่อนไหว — สถาบันพระมหากษัตริย์', vi: 'Nhạy cảm — hoàng gia', id: 'Sensitif — institusi kerajaan', ar: 'حساس — المؤسسة الملكية', hi: 'संवेदनशील — राजसत्ता', es: 'Sensible — realeza', fr: 'Sensible — royauté' },
  constitution: { ms: 'Sensitif — perlembagaan', en: 'Sensitive — constitution', zh: '敏感——宪法', ta: 'உணர்திறன் மிக்கது — அரசியலமைப்பு', ja: 'センシティブ — 憲法', ko: '민감 — 헌법', th: 'อ่อนไหว — รัฐธรรมนูญ', vi: 'Nhạy cảm — hiến pháp', id: 'Sensitif — konstitusi', ar: 'حساس — الدستور', hi: 'संवेदनशील — संविधान', es: 'Sensible — constitución', fr: 'Sensible — constitution' },
  elections: { ms: 'Sensitif — pilihan raya', en: 'Sensitive — elections', zh: '敏感——选举', ta: 'உணர்திறன் மிக்கது — தேர்தல்கள்', ja: 'センシティブ — 選挙', ko: '민감 — 선거', th: 'อ่อนไหว — การเลือกตั้ง', vi: 'Nhạy cảm — bầu cử', id: 'Sensitif — pemilu', ar: 'حساس — الانتخابات', hi: 'संवेदनशील — चुनाव', es: 'Sensible — elecciones', fr: 'Sensible — élections' },
  security: { ms: 'Sensitif — keselamatan', en: 'Sensitive — security', zh: '敏感——安全', ta: 'உணர்திறன் மிக்கது — பாதுகாப்பு', ja: 'センシティブ — 安全保障', ko: '민감 — 안보', th: 'อ่อนไหว — ความมั่นคง', vi: 'Nhạy cảm — an ninh', id: 'Sensitif — keamanan', ar: 'حساس — الأمن', hi: 'संवेदनशील — सुरक्षा', es: 'Sensible — seguridad', fr: 'Sensible — sécurité' },
  health: { ms: 'Sensitif — kesihatan', en: 'Sensitive — health', zh: '敏感——健康', ta: 'உணர்திறன் மிக்கது — சுகாதாரம்', ja: 'センシティブ — 健康', ko: '민감 — 건강', th: 'อ่อนไหว — สุขภาพ', vi: 'Nhạy cảm — sức khỏe', id: 'Sensitif — kesehatan', ar: 'حساس — الصحة', hi: 'संवेदनशील — स्वास्थ्य', es: 'Sensible — salud', fr: 'Sensible — santé' },
  'legal-proceedings': { ms: 'Sensitif — perundangan', en: 'Sensitive — legal', zh: '敏感——法律程序', ta: 'உணர்திறன் மிக்கது — சட்டம்', ja: 'センシティブ — 法律', ko: '민감 — 법률', th: 'อ่อนไหว — กฎหมาย', vi: 'Nhạy cảm — pháp lý', id: 'Sensitif — hukum', ar: 'حساس — الشؤون القانونية', hi: 'संवेदनशील — कानूनी', es: 'Sensible — legal', fr: 'Sensible — juridique' },
};

// Localized taxonomy PARSED from the real source (src/lib), so the breadcrumb reads
// exactly like the article page in EVERY launched language — no ms/en/zh-only drift.
function parseLocaleObj(body) {
  const o = {}; const re = /([A-Za-z]+):\s*(['"])((?:\\.|(?!\2).)*)\2/g; let m;
  while ((m = re.exec(body))) o[m[1]] = m[3];
  return o;
}
// `id: 'x' … name: { … }` pairs (nearest name after each id) → { id: {loc: value} }.
// Covers PILLARS + CATEGORIES (stray mode/contentType entries are harmless — looked
// up only by known category/pillar id).
function parseNamed(src) {
  const out = {}; const re = /id:\s*['"]([^'"]+)['"](?:(?!\bid:\s*['"])[\s\S])*?name:\s*\{([^}]*)\}/g; let m;
  while ((m = re.exec(src))) out[m[1]] = parseLocaleObj(m[2]);
  return out;
}
const _catSrc = readFileSync(path.join(ROOT, 'src', 'lib', 'categories.ts'), 'utf8');
const _subSrc = readFileSync(path.join(ROOT, 'src', 'lib', 'subcategories.ts'), 'utf8');
const NAMES = parseNamed(_catSrc);              // pillar id + category id → localized name
const CAT_PILLAR = (() => {                       // category id → pillar id
  const out = {}; const re = /id:\s*'([^']+)'(?:(?!id:\s*')[\s\S])*?pillar:\s*'([^']+)'/g; let m;
  while ((m = re.exec(_catSrc))) out[m[1]] = m[2];
  return out;
})();
const SUBCATS = (() => {                          // subcategory id → localized label
  const out = {}; const re = /['"]?([A-Za-z0-9][\w-]*)['"]?:\s*\{([^}]*)\}/g; let m;
  while ((m = re.exec(_subSrc))) out[m[1]] = parseLocaleObj(m[2]);
  return out;
})();
// Pick a localized value with fallback: target → en → ms.
const loc = (obj, lang) => (obj ? (obj[lang] || obj.en || obj.ms) : undefined);
// UI-string helper for labels baked into the card (mirrors the site's L()).
const L = (lang, ms, en, zh, ta, ja, ko, th, vi, id, ar, hi, es, fr) => ({ ms, en, zh, ta, ja, ko, th, vi, id, ar, hi, es, fr }[lang] ?? en ?? ms);
const fmtDate = (iso, lang) => {
  if (!iso) return null;
  try {
    return new Date(iso).toLocaleDateString(
      lang === 'zh' ? 'zh-CN' : lang === 'ms' ? 'ms-MY' : lang,
      { day: 'numeric', month: 'short', year: 'numeric' });
  } catch { return iso; }
};
// Wrap a title/summary into lines. Latin wraps by words; CJK by character.
function wrapText(text, { maxLatin, maxCjk, maxLines }) {
  const cjk = /[㐀-鿿一-龥]/.test(text);
  const lines = [];
  if (cjk) {
    let line = '';
    for (const ch of Array.from(text)) {
      if (Array.from(line).length >= maxCjk) { lines.push(line); line = ''; if (lines.length >= maxLines) break; }
      line += ch;
    }
    if (line && lines.length < maxLines) lines.push(line);
  } else {
    let line = '';
    for (const w of text.split(/\s+/)) {
      if (line && (line + ' ' + w).length > maxLatin) { lines.push(line); line = w; if (lines.length >= maxLines) break; }
      else line = line ? line + ' ' + w : w;
    }
    if (line && lines.length < maxLines) lines.push(line);
  }
  const joined = lines.join(cjk ? '' : ' ');
  const full = cjk ? text.replace(/\s+/g, '') : text.replace(/\s+/g, ' ');
  if (lines.length && joined.length < full.length) lines[lines.length - 1] = lines[lines.length - 1].replace(/\s*$/, '') + '…';
  return lines;
}

// The top-corner brand lockup — the official NegaraKu.md logo's proportions,
// measured from the master artwork: hexagon HEIGHT = 5.48 × the wordmark
// font-size (logo hexagon 612px : wordmark cap ≈ 112px), and the gap from the
// hexagon's bottom to the wordmark = 0.108 × hexagon height. This makes the mark
// dominant over the wordmark exactly as the real logo (hexagon : wordmark width
// ≈ 1 : 1.4), instead of the old small-icon-over-big-text lockup. `cx` is the
// shared centre of the stacked badge + wordmark; `topY` is the badge's top edge.
function brandLockup(cx, font, ink, topY) {
  const bs = Math.round(5.48 * font);                 // hexagon size (height)
  const cy = topY + bs / 2;                           // badge() wants its centre
  const wy = Math.round(cy + bs / 2 + 0.108 * bs + 0.72 * font); // wordmark baseline
  // Solid dark PLATE behind the lockup, so the logo always sits on its own near-
  // black background — exactly like the master logo artwork — and never washes out
  // on a bright or same-colour hero photo (e.g. a gold-background portrait). This is
  // the robust fix over a soft scrim. Barely visible on the dark text card.
  const hexW = 0.882 * bs, wordW = 6.8 * font;        // widths of the two elements
  const padX = Math.round(font * 1.25);
  const plateW = Math.round(Math.max(hexW, wordW) + padX * 2);
  const top = Math.round(topY - font * 0.85);
  const bottom = Math.round(wy + font * 0.3 + font * 0.85); // wordmark baseline + descender + pad
  const plateX = Math.round(cx - plateW / 2);
  const r = Math.round(font * 0.9);
  return `<rect x="${plateX}" y="${top}" width="${plateW}" height="${bottom - top}" rx="${r}" ry="${r}" fill="#0A0A0A" fill-opacity="0.72"/>
  ${badge(cx, cy, bs)}
  <text x="${cx}" y="${wy}" text-anchor="middle" font-family="${TITLE_FONT}" font-size="${font}" font-weight="700" fill="${ink}">NegaraKu<tspan fill="#FFC000">.md</tspan></text>`;
}

function articleSvg(a) {
  const lang = a.lang;
  const cjkTitle = /[㐀-鿿一-龥]/.test(a.title || '');
  // Lead the SUMMARY font stack with the article's own script font. The generic
  // fallback chain (Lato → … → Noto CJK) resolved the normal-weight (400) CJK
  // summary UNRELIABLY — under concurrent rendering some cards came out as tofu
  // boxes while the bold title/chips/breadcrumb were always fine. Noto's
  // per-script fonts cover Latin + digits too, so a mixed CJK+Latin summary
  // renders entirely from one font with NO fallback (deterministic). Latin
  // languages keep the Lato stack unchanged.
  // Chain ALL regional CJK variants: the Debian fonts-noto-cjk OTC sometimes
  // exposes some regional families to fontconfig/librsvg but not others (the
  // Korean 'KR' regular was rendering as tofu boxes while the bold title fell
  // back fine). All four share the full CJK+Hangul+Kana glyph set, so whichever
  // variant actually resolves renders the text — no more per-script tofu.
  const SCRIPT_FONT = { zh: "'Noto Sans CJK SC', 'Noto Sans CJK TC', 'Noto Sans CJK JP', 'Noto Sans CJK KR'", ja: "'Noto Sans CJK JP', 'Noto Sans CJK SC', 'Noto Sans CJK TC', 'Noto Sans CJK KR'", ko: "'Noto Sans CJK KR', 'Noto Sans CJK JP', 'Noto Sans CJK SC', 'Noto Sans CJK TC'", ta: "'Noto Sans Tamil'", th: "'Noto Sans Thai'", ar: "'Noto Naskh Arabic'", hi: "'Noto Sans Devanagari'" };
  // Lead EVERY text element's stack with the article's own script font — not just the
  // summary. The title, breadcrumb and chips previously used the bare TITLE_FONT/
  // BODY_FONT (Montserrat/Lato-led) and relied on fontconfig to FALL BACK to Noto CJK/
  // Tamil/Thai/etc.; that fallback is UNRELIABLE under librsvg on CI (the same flakiness
  // that boxed the summary), so a non-Latin TITLE could ship as tofu (□□□) with only the
  // Latin run — e.g. a bare "PBT" inside a Chinese headline — rendering. Prefixing the
  // explicit script font makes all of them deterministic: one font covers the glyphs.
  const bodyFont = (SCRIPT_FONT[lang] ? SCRIPT_FONT[lang] + ', ' : '') + BODY_FONT;
  const titleFont = (SCRIPT_FONT[lang] ? SCRIPT_FONT[lang] + ', ' : '') + TITLE_FONT;
  const pillarId = CAT_PILLAR[a.category];
  // Breadcrumb: pillar / category / subcategory — localized from the real taxonomy.
  const crumb = [
    pillarId && loc(NAMES[pillarId], lang),
    loc(NAMES[a.category], lang) || titleCase(a.category),
    Array.isArray(a.subcategory) && a.subcategory[0]
      ? (loc(SUBCATS[a.subcategory[0]], lang) || titleCase(a.subcategory[0]))
      : null,
  ].filter(Boolean).join('  /  ');

  // Chips — mode, sensitivity, published, next-review (red once overdue).
  const pubDate = fmtDate(a.published ?? a.reviewed ?? a.updated, lang);
  const overdue = a.reviewDue && new Date(a.reviewDue) < NOW;
  const chipDefs = [];
  chipDefs.push(a.mode === 'narrative'
    ? [L(lang, 'Naratif', 'Narrative', '叙事', 'கதையாடல்', '物語', '서사', 'เชิงบรรยาย', 'Tường thuật', 'Naratif', 'سردي', 'वर्णनात्मक', 'Narrativo', 'Narratif'), '#60a5fa', 'rgba(96,165,250,.4)', 'rgba(96,165,250,.12)']
    : [L(lang, 'Praktikal', 'Practical', '实用', 'நடைமுறை', '実用', '실용', 'เชิงปฏิบัติ', 'Thực tiễn', 'Praktis', 'عملي', 'व्यावहारिक', 'Práctico', 'Pratique'), '#60a5fa', 'rgba(96,165,250,.4)', 'rgba(96,165,250,.12)']);
  if (a.sensitivity && a.sensitivity !== 'none' && SENS[a.sensitivity])
    chipDefs.push([loc(SENS[a.sensitivity], lang), '#f87171', 'rgba(248,113,113,.45)', 'rgba(248,113,113,.12)']);
  if (pubDate)
    chipDefs.push([`${L(lang, 'Diterbitkan', 'Published', '已发布', 'வெளியிடப்பட்டது', '公開済み', '공개됨', 'เผยแพร่แล้ว', 'Đã xuất bản', 'Diterbitkan', 'منشور', 'प्रकाशित', 'Publicado', 'Publié')}: ${pubDate}`, '#4ade80', 'rgba(74,222,128,.4)', 'rgba(74,222,128,.12)']);
  if (a.reviewDue) {
    const label = overdue
      ? L(lang, 'Semakan tertunggak', 'Review overdue', '审阅逾期', 'மதிப்பாய்வு தாமதமாகிவிட்டது', 'レビュー期限超過', '검토 기한 초과', 'เกินกำหนดตรวจทาน', 'Quá hạn duyệt', 'Tinjauan terlambat', 'مراجعة متأخرة', 'समीक्षा बकाया', 'Revisión vencida', 'Révision en retard')
      : L(lang, 'Semakan seterusnya', 'Next review', '下次审阅', 'அடுத்த மதிப்பாய்வு', '次回レビュー', '다음 검토', 'การตรวจทานครั้งถัดไป', 'Lần duyệt tiếp theo', 'Tinjauan berikutnya', 'المراجعة التالية', 'अगली समीक्षा', 'Próxima revisión', 'Prochaine révision');
    chipDefs.push([`${label}: ${fmtDate(a.reviewDue, lang)}`,
      overdue ? '#f87171' : '#9A9AB8', overdue ? 'rgba(248,113,113,.5)' : 'rgba(99,99,108,.9)', overdue ? 'rgba(248,113,113,.12)' : '#141419']);
  }
  // RTL (Arabic): mirror the card — text right-anchored, chips laid out from the
  // right, badge + watermark on the left.
  const RTL = lang === 'ar';
  const EDGE = RTL ? 1124 : 76;         // inline-start text edge
  const ANCHOR = RTL ? 'end' : 'start';
  const chips = [];
  if (RTL) {
    let cx = 1124;
    for (const d of chipDefs) { const w = 22 + textWidth(d[0], CHIP_FONT); cx -= w; chips.push(chip(cx, 151, ...d, bodyFont).svg); cx -= 11; }
  } else {
    let cx = 76;
    for (const d of chipDefs) { const k = chip(cx, 151, ...d, bodyFont); chips.push(k.svg); cx += k.w + 11; }
  }

  // Title + summary. NOTE: the summary is normal weight (400). Older builds that
  // had only Noto Sans CJK *Bold* installed (not Regular) rendered CJK summaries as
  // tofu boxes while the bold title/chips were fine; CI now installs both weights.
  // The explicit font-weight below also bumps the template hash (tv) to force a
  // one-time regenerate of those stale cached CJK cards.
  const tLines = wrapText(a.title || '', { maxLatin: 34, maxCjk: 18, maxLines: 3 });
  const tLh = 58, tStart = 266;
  const tSpans = tLines.map((l, i) => `<tspan x="${EDGE}" dy="${i === 0 ? 0 : tLh}">${esc(l)}</tspan>`).join('');
  const sStart = tStart + (tLines.length - 1) * tLh + 54;
  const sLines = wrapText(a.summary || '', { maxLatin: 70, maxCjk: 34, maxLines: 3 });
  const sSpans = sLines.map((l, i) => `<tspan x="${EDGE}" dy="${i === 0 ? 0 : 34}">${esc(l)}</tspan>`).join('');
  const RX = RTL ? 141 : 1058;         // lockup centre: plate near-edge sits 76px from the card edge = the text EDGE inset (symmetric)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>${RTL ? AR_FONTS : ""}<radialGradient id="glow" cx="12%" cy="0%" r="70%">
    <stop offset="0%" stop-color="#FFC000" stop-opacity="0.10"/><stop offset="100%" stop-color="#FFC000" stop-opacity="0"/>
  </radialGradient></defs>
  <rect width="1200" height="630" fill="#07070A"/>
  <rect width="1200" height="630" fill="url(#glow)"/>
  <rect x="0" y="0" width="1200" height="8" fill="#FFC000"/>
  ${bloom(RTL ? 185 : 1015, 430, 360, 0.06)}
  <text x="${EDGE}" y="108" text-anchor="${ANCHOR}" font-family="${bodyFont}" font-size="24" font-weight="600" fill="#FFC000">${esc(crumb)}</text>
  ${chips.join('\n  ')}
  <text x="${EDGE}" y="${tStart}" text-anchor="${ANCHOR}" font-family="${titleFont}" font-size="${cjkTitle ? 52 : 50}" font-weight="800" fill="#F4F4F8">${tSpans}</text>
  <text x="${EDGE}" y="${sStart}" text-anchor="${ANCHOR}" font-family="${bodyFont}" font-size="25" font-weight="400" fill="#9A9AB8">${sSpans}</text>
  ${brandLockup(RX, 14, '#F4F4F8', 24)}
</svg>`;
}

// Photo-backed OG overlay: the article's hero photo sits underneath (composited
// by sharp in the loop); this SVG lays a dark scrim + gold bar + localized
// breadcrumb + title + wordmark lockup over it. Used when the article has a
// hero; otherwise articleSvg()'s branded card is the fallback. 吃喝玩乐 and other
// place/food pages thus preview as a real photo on social, not a text card.
function photoOverlaySvg(a) {
  const lang = a.lang;
  const RTL = lang === 'ar';
  const EDGE = RTL ? 1130 : 70;
  const ANCHOR = RTL ? 'end' : 'start';
  const pillarId = CAT_PILLAR[a.category];
  const crumb = [
    pillarId && loc(NAMES[pillarId], lang),
    loc(NAMES[a.category], lang) || titleCase(a.category),
  ].filter(Boolean).join('  ·  ');
  const SCRIPT_FONT = { zh: "'Noto Sans CJK SC', 'Noto Sans CJK TC', 'Noto Sans CJK JP', 'Noto Sans CJK KR'", ja: "'Noto Sans CJK JP', 'Noto Sans CJK SC', 'Noto Sans CJK TC', 'Noto Sans CJK KR'", ko: "'Noto Sans CJK KR', 'Noto Sans CJK JP', 'Noto Sans CJK SC', 'Noto Sans CJK TC'", ta: "'Noto Sans Tamil'", th: "'Noto Sans Thai'", ar: "'Noto Naskh Arabic'", hi: "'Noto Sans Devanagari'" };
  const tfont = (SCRIPT_FONT[lang] ? SCRIPT_FONT[lang] + ', ' : '') + TITLE_FONT;
  const bfont = (SCRIPT_FONT[lang] ? SCRIPT_FONT[lang] + ', ' : '') + BODY_FONT;
  const tLines = wrapText(a.title || '', { maxLatin: 30, maxCjk: 15, maxLines: 2 });
  const tSize = 54, tLh = 62;
  const baseY = 560 - (tLines.length - 1) * tLh;
  const tSpans = tLines.map((l, i) => `<text x="${EDGE}" y="${baseY + i * tLh}" text-anchor="${ANCHOR}" font-family="${tfont}" font-size="${tSize}" font-weight="800" fill="#FFFFFF">${esc(l)}</text>`).join('\n  ');
  const crumbY = baseY - tLines.length * tLh + 2;
  const RX = RTL ? 135 : 1064;         // lockup centre: plate near-edge sits 70px from the card edge = the text EDGE inset (symmetric)
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>${RTL ? AR_FONTS : ''}
    <linearGradient id="scrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#05050A" stop-opacity="0"/><stop offset="48%" stop-color="#05050A" stop-opacity="0.18"/><stop offset="100%" stop-color="#05050A" stop-opacity="0.92"/></linearGradient>
    <linearGradient id="topscrim" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#05050A" stop-opacity="0.5"/><stop offset="100%" stop-color="#05050A" stop-opacity="0"/></linearGradient>
  </defs>
  <rect width="1200" height="210" fill="url(#topscrim)"/>
  <rect width="1200" height="630" fill="url(#scrim)"/>
  <rect x="0" y="0" width="1200" height="8" fill="#FFC000"/>
  ${brandLockup(RX, 14, '#FFFFFF', 26)}
  <text x="${EDGE}" y="${crumbY}" text-anchor="${ANCHOR}" font-family="${bfont}" font-size="25" font-weight="600" fill="#FFC000">${esc(crumb)}</text>
  ${tSpans}
</svg>`;
}

// The default card (home + other non-article pages), CENTERED and LOCALIZED so a
// /zh page's preview reads in 中文, /ms in Malay, /en in English — matching the
// centered profile/cover lockup instead of the old left-aligned English-only card.
function defaultCard(lang) {
  const W = 1200, H = 630, CX = W / 2;
  const BADGE = 200, GAP = 34, WORD_W = 500; // "NegaraKu.md" ≈ 500px at 74/800
  const groupLeft = CX - (BADGE + GAP + WORD_W) / 2;
  const badgeCx = groupLeft + BADGE / 2;
  const wordX = groupLeft + BADGE + GAP;
  const heroCy = 238;
  const tagline = L(lang,
    'Pangkalan pengetahuan Malaysia — sumber terbuka, mesra-AI',
    'An open-source, AI-friendly knowledge base about Malaysia',
    '开源、AI 友好的马来西亚知识库');
  const gold = '<tspan fill="#FFC000" font-weight="700">1company.com</tspan>';
  const sponsored = L(lang, `Ditaja oleh ${gold}`, `Sponsored by ${gold}`, `由 ${gold} 赞助`);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
  <defs>${lang === "ar" ? AR_FONTS : ""}<radialGradient id="glow" cx="50%" cy="40%" r="65%">
    <stop offset="0%" stop-color="#FFC000" stop-opacity="0.10"/><stop offset="100%" stop-color="#FFC000" stop-opacity="0"/>
  </radialGradient></defs>
  <rect width="${W}" height="${H}" fill="#07070A"/>
  <rect width="${W}" height="${H}" fill="url(#glow)"/>
  <rect x="0" y="0" width="${W}" height="8" fill="#FFC000"/>
  ${bloom(70, 350, 440, 0.05)}
  ${bloom(1130, 350, 440, 0.05)}
  ${badge(badgeCx, heroCy, BADGE)}
  <text x="${wordX}" y="${heroCy + 26}" font-family="${TITLE_FONT}" font-size="74" font-weight="800" fill="#F4F4F8">NegaraKu<tspan fill="#FFC000">.md</tspan></text>
  <text x="${CX}" y="430" text-anchor="middle" font-family="${BODY_FONT}" font-size="32" fill="#C6C6D4">${tagline}</text>
  <text x="${CX}" y="504" text-anchor="middle" font-family="${BODY_FONT}" font-size="28" fill="#9A9AB8">${sponsored}</text>
</svg>`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  await writeFile(path.join(OUT_DIR, 'default.svg'), defaultCard('ms'));

  let sharp;
  try {
    ({ default: sharp } = await import('sharp'));
  } catch {
    console.warn('[og] sharp not installed — wrote default.svg only. `npm i -D sharp` to enable PNG.');
    return;
  }
  // A FULL regenerate renders ~14k SVGs through librvsg/libvips in one process.
  // libvips' native memory (OUTSIDE the V8 heap) accumulates across renders and,
  // at that volume with high concurrency, can SIGSEGV the process mid-run — which
  // is why a `tv` bump (force-regen) could crash where incremental builds never
  // do. Disabling the libvips operation cache and pinning its threads keeps the
  // native footprint flat; paired with the per-batch cache persistence below and
  // the retry loop in build-og-safe.mjs, a full regen completes (resuming across
  // retries) instead of dying with a whole corpus of stale cards.
  sharp.cache(false);
  sharp.concurrency(1);
  // Palette (indexed) PNG at high quality: OG cards are a flat brand palette +
  // gold text + faint watermark, so quantisation cuts ~65% of bytes with no
  // visible loss — and stays PNG (safe as an og:image for every platform).
  const toPng = (svg, file) => sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, quality: 90, effort: 10 }).toFile(file);
  // Small WebP thumbnail of each card for IN-PAGE use (ArticleCard). The full
  // 1200×630 PNG stays the og:image for social; cards only need ~640px, and WebP
  // cuts ~75% of the bytes (~42 KB PNG → ~10 KB) — a big saving on every listing
  // page (home/explore/latest/most-read/sections/search) for the mobile audience.
  const toThumb = (svg, file) => sharp(Buffer.from(svg)).resize(640, 336).webp({ quality: 72, effort: 6 }).toFile(file);
  // --- Font-presence guard (self-healing, non-blocking) ------------------------
  // The box-glyph bug (CJK/Tamil/Thai/Arabic/Devanagari titles rendering as □□□)
  // happens when a build runs without the required Noto script fonts resolving:
  // libvips then types that run's non-Latin cards as fallback boxes, and the stale
  // boxed cards stick on R2 (their content hash never changes, so they are never
  // re-rendered). sharp/libvips render deterministically, so re-rendering the same
  // card in-build can't recover it. Probe each script (its own font vs a Latin-only
  // fallback): if they render to ~the same byte size, the "glyphs" are boxes and the
  // font is missing. We then return the set of missing scripts and SKIP those
  // languages' cards for this run (leaving any prior card untouched — never shipping
  // a fresh corpus of boxes), rather than throwing: OG social-card fonts must never
  // block the site deploy (deploy.yml says the same). The deploy logs a ::warning::
  // so the font gap is visible and gets fixed; a build-og edit bumps the template
  // hash below, so the next run WITH fonts present re-renders (and repairs) them.
  const probeMissingFonts = async () => {
    const PROBE = { zh: '测试文字', ja: 'テスト文字', ko: '테스트문자', ta: 'சோதனை', th: 'ทดสอบ', ar: 'اختبار', hi: 'परीक्षण' };
    // Family names as fontconfig knows them (no quotes — passed straight to fc-match).
    const FAMILY = { zh: 'Noto Sans CJK SC', ja: 'Noto Sans CJK JP', ko: 'Noto Sans CJK KR', ta: 'Noto Sans Tamil', th: 'Noto Sans Thai', ar: 'Noto Naskh Arabic', hi: 'Noto Sans Devanagari' };
    const missing = new Set();

    // PRIMARY probe: fc-match. Ask fontconfig which family a request for the named
    // family actually resolves to. If the font is installed it resolves to ITSELF;
    // if not, fontconfig substitutes a different family (e.g. DejaVu Sans). This is
    // deterministic and — unlike a byte-size render diff — immune to the trap that
    // sank the old heuristic: once fonts-noto-cjk is installed, even generic
    // `sans-serif` falls back to Noto Sans CJK, so a "script-font vs sans-serif"
    // size comparison reads EQUAL and falsely flags CJK as missing (it isn't).
    let fcOk = false;
    try {
      const { execFileSync } = await import('node:child_process');
      for (const [lang, family] of Object.entries(FAMILY)) {
        const got = execFileSync('fc-match', ['--format=%{family}', family], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
        if (!got.toLowerCase().includes(family.toLowerCase())) missing.add(lang);
      }
      fcOk = true;
    } catch {
      missing.clear(); // fc-match unavailable (e.g. Windows dev) — fall through to the render heuristic
    }

    // FALLBACK probe (no fontconfig CLI): render the script with its font vs a
    // Latin-only baseline and compare byte size. Less reliable on systems whose
    // generic sans-serif already covers the script, but fine for dev where cards
    // aren't deployed anyway.
    if (!fcOk) {
      const FONT = Object.fromEntries(Object.entries(FAMILY).map(([k, v]) => [k, `'${v}'`]));
      const render = (text, family) => sharp(Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="480" height="140"><rect width="100%" height="100%" fill="#000"/><text x="12" y="96" font-family="${family}" font-size="72" fill="#fff">${text}</text></svg>`)).png().toBuffer();
      for (const [lang, text] of Object.entries(PROBE)) {
        try {
          const [withFont, latin] = await Promise.all([render(text, FONT[lang] + ', sans-serif'), render(text, 'sans-serif')]);
          if (withFont.length <= latin.length * 1.05) missing.add(lang); // script font ≈ Latin boxes → not resolving
        } catch { missing.add(lang); }
      }
    }
    if (missing.size) {
      const inCI = process.env.CI === 'true' || process.env.GITHUB_ACTIONS === 'true';
      const msg = `[og] script fonts not resolving: ${[...missing].join(', ')} — these languages' cards are LEFT UNCHANGED this run (not re-rendered as box glyphs). Install Noto fonts (deploy.yml: fonts-noto-cjk/-core + fc-cache) to render them.`;
      console.warn(inCI ? `::warning::${msg}` : `${msg} (dev: local cards are not deployed)`);
    }
    return missing;
  };
  // Probe BEFORE any card render so the default + per-article loops can skip the
  // scripts whose font is missing (see the render loop below).
  const missingFonts = await probeMissingFonts();

  // Localized default cards: /og/default.png (ms) + /og/{en,zh}/default.png.
  // The zh default carries Chinese text, so skip it when the CJK font is missing
  // (keep whatever default is already there) — ms/en are Latin and always safe.
  await mkdir(path.join(OUT_DIR, 'en'), { recursive: true });
  await mkdir(path.join(OUT_DIR, 'zh'), { recursive: true });
  await toPng(defaultCard('ms'), path.join(OUT_DIR, 'default.png'));
  await toPng(defaultCard('en'), path.join(OUT_DIR, 'en', 'default.png'));
  if (!missingFonts.has('zh')) await toPng(defaultCard('zh'), path.join(OUT_DIR, 'zh', 'default.png'));

  let manifest = [];
  try {
    const raw = JSON.parse(await readFile(MANIFEST, 'utf8'));
    manifest = Array.isArray(raw) ? raw : raw.articles ?? [];
  } catch {
    console.warn('[og] manifest not found — wrote default.png only. Run `npm run sync` first.');
    return;
  }
  let items = manifest.filter((a) => a.lang && a.category && a.slug && a.title);
  // OG_ONLY=cat/slug[,cat/slug…] limits the render to those articles (all langs,
  // or restrict with OG_ONLY_LANGS=en,ms). Used to build + ship a SAMPLE card to
  // R2 for confirmation before regenerating the whole corpus. Empty = all.
  const onlySet = new Set((process.env.OG_ONLY || '').split(',').map((s) => s.trim()).filter(Boolean));
  const onlyLangs = new Set((process.env.OG_ONLY_LANGS || '').split(',').map((s) => s.trim()).filter(Boolean));
  if (onlySet.size) items = items.filter((a) => onlySet.has(`${a.category}/${a.slug}`) && (!onlyLangs.size || onlyLangs.has(a.lang)));

  // Template version: a change to this renderer or the logo regenerates every card.
  let tv = '0';
  try {
    const h = createHash('sha256');
    h.update(await readFile(fileURLToPath(import.meta.url)));
    h.update(await readFile(path.join(path.dirname(fileURLToPath(import.meta.url)), 'logo-flower.mjs')));
    // Breadcrumb subcategory labels are read from subcategories.ts (_subSrc), so a
    // label edit there must also regenerate cards — include it in the template hash.
    h.update(await readFile(path.join(ROOT, 'src', 'lib', 'subcategories.ts')));
    tv = h.digest('hex').slice(0, 12);
  } catch { /* fall back to always-regenerate */ }

  // Load the previous incremental cache — but only trust it if the template is
  // unchanged; otherwise force a full rebuild.
  let prev = {};
  try {
    const c = JSON.parse(await readFile(CACHE_FILE, 'utf8'));
    if (c && c.version === tv && c.images) prev = c.images;
  } catch { /* no cache — first run or template changed */ }

  const next = {};
  const wanted = new Set();
  const failed = [];
  let made = 0, cached = 0, skippedFont = 0;
  const CONC = 10;
  let batchNo = 0;
  for (let i = 0; i < items.length; i += CONC) {
    await Promise.all(
      items.slice(i, i + CONC).map(async (a) => {
        const key = `${a.lang}/${a.category}/${a.slug}`;
        wanted.add(key); // added before any skip so a prior good card is never pruned
        // Font for this card's script is missing — leave any existing card as-is and
        // don't record it in `next`, so the next run (with fonts present) re-renders
        // it. Never render it now: that would stamp a box glyph over a good card.
        if (missingFonts.has(a.lang)) { skippedFont++; return; }
        const overdue = a.reviewDue ? new Date(a.reviewDue) < NOW : false;
        const hash = ogHash(a, overdue, tv);
        const file = path.join(OUT_DIR, a.lang, a.category, `${a.slug}.png`);
        const thumb = path.join(OUT_DIR, a.lang, a.category, `${a.slug}.thumb.webp`);
        const pngOk = prev[key] === hash && existsSync(file);
        const thumbOk = existsSync(thumb);
        if (pngOk && thumbOk) { next[key] = hash; cached++; return; } // both up to date
        // Per-card fault tolerance: a single malformed SVG (libvips
        // "svgload_buffer: SVG rendering failed") must NOT abort the whole batch
        // and leave the rest of the corpus stale — skip that one card and keep
        // going. We only record it as done (next[key]) once it actually renders,
        // so a later run can retry it.
        try {
          await mkdir(path.dirname(file), { recursive: true });
          const heroFile = a.hero ? path.join(ROOT, 'public', String(a.hero).replace(/^\/+/, '')) : null;
          if (heroFile && existsSync(heroFile)) {
            // Photo-backed card: hero photo (cover) under the brand overlay. The
            // 640px thumb is derived from the same composited buffer.
            const overlay = Buffer.from(photoOverlaySvg(a));
            const png = await sharp(heroFile)
              .resize(1200, 630, { fit: 'cover', position: 'attention' })
              .composite([{ input: overlay, top: 0, left: 0 }])
              .png({ compressionLevel: 9 }).toBuffer();
            if (!pngOk) await writeFile(file, png);
            if (!thumbOk || !pngOk) await sharp(png).resize(640, 336).webp({ quality: 72, effort: 6 }).toFile(thumb);
          } else {
            const svg = articleSvg(a);
            if (!pngOk) await toPng(svg, file);          // social og:image
            if (!thumbOk || !pngOk) await toThumb(svg, thumb); // in-page card thumbnail
          }
          next[key] = hash;
          made++;
        } catch (e) {
          failed.push(key);
          console.warn(`[og] skip card ${key}: ${e.message}`);
        }
      }),
    );
    // Resume checkpoint: persist the cache every ~20 batches so a mid-run SIGSEGV
    // doesn't throw away the work. build-og-safe.mjs reruns us; the hash check
    // then skips everything already rendered and we continue where we left off.
    if (!onlySet.size && ++batchNo % 20 === 0) {
      try { await writeFile(CACHE_FILE, JSON.stringify({ version: tv, images: next })); } catch { /* best-effort */ }
    }
  }

  // Prune cards for articles that no longer exist (keep the default cards).
  // SKIP pruning entirely in OG_ONLY/sample mode — `wanted` only holds the sample
  // article(s), so pruning would delete every other card. Also skip persisting the
  // cache in sample mode, so a sample build never marks the corpus as up to date.
  let pruned = 0;
  if (!onlySet.size) {
    const keep = new Set(['default', 'en/default', 'zh/default']);
    for (const p of await collectCards(OUT_DIR)) {
      const rel = path.relative(OUT_DIR, p).split(path.sep).join('/').replace(/\.thumb\.webp$/, '').replace(/\.png$/, '');
      if (keep.has(rel) || wanted.has(rel)) continue;
      try { await unlink(p); pruned++; } catch { /* ignore */ }
    }
    await writeFile(CACHE_FILE, JSON.stringify({ version: tv, images: next }));
  }
  console.log(`[og] default cards + ${made} regenerated, ${cached} cached, ${pruned} pruned, ${failed.length} error-skipped, ${skippedFont} font-skipped`);
  if (skippedFont) console.warn(`[og] ${skippedFont} card(s) left unchanged — missing script font(s): ${[...missingFonts].join(', ')}. Fix the font install to render them next run.`);
  if (failed.length) console.warn(`[og] skipped cards (${failed.length}): ${failed.slice(0, 30).join(', ')}${failed.length > 30 ? ' …' : ''}`);
}

main().catch((err) => {
  // A genuine main() failure (not a per-card skip, which is caught above) exits
  // non-zero so build-og-safe.mjs retries it (resuming from the checkpoint).
  console.error('[og] build-og.mjs error:', err.message);
  process.exit(1);
});
