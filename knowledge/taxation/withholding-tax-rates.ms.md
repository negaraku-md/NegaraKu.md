---
topicId: MY-TAX-0025
title: "Kadar Cukai Pegangan di Malaysia Mengikut Jenis Bayaran"
seoTitle: "Withholding Tax Rates Malaysia — Section, Rate, Form"
slug: "withholding-tax-rates"
category: "taxation"
subcategory: ["withholding-tax"]
summary: "Semua kadar cukai pegangan Malaysia dalam satu jadual — jenis bayaran, seksyen ITA, kadar, borang dan tarikh akhir penghantaran."

tier: "4"
mode: "practical"
contentType: "data"
sensitivity: "none"

answer: "Kadar cukai pegangan Malaysia ditetapkan oleh Jadual 1 Akta Cukai Pendapatan 1967, bukan oleh seksyen pengenaan cukai. Faedah kepada bukan pemastautin ialah 15 peratus, royalti 10 peratus, kelas pendapatan khas di bawah s.4A 10 peratus, pendapatan perenggan 4(f) 10 peratus, penghibur awam bukan pemastautin 15 peratus, dan kontraktor bukan pemastautin 10 peratus ditambah 3 peratus. Hampir kesemuanya mesti dihantar dalam tempoh satu bulan selepas membayar atau mengkredit penerima bayaran."
keyTakeaways:
  - "Kadar terdapat dalam Jadual 1, kewajipan terdapat dalam seksyen pengenaan cukai — petik kedua-duanya"
  - "Satu bulan selepas membayar atau mengkredit ialah peraturan penghantaran standard, dan pengkreditan boleh berlaku sebelum pembayaran"
  - "Seksyen 107D ialah pengecualian — bayaran perlu dijelaskan menjelang akhir bulan kalendar berikutnya, bukan sebulan kemudian"
  - "Seksyen 107A membawa dua kadar bagi bayaran yang sama: 10 peratus untuk kontraktor, 3 peratus untuk pekerjanya"
  - "Kadar perjanjian percukaian dua kali hanya tersedia jika anda memiliki sijil pemastautin daripada pihak berkuasa cukai penerima bayaran"
  - "Kegagalan memotong cukai mencetuskan kenaikan 10 peratus dan penolakan perbelanjaan yang berkaitan"
appliesTo: "Mana-mana perniagaan Malaysia, badan kerajaan atau orang pemastautin yang membayar bukan pemastautin, dan mana-mana syarikat yang membayar ejen, peniaga atau pengedar pemastautin."

faq:
  - q: "Apakah kadar cukai pegangan standard di Malaysia?"
    a: "Tiada satu kadar standard tunggal. Kadar bergantung pada kelas pendapatan di bawah Jadual 1 Akta Cukai Pendapatan 1967 — 15 peratus untuk faedah, 10 peratus untuk royalti, 10 peratus untuk kelas pendapatan khas di bawah s.4A, dan 10 peratus ditambah 3 peratus untuk bayaran kontrak bukan pemastautin. Kadar perjanjian percukaian dua kali boleh mengurangkan beberapa daripadanya."
  - q: "Bilakah cukai pegangan mesti dibayar kepada LHDN?"
    a: "Dalam tempoh satu bulan selepas membayar atau mengkredit penerima bayaran, bagi ss.107A, 109, 109A, 109B dan 109F. Seksyen 107D berbeza — ia perlu dijelaskan tidak lewat daripada akhir bulan kalendar berikutan bulan pembayaran. Jika tarikh akhir jatuh pada hujung minggu atau cuti umum, hari bekerja berikutnya terpakai."
  - q: "Adakah cukai pegangan merupakan cukai muktamad?"
    a: "Bagi kebanyakan pendapatan bukan pemastautin, ya. LHDN menganggap cukai pegangan ke atas faedah, royalti, kelas pendapatan khas, pengagihan REIT dan pendapatan perenggan 4(f) sebagai cukai muktamad, jadi bukan pemastautin itu tidak mempunyai kewajipan pemfailan Malaysia selanjutnya ke atas pendapatan tersebut. Seksyen 107A bukan cukai muktamad — ia merupakan bayaran pendahuluan terhadap taksiran akhir kontraktor."
  - q: "Adakah saya masih perlu memotong cukai jika kontrak menyatakan yuran itu bersih daripada cukai?"
    a: "Ya. Kewajipan itu terletak pada pembayar tanpa mengira apa yang dinyatakan dalam kontrak. Apabila pembayar menanggung cukai itu secara kontraktual, LHDN mengesahkan dalam Ruling Awam 10/2019 bahawa berkuat kuasa 5 Disember 2018, cukai s.109B dikira atas jumlah kasar yang dibayar, tanpa pengkasaran semula (regrossing) — tetapi cukai yang ditanggung oleh pembayar tidak boleh ditolak dalam akaunnya sendiri."

verificationNeeded:
  - "Form CP107D dan lampirannya CP107D(1) bagi potongan 2 peratus s.107D tidak dapat diperoleh daripada mana-mana laluan hasil.gov.my langsung — kadar, ambang dan peraturan pengiriman di bawah datang daripada Akta itu sendiri, bukan daripada borang tersebut"
  - "Kadar perjanjian bagi negara tertentu tidak dihasilkan semula di sini — semak setiap perjanjian di laman DTA LHDN, kerana kadar yang dikurangkan berbeza mengikut artikel dan mengikut negara"

obligations:
  - what: "Remit withholding tax deducted from a payment to a non-resident"
    trigger: "event"
    direction: "after"
    event: "payment"
    withinDays: 30
    due: "within one month after paying or crediting the non-resident payee"
    authority: "LHDN"
    statute: "Income Tax Act 1967, ss.107A(1), 109(1), 109B(1), 109F(1)"
    consequence: "The unpaid amount is increased by 10 per cent and the expense is disallowed under s.39(1)(f), (i) or (j)"

lang: "ms"
masterLanguage: "en"
translationStatus: "in-sync"
sourceContentHash: "091d81b974b404be"

status: "published"
aiAssisted: true
reviewer: null
reviewed: "2026-07-25"
reviewDue: 2027-07-22
publishedBy: "ashton-tan"
revision: 0
revisions:
  - revision: 0
    date: 2026-07-20
    change: "Approved and published."
    reviewer: null

updated: 2026-07-20
sources:
  - title: "Cukai Pegangan (Withholding Tax)"
    url: "https://www.hasil.gov.my/perundangan/cukai-pegangan/"
    publisher: "Lembaga Hasil Dalam Negeri Malaysia (LHDN)"
  - title: "Income Tax Act 1967 (Act 53), cetakan semula setakat 21 Mei 2024 — Jadual 1 dan seksyen 107A, 107D, 109, 109A, 109B, 109F (Income Tax Act 1967 (Act 53), reprint as at 21 May 2024 — Schedule 1 and ss.107A, 107D, 109, 109A, 109B, 109F)"
    url: "https://www.hasil.gov.my/wp-content/uploads/20240521-akta-cukai-pendapatan-1967-akta-53.pdf"
    publisher: "Lembaga Hasil Dalam Negeri Malaysia (LHDN)"
    date: "2024-05-21"
  - title: "Public Ruling No. 10/2019 — Cukai Pegangan ke atas Kelas Pendapatan Khas (Public Ruling No. 10/2019 — Withholding Tax on Special Classes of Income)"
    url: "https://www.hasil.gov.my/wp-content/uploads/PR_10_2019.pdf"
    publisher: "Lembaga Hasil Dalam Negeri Malaysia (LHDN)"
    date: "2019-12-10"
  - title: "Perjanjian Pengelakan Cukai Dua Kali (DTA/DTAA) (Double Taxation Avoidance Agreement (DTA/DTAA))"
    url: "https://www.hasil.gov.my/antarabangsa/perjanjian-pengelakan-pencukaian-dua-kali-pppdk/"
    publisher: "Lembaga Hasil Dalam Negeri Malaysia (LHDN)"

entity: "Malaysian withholding tax rates"
relations:
  - { rel: "related-to", to: "income-tax-in-malaysia" }
  - { rel: "administered-by", to: "lhdn" }
  - { rel: "governs", to: "income-tax-act-1967" }
  - { rel: "explained-in", to: "withholding-tax-special-classes" }
related: ["income-tax-in-malaysia", "withholding-tax-special-classes", "withholding-tax-digital-services", "withholding-tax-non-compliance", "cp37-forms", "e-wht-electronic-withholding-tax"]
keywords: ["kadar cukai pegangan Malaysia", "kadar seksyen 109B", "cukai pegangan seksyen 107A", "CP37D", "jadual cukai pegangan Malaysia", "cukai pegangan LHDN"]
framework: data-reference
---

Kadar yang anda perlukan hampir tidak pernah terdapat dalam seksyen yang anda
baca. Seksyen 109B mengarahkan anda memotong cukai “pada kadar yang terpakai
bagi bayaran tersebut” dan berhenti di situ — 10 peratus itu terdapat dalam
Bahagian V Jadual 1. Seksyen 109 berbuat demikian juga. Biasakan diri memetik
kedua-duanya, kerana hujah tentang kadar sebenarnya adalah hujah tentang
Jadual 1.

## Jadual penuh

| Jenis bayaran | Seksyen ITA | Kadar | Borang | Hantar menjelang |
| --- | --- | --- | --- | --- |
| Bayaran kontrak kepada kontraktor bukan pemastautin | s.107A, Sch 1 | 10% (kontraktor) + 3% (pekerjanya) | CP37A | 1 bulan selepas membayar atau mengkredit |
| Bayaran kepada ejen, peniaga atau pengedar pemastautin | s.107D, Sch 1 | 2% | CP107D | Akhir **bulan kalendar berikutnya** |
| Faedah kepada bukan pemastautin | s.109, Sch 1 Pt II item 1 | 15% | CP37 | 1 bulan selepas membayar atau mengkredit |
| Royalti kepada bukan pemastautin | s.109, Sch 1 Pt II item 2 | 10% | CP37 | 1 bulan selepas membayar atau mengkredit |
| Faedah atau royalti, nilai kecil | s.109, Sch 1 Pt II | 15% / 10% | CP37S | Separuh tahunan, 30 Jun atau 31 Disember |
| Penghibur awam bukan pemastautin | s.109A, Sch 1 Pt II item 3 | 15% | CP154 berserta pengiraan cukai LHDN | 1 bulan selepas membayar atau mengkredit |
| Kelas pendapatan khas di bawah s.4A | s.109B, Sch 1 Pt V | 10% | CP37D | 1 bulan selepas membayar atau mengkredit |
| Kelas pendapatan khas, nilai kecil | s.109B, Sch 1 Pt V | 10% | CP37DS | Separuh tahunan, 30 Jun atau 31 Disember |
| Faedah kepada individu pemastautin, dibayar oleh bank atau institusi yang diluluskan | s.109C, Sch 1 Pt VI | 5% | — | 1 bulan selepas membayar atau mengkredit |
| Pengagihan REIT atau amanah harta tanah — syarikat bukan pemastautin | s.109D, Sch 1 Pt X | 24% | CP37E | 1 bulan selepas membayar atau mengkredit |
| Pengagihan REIT atau amanah harta tanah — pelabur institusi asing | s.109D, Sch 1 Pt X | 10% | CP37E | 1 bulan selepas membayar atau mengkredit |
| Pengagihan REIT atau amanah harta tanah — lain-lain, bukan syarikat pemastautin | s.109D, Sch 1 Pt X | 10% | CP37E | 1 bulan selepas membayar atau mengkredit |
| Pengagihan dana pasaran wang runcit kepada pemegang unit bukan individu | s.109DA, Sch 1 Pt XIX | 24% | CP37E(NR) / CP37E(R) | 1 bulan selepas membayar atau mengkredit |
| Pengagihan dana keluarga atau dana keluarga takaful — syarikat bukan pemastautin | s.109E, Sch 1 Pt XI | 25% | CP37E(T) | 1 bulan selepas membayar atau mengkredit |
| Pengagihan dana keluarga atau dana keluarga takaful — lain-lain, bukan syarikat pemastautin | s.109E, Sch 1 Pt XI | 8% | CP37E(T) | 1 bulan selepas membayar atau mengkredit |
| Pendapatan perenggan 4(f) kepada bukan pemastautin | s.109F, Sch 1 Pt XIII | 10% | CP37F | 1 bulan selepas membayar atau mengkredit |
| Pengeluaran anuiti tertunda atau PRS sebelum umur 55 | s.109G, Sch 1 Pt XVI | 8% | CP37G | 1 bulan selepas membayar atau mengkredit |

## Tiga perkara yang disembunyikan oleh jadual ini

**“Membayar atau mengkredit” bukan “membayar”.** Ruling Awam 10/2019 perenggan
13.1 mentakrifkan pengkreditan sebagai lebih daripada sekadar entri jurnal atau
akruan — jumlah itu mesti tersedia kepada atau untuk manfaat penerima bayaran.
Namun entri kontra yang mengimbangi apa yang terhutang oleh bukan pemastautin
kepada anda tetap dikira, dan tempoh masa bermula pada tarikh kontra tersebut.
Sebuah syarikat yang tidak pernah menghantar wang tunai masih boleh terlewat
sebulan.

**Seksyen 107D mempunyai tempoh masa yang berbeza.** Seksyen 107D(1)
menghendaki bayaran dibuat “tidak lewat daripada akhir bulan kalendar
berikutnya”, bukan sebulan selepasnya. Ia juga hanya terpakai apabila ejen,
peniaga atau pengedar itu menerima lebih daripada RM100,000 daripada pembayar
dalam tahun asas sebelumnya (s.107D(2)), dan hanya apabila orang itu adalah
individu pemastautin (s.107D(6)).

**Kadar perjanjian percukaian dua kali (treaty) bersyarat, bukan automatik.**
LHDN menghendaki pengesahan bertulis daripada pihak berkuasa hasil negara
penerima bayaran yang mengesahkan status pemastautin, disimpan untuk semakan
pematuhan. Contoh 16 dalam Ruling Awam 10/2019 mengenakan kadar 5 peratus
kepada pembekal perkhidmatan Hong Kong hanya selepas status pemastautin
disahkan. Tanpa sijil tersebut, anda memotong cukai pada kadar domestik.

## Kesilapan biasa

- **Memetik kadar tanpa Jadual.** “Seksyen 109B ialah 10 peratus” hanyalah
  singkatan. 10 peratus itu terdapat dalam Bahagian V Jadual 1, dan Bahagian
  V itulah yang digantikan oleh perjanjian percukaian dua kali.
- **Menganggap borang nilai kecil sebagai kemudahan pilihan.** CP37S dan
  CP37DS mempunyai dua syarat kumulatif: cukai tidak boleh melebihi RM500
  bagi setiap transaksi bayaran, **dan** transaksi nilai kecil mesti berlaku
  lebih daripada sekali dalam tempoh enam bulan berkenaan. Satu bayaran RM400
  sahaja dalam tempoh separuh tahun tidak layak untuk penangguhan.
- **Menganggap s.107A sebagai cukai muktamad.** Ia bukan cukai muktamad.
  Perenggan (a) diambil kira terhadap taksiran kontraktor itu sendiri;
  perenggan (b), iaitu 3 peratus itu, dikembalikan kepada kontraktor di bawah
  s.107A(3)(b) mengikut budi bicara Ketua Pengarah.
- **Memotong cukai atas jumlah kasar sedangkan sebahagian bayaran di luar
  skop.** Bagi pendapatan s.4A(i) dan (ii), hanya bahagian yang boleh
  dikaitkan dengan perkhidmatan yang dilaksanakan di Malaysia yang boleh
  dikenakan cukai, diperuntukkan secara adil dan munasabah.

## Apa seterusnya

Kadar itu bahagian yang mudah. Dua persoalan yang menentukan kebanyakan kes
sebenar: sama ada bayaran itu “terbit dari Malaysia” langsung, dan sama ada ia
adalah royalti di bawah s.109 atau kelas pendapatan khas di bawah s.109B.
Baca [withholding-tax-special-classes](/taxation/withholding-tax-special-classes)
untuk persoalan pertama dan
[withholding-tax-digital-services](/taxation/withholding-tax-digital-services)
untuk persoalan kedua.
