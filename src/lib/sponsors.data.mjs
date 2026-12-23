// sponsors.data.mjs — the single source of truth for sponsor DATA + resolution.
//
// Plain ESM (no types) so BOTH the Astro site (src/lib/sponsors.ts re-exports
// these with types) AND the Node-run Facebook poster
// (scripts/post-backlog-to-facebook.mjs) import the SAME tables and logic. This
// is deliberate: the 13-language sponsor blurbs are the real drift risk, so they
// live once, here. sponsors.ts keeps only the TypeScript surface.
//
// Integrity: sensitive (3R+1) content is NEVER sponsored — civic content must not
// carry a commercial ask (enforced in resolveSponsor). On-site the block is
// visually distinct and links carry rel="sponsored"; in a Facebook comment the
// SPONSOR_LABEL disclosure travels with it.

// Mirror of src/lib/site.ts BRAND_* (kept in sync; these are the company domains).
const BRAND_1COMPANY = 'https://1company.com';
const BRAND_1FINANCING = 'https://1financing.com';

export const SPONSORS = {
  '1company': {
    id: '1company',
    name: '1company.com',
    url: BRAND_1COMPANY,
    heading: {
      ms: 'Perlukan khidmat nasihat profesional?',
      en: 'Need professional advisory?',
      zh: '需要专业咨询服务？',
      ta: 'தொழில்முறை ஆலோசனை தேவையா?',
      ja: '専門的なアドバイザリーが必要ですか？',
      ko: '전문 자문이 필요하신가요?',
      th: 'ต้องการบริการที่ปรึกษามืออาชีพหรือไม่?',
      vi: 'Cần tư vấn chuyên nghiệp?',
      id: 'Butuh layanan advisori profesional?',
      ar: 'هل تحتاج إلى استشارة مهنية؟',
      hi: 'पेशेवर सलाहकार सेवा चाहिए?',
      es: '¿Necesita asesoría profesional?',
      fr: 'Besoin de conseil professionnel ?',
    },
    blurb: {
      ms: ' menyediakan perkhidmatan penubuhan syarikat, setiausaha syarikat, perakaunan, audit, cukai dan nasihat perniagaan di Malaysia.',
      en: ' provides incorporation, company secretarial, accounting, audit, tax and business advisory services in Malaysia.',
      zh: ' 提供马来西亚公司注册、公司秘书、会计、审计、税务与商业咨询服务。',
      ta: ' மலேசியாவில் நிறுவனப் பதிவு, நிறுவனச் செயலாளர், கணக்கியல், தணிக்கை, வரி மற்றும் வணிக ஆலோசனை சேவைகளை வழங்குகிறது.',
      ja: ' はマレーシアにおける会社設立、カンパニーセクレタリー、会計、監査、税務、ビジネスアドバイザリーのサービスを提供しています。',
      ko: '은 말레이시아에서 회사 설립, 회사 비서, 회계, 감사, 세무, 비즈니스 자문 서비스를 제공합니다.',
      th: ' ให้บริการจดทะเบียนบริษัท เลขานุการบริษัท บัญชี ตรวจสอบบัญชี ภาษี และที่ปรึกษาธุรกิจในมาเลเซีย.',
      vi: ' cung cấp dịch vụ thành lập công ty, thư ký công ty, kế toán, kiểm toán, thuế và tư vấn kinh doanh tại Malaysia.',
      id: ' menyediakan layanan pendirian perusahaan, sekretaris perusahaan, akuntansi, audit, pajak, dan konsultasi bisnis di Malaysia.',
      ar: ' يقدّم خدمات تأسيس الشركات وأمانة سر الشركات والمحاسبة والتدقيق والضرائب والاستشارات التجارية في ماليزيا.',
      hi: ' मलेशिया में कंपनी निगमन, कंपनी सचिवीय, लेखांकन, लेखापरीक्षा, कर और व्यावसायिक सलाह सेवाएँ प्रदान करता है।',
      es: ' ofrece servicios de constitución de empresas, secretaría de empresa, contabilidad, auditoría, fiscalidad y asesoría empresarial en Malasia.',
      fr: " propose des services de création de société, de secrétariat juridique, de comptabilité, d'audit, de fiscalité et de conseil aux entreprises en Malaisie.",
    },
    cta: { ms: 'Ketahui lebih lanjut', en: 'Learn more', zh: '了解更多', ta: 'மேலும் அறிக', ja: '詳しく見る', ko: '자세히 보기', th: 'เรียนรู้เพิ่มเติม', vi: 'Tìm hiểu thêm', id: 'Pelajari lebih lanjut', ar: 'اعرف المزيد', hi: 'और जानें', es: 'Más información', fr: 'En savoir plus' },
  },
  '1financing': {
    id: '1financing',
    name: '1financing.com',
    url: BRAND_1FINANCING,
    heading: {
      ms: 'Perlukan pembiayaan?',
      en: 'Need financing?',
      zh: '需要融资？',
      ta: 'நிதி தேவையா?',
      ja: '資金調達が必要ですか？',
      ko: '자금이 필요하신가요?',
      th: 'ต้องการเงินทุนหรือไม่?',
      vi: 'Cần tài trợ vốn?',
      id: 'Butuh pembiayaan?',
      ar: 'هل تحتاج إلى تمويل؟',
      hi: 'वित्तपोषण चाहिए?',
      es: '¿Necesita financiación?',
      fr: 'Besoin de financement ?',
    },
    blurb: {
      ms: ' menghubungkan perniagaan dan individu Malaysia dengan pinjaman, pembiayaan dagangan, pembiayaan hartanah dan dana ekuiti.',
      en: ' connects Malaysian businesses and individuals to loans, trade finance, property financing and equity funding.',
      zh: ' 为马来西亚的企业和个人对接贷款、贸易融资、房地产融资与股权资金。',
      ta: ' மலேசிய வணிகங்கள் மற்றும் தனிநபர்களை கடன், வர்த்தக நிதி, சொத்து நிதி மற்றும் பங்கு நிதியுடன் இணைக்கிறது.',
      ja: ' はマレーシアの企業や個人を融資・貿易金融・不動産金融・エクイティ資金につなげます。',
      ko: '은 말레이시아의 기업과 개인을 대출, 무역 금융, 부동산 금융, 지분 자금과 연결합니다.',
      th: ' เชื่อมโยงธุรกิจและบุคคลในมาเลเซียกับสินเชื่อ การเงินการค้า การเงินอสังหาริมทรัพย์ และเงินทุนแบบตราสารทุน.',
      vi: ' kết nối doanh nghiệp và cá nhân Malaysia với các khoản vay, tài trợ thương mại, tài trợ bất động sản và vốn cổ phần.',
      id: ' menghubungkan bisnis dan individu Malaysia dengan pinjaman, pembiayaan perdagangan, pembiayaan properti, dan pendanaan ekuitas.',
      ar: ' يربط الشركات والأفراد في ماليزيا بالقروض وتمويل التجارة وتمويل العقارات وتمويل الأسهم.',
      hi: ' मलेशियाई व्यवसायों और व्यक्तियों को ऋण, व्यापार वित्त, संपत्ति वित्त और इक्विटी फंडिंग से जोड़ता है।',
      es: ' conecta a empresas y particulares de Malasia con préstamos, financiación comercial, financiación inmobiliaria y capital.',
      fr: ' met en relation les entreprises et les particuliers malaisiens avec des prêts, du financement commercial, du financement immobilier et des fonds propres.',
    },
    cta: { ms: 'Ketahui lebih lanjut', en: 'Learn more', zh: '了解更多', ta: 'மேலும் அறிக', ja: '詳しく見る', ko: '자세히 보기', th: 'เรียนรู้เพิ่มเติม', vi: 'Tìm hiểu thêm', id: 'Pelajari lebih lanjut', ar: 'اعرف المزيد', hi: 'और जानें', es: 'Más información', fr: 'En savoir plus' },
  },
};

// Disclosure label prefixed to the sponsor Facebook comment (the on-site CTA
// uses rel="sponsored" + a visually distinct block; a comment can't, so the
// word discloses it). Short, natural per language.
export const SPONSOR_LABEL = {
  ms: 'Ditaja', en: 'Sponsored', zh: '赞助', ta: 'ஸ்பான்சர்', ja: 'スポンサー',
  ko: '스폰서', th: 'สนับสนุนโดย', vi: 'Được tài trợ', id: 'Disponsori',
  ar: 'برعاية', hi: 'प्रायोजित', es: 'Patrocinado', fr: 'Sponsorisé',
};

/** Default sponsor per pillar. */
export const PILLAR_SPONSOR = {
  'doing-business': '1company',
};

// Routing is slug-curated for the "mixed" categories (law, property,
// money-daily-life hold both relevant and irrelevant topics) and category-wide
// only for the categories that are wholly business-relevant. This keeps the
// funnel accurate — no CTA on water-supply, public-holidays, criminal law, etc.
export const COMPANY_CATEGORIES = new Set(['company-secretary', 'accounting', 'audit', 'taxation', 'business', 'finance']);

// Corporate/commercial-law + cross-category tax articles -> 1company (they live
// in `law` / `money-daily-life`, categories we don't route wholesale).
export const COMPANY_SLUGS = new Set([
  'companies-act-2016', 'contracts-act-1950', 'competition-act-2010', 'employment-act-1955',
  'industrial-relations-act-1967', 'pdpa-2010', 'data-protection-department-jpdp',
  'intellectual-property-law-malaysia', 'consumer-protection-act', 'consumer-credit-act-2025',
  'insolvency-and-bankruptcy-law', 'occupational-safety-and-health-act', 'income-tax-act-1967',
  'sales-and-service-tax', 'real-property-gains-tax', 'arbitration-and-dispute-resolution',
  'environmental-quality-act-1974', 'whistleblower-protection-act-2010', 'housing-developers-act-hda',
  'strata-titles-act', 'national-land-code', 'income-tax-individuals',
]);

// Genuinely financing-specific topics (across business/property/money) -> 1financing.
export const FINANCING_SLUGS = new Set([
  'sme-financing-malaysia', 'equity-crowdfunding-p2p-malaysia', 'foreign-currency-borrowing-malaysia',
  'home-loan-mortgage-financing', 'buying-a-home-process', 'foreigners-buying-property',
  'affordable-housing-schemes', 'property-auctions-foreclosure', 'akpk-debt-management',
  'credit-reports-ccris-ctos', 'malaysia-digital-banks', 'sending-money-home-remittance',
]);

/**
 * Resolve the sponsor for an article. Precedence: explicit `sponsor: "none"` opts
 * out; an explicit sponsor id wins; then a financing-specific slug -> 1financing;
 * then a company category or curated company slug / the pillar default ->
 * 1company. Sensitive (3R+1) content is NEVER sponsored.
 * @returns {object|undefined} a SPONSORS entry, or undefined.
 */
export function resolveSponsor(articleSponsor, pillar, sensitive, category, slug) {
  if (sensitive) return undefined;
  if (articleSponsor === 'none') return undefined;
  if (articleSponsor) return SPONSORS[articleSponsor];
  if (slug && FINANCING_SLUGS.has(slug)) return SPONSORS['1financing'];
  if ((category && COMPANY_CATEGORIES.has(category)) || (slug && COMPANY_SLUGS.has(slug))) return SPONSORS['1company'];
  const id = pillar ? PILLAR_SPONSOR[pillar] : undefined;
  return id ? SPONSORS[id] : undefined;
}

/**
 * UTM-tagged destination for a resolved sponsor (per-article attribution).
 * `channel` sets utm_source/utm_medium so on-site CTA clicks (default) and
 * Facebook sponsor-comment clicks are measured separately.
 */
export function sponsorUrl(sponsor, category, slug, channel = {}) {
  const { source = 'negaraku.md', medium = 'article-cta' } = channel;
  const q = new URLSearchParams({
    utm_source: source,
    utm_medium: medium,
    utm_campaign: sponsor.id,
    utm_content: `${category}/${slug}`,
  });
  const sep = sponsor.url.includes('?') ? '&' : '/?';
  return `${sponsor.url}${sep}${q.toString()}`;
}
