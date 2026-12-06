# NegaraKu.md — Outstanding Tasks

Living tracker of open work toward the mission **"let the world know about Malaysia."**
Owner tags: **[you]** = user action (accounts, credentials, approvals — Claude can't
do these), **[me]** = Claude.

_Last updated: 2026-12-06._

The product is mature: **13 languages live** (~1,380 topics × 13 ≈ 17,750 article
files), full analytics stack, AI-friendly infra, Facebook auto-posting, a growing
吃喝玩乐 discovery layer and a tools hub. The frontier is now **distribution**
(off-site reach) + the **China/想留下 content play** + the **吃喝玩乐 entry-layer** —
not core features.

> **Governing strategy (read first):** two plan docs set the rules all content work
> follows and supersede scattered notes elsewhere:
> - **`growth-strategy-synthesis-2026-11.md`** — the moat = *neutral, current,
>   AI-citable, multilingual authority for **understanding** Malaysia*; every
>   initiative must deepen it. 吃喝玩乐 = an **entry-layer / scenario skin**, NOT a 4th
>   pillar. Monetization = **affiliate + 1company funnel, NOT AdSense**. zh is the
>   3rd-biggest language, and its demand is the serious **"想留下"** segment
>   (law/tax/safety/settling-in), not food/tourism.
> - **`china-promotion-and-monetization-2026-11.md`** — **流量 first, monetization
>   last.** Boundary: *no 攻略, no 推荐, no 排名* — run a trust business, not a traffic
>   business. 3 phases (fact-checker persona → 留学/长期居留 → AI-citation wedge).

---

## 🟢 Held locally right now (awaiting `push`)
- _Nothing held._ Everything is **pushed + live**.

## 🆕 Shipped & live since 2026-11-20 (this + recent sessions)
- **2026-12-04/06:** ✅ FB backlog poster **reverted to caption-link mode** (`d4c4f5c1c`) while
  Meta App Review is pending (comment-mode would post link-less "see comment 👇" dead-ends). ✅
  **吃喝玩乐 hub consolidation DONE** (`a26333b98`) — Borneo harvest rail now on the `/states` hub;
  all 12 scenes audited, correctly mapped. ✅ Tracker reconciled (drinks 23/23, 8-article sprint,
  hub-rail all verified-done; stale lines fixed).
- **REACH / off-page push (2026-12-02):** ✅ **1company.com reciprocal dofollow footer
  backlink DONE+LIVE** (site-wide, via Odoo Website Builder, verified on the public page) —
  the #1 owned-backlink gap, **closed**. ✅ **OER Commons listing SUBMITTED** (pending
  librarian review → high-DA .org edu backlink). Awesome-list tactic confirmed abandoned
  (self-closed Oct). Wikipedia confirmed a trap for a self-published KB (never self-link).
  Docs: `reach-strategy-plan.md` + `owned-backlinks.md` (live tracker). CI: `docs/**` added
  to deploy `paths-ignore` (docs changes no longer rebuild the site).
- **stayFacts 想留下 — now 41 decisions ×13**, incl. the sensitive tranche (race/
  constitution: pre-university-routes + 2 citizenship) shipped after ashton-tan in-chat
  review (7ccf579e0). Settling-in + student-pathway decision layers **saturated** (verified
  2026-12-02: int'l-students, student-pass, college-deposit, branch-campuses, degree+ACCA,
  MUET, int'l-schools all already carry cards).
- **OG brand-lockup redesign** (official-ratio hexagon + dark plate) FULLY LIVE (d7d4a8ef1).
- Food pillar + MICHELIN hub + full-category image/gallery program — all LIVE (verified live,
  nothing held).

---

## 🆕 Shipped & live since 2026-11-08
- **想留下 stayFacts layer** — "At a glance" decision cards on **27** high-intent
  "can I / how do I stay" articles ×13 langs (visa routes, PR, property, expat tax,
  Sdn Bhd, schooling, healthcare, marriage/citizenship [reviewer ashton-tan]) + the
  re-curated 想留下 journey band on `/living`.
- **玩 (Play) visitFacts** — `{bestFor,getThere,permit,watch,next}` cards on 18 tourism
  destination guides ×13 langs (234 files); `permit` states the durable rule, no figures.
- **Guided paths library → 29 guides** — cards on all 3 non-EDP pillar hubs → own
  `/guide/<id>` page; latest +5 (Healthcare, Staying-safe, Working-in-Malaysia,
  Company-compliance, Business-structure) render-verified live ×13 langs.
- **Facebook poster R2 fix** — OG image URL now honors `OG_BASE_URL` (R2); cleared the
  error-324 outage that had stopped every scheduled backlog run.
- **吃喝玩乐 (Eat·Drink·Play) entry-layer** — scenario band on `/explore` + compact
  "体验·Experience" rail on food/festival/tourism hubs (`scenarios.ts`, 11 scenes);
  **festival "at a glance" cards** (`festivalFacts`, 16 festivals × 13 langs);
  **dish cards** (`dishFacts`, all 33 discrete dishes × 13 langs); **drink layer**
  (`drinkFacts`): flagship pilot → **now the full 23 drinks × 13 langs** (5 families);
  **kopi-lingo-decoder** interactive tool.
- **Malaysia tools hub** — `/tools` + flagship **income-tax / PCB calculator**
  (`src/lib/tax/incomeTax.ts`, 19 passing tests).
- **llms.txt curated map** (566 KB → ~104 KB) — pillars-per-category + hub drilldown.
- **Industries of Malaysia atlas** — 46 sector guides × 13 langs.
- **Sponsor funnel** — disclosed UTM CTA from ~408 articles → 1company.com / 1financing.com.
- **MICHELIN Guide** reworked into a `michelin-guide` subcategory (faceted) + redirects.
- **Content quality**: article frameworks (1,328 tagged), food-article standard
  (154 masters), reader-experience sprint 1a, SEO titles/FAQ/sources sweep +
  dead-citation fix, ~895 internal cross-links wired, A–Z topic ordering, WCAG a11y
  pass, render-blocking-CSS on landing pages.
- **Native-authored masters**: zh/ta religion + culture set (reviewer ashton-tan).
- **Infra**: OG cards on Cloudflare R2 (`og.negaraku.md`) + Pages artifact-size fix;
  analytics stack v2 (channel classifier, CF GraphQL traffic explorer, edge cache);
  menu redesign (6-door) + `/start` two-path IA + Reader/Contributor view + GitHub OAuth.

---

## 🔝 Top of mind
1. **Distribution (off-page) is the main frontier.** Internal levers are saturated
   (13 hubs, homepage/category surfacing, HF dataset ×13, GSC-404 fixed, cross-links).
   What's left is mostly **[you]**-gated: LinkedIn (closest), Instagram, reciprocal
   **dofollow** links from 1company.com + syarikat.ai. Runbooks in
   `offpage-prep-pack-2026-10-24.md` + `owned-backlinks.md`.
2. **China / 想留下 content** — the P1 of the growth synthesis. **Settling-in is now
   FULLY SATURATED** (stayFacts on 27 high-intent decisions ×13 langs + the 想留下
   journey band, all live). Extending it means a **new decision-card vertical** (e.g.
   留学/studying-in-Malaysia per the china-plan Phase 2), which is a fork to choose,
   not a silent launch — see "Next decision" below.
3. **Owned backlinks** — ✅ **1company.com DONE** (dofollow footer, live) + **OER Commons
   submitted**. syarikat.ai parked (no real site). This off-page win is essentially spent;
   the remaining distribution gates are LinkedIn/Instagram (platform credentials, **[you]**).

### ⟶ Next decision (the fork, 2026-11-20)
The on-page content moat is **saturated** for the current verticals (settling-in,
吃喝玩乐, industries, tools, guides all best-in-class and verified live). The binding
constraint on "let the world know about Malaysia" is now **off-page reach**, and the
remaining high-value moves split into two tracks — neither is a pure ungated **[me]**
item, so this is a genuine choice to surface, not a silent launch:
- **A. Distribution (fixes the binding constraint; mostly [you]-gated).** LinkedIn is
  closest (needs the OAuth token → repo secret, then **[me]** flips the workflow on);
  owned dofollow backlinks need only a paste into 1company.com / syarikat.ai; Wikipedia/
  Wikidata need Chrome + an account (Claude drafts, never posts).
- **B. New content vertical (deepens the moat; [me] but discretionary).** e.g. 留学 /
  studying-in-Malaysia decision cards (china-plan Phase 2), or a second embeddable widget
  (embeds = backlinks). Additive, but pushes on a non-binding constraint until A improves.
**Update 2026-12-02:** the ungated half of **A** is now **done** — 1company.com dofollow
backlink is live + OER Commons submitted. What's left in A is purely **[you]**-gated
(LinkedIn OAuth token → secret, then [me] flips the workflow; Instagram accounts + App
Review; Wikidata/Wikipedia need Chrome + account). So the live choice is now:
**(1)** you do one LinkedIn/IG credential step and [me] finishes it, or **(2)** pick a **B**
content move ([me], discretionary — but note the obvious verticals, incl. 留学, already
exist and are decision-carded, so a genuine B needs a *new* angle, not a re-run). No pure
ungated [me] shipping task remains — the content moat is saturated.

---

## 🚀 Distribution push — the main open frontier (ON HOLD, resume anytime)

**Why it matters:** the site ranks on long-tail but sits ~position 12 on head terms,
so AI answer-engines never pull it into their candidate set. On-page GEO is
best-in-class; the gap is **off-page** (third-party citations, backlinks, domain age).

### LinkedIn — Page + engine built, paused mid-setup (closest to done)
- [ ] **[you]** Verify business email on the Community Management API request
- [ ] **[you]** Mint OAuth token as org admin, scope `w_organization_social` (~60-day; refresh 365-day)
- [ ] **[you]** Add repo secret `LINKEDIN_ACCESS_TOKEN`
- [ ] **[me]** Uncomment `schedule:` in `.github/workflows/linkedin-backlog.yml` to go live
- [x] Page set up (logo, banner, About, specialties, location, EN/MS/ZH); engine dry-run-verified

### Instagram — flagship `@negaraku.md` (ms) live, expand
- [ ] **[you]** Create `@negaraku.md.en` / `.zh` / `.ta` accounts
- [ ] **[you]** `instagram_content_publish` App Review on the Poster app (covers all)
- [ ] **[me]** Wire each account + build the IG branch of the poster engine

### Owned backlinks — no platform gate
- [x] **1company.com** dofollow footer backlink — **DONE+LIVE 2026-12-02** (site-wide, verified)
- [x] **OER Commons** listing — **SUBMITTED 2026-12-02** (pending librarian review)
- [ ] **syarikat.ai** — skip until it serves a real site (bare Apache index at last check)

### Wikipedia — playbook + COI disclosure done; execution optional
- [ ] **[you, sparingly]** Propose only §3-passing citations via Talk-page `{{request edit}}` (`wikipedia-coi-playbook.md`). Claude drafts/assesses; never posts to article space.
- [x] COI disclosure published; Wikidata QID sweep + own item Q141449495

### Not started (Tier 2–3)
- [ ] Email newsletter · Google News / Flipboard / Pinterest syndication · X/Twitter + Telegram (extend poster engine) · short-form video (text→video pipeline)
- [ ] More embeddable widgets (fact-of-the-day widget already built)

---

## 🍜 吃喝玩乐 content continuation — [me], no blockers
- [x] **喝 Drink — DONE (verified 2026-12-02): 23 drinks × 13 langs**, every one carrying a
  `drinkFacts` card, grouped into 5 families on the `/drinks` topic page (`src/lib/drinks.ts`:
  tea/cooler/juice/malt/modern). 15 have free-licensed Wikimedia heroes; nutmeg-juice + barley
  deliberately image-skipped (no genuine free photo exists). **Layer saturated — do not re-widen.**
- [x] **吃喝玩乐 hub consolidation — DONE (2026-12-06, `a26333b98`).** Audited all 12 scenes
  against the in-code honest-funnel rule; the one defensible gap was `borneo-harvest`, now also
  surfaced on the `/states` hub (2 of its 4 steps are Sarawak + Sabah). Every other scene was
  already correctly mapped. **Lane exhausted.**
- [x] **玩 attraction rule-cards — DONE + HELD 2026-11-19** (commits `4b46fbd52` masters
  + `6627236ca` ×13 langs). `visitFacts{bestFor,getThere,permit,watch,next}` card on 18
  tourism destination guides × 13 langs (234 files); `permit` states the **durable rule**,
  never a year-specific figure. Freshness-neutral. Excluded the 2 mood/itinerary pieces
  (rainy-day-KL, gentler-Putrajaya). Awaiting push.
- [ ] **Dish "top places" live leaderboard** — **BLOCKED on [you] Google Places
  billing**; CF Worker + Places (Nasi Lemak pilot first), reuses `fetch-google-places.mjs`.
- [ ] **Affiliate experience links** (Klook/Grab) — capability is built (`scenarios.ts`
  per-scene `experience{href, external}` slot); **[you]-owned**: user sets up the
  affiliate programs + supplies URLs. Do not pursue/source these.

---

## 🧹 Content quality & integrity — [me]
- [x] **GSC "Not found (404)" — DONE + LIVE** (robots block + redirects + source fix +
  content-gap articles). Open item is user-side: click *Validate Fix* in Search Console
  (re-triggered 2026-11-11, ~331 pending).
- [x] **`verificationNeeded` backlog — EXHAUSTED FLOOR, do NOT sweep.** Residual items
  are genuine KEEPs; only new-Budget staleness yields on revisit.
- [ ] **Tier-1/2 dedup** — audit ready (`corpus-dedup-audit-2026-10.md`), but
  `archive-article --into` only redirects (doesn't merge). Each merge needs unique
  content ported across 13 langs → **needs per-pair go-ahead** before touching live articles.
- [ ] **[you/ashton-tan]** Optional human review of the ~196 sensitive articles per
  language (published AI-assisted under reviewer `ashton-tan`) — Arabic especially.
- [x] **Eight-article sprint — COMPLETE** (verified 2026-12-02): UEC
  (`education/unified-examination-certificate-uec`), batik (`arts-culture/batik`), state data
  (`states/local-councils`), councils (`government/mp-adun-or-local-council`) all live × 13 langs.
  Any council *dedup* folds into the Tier-1/2 dedup item above (needs per-pair go-ahead).

---

## 🖼️ Images / media
- [ ] **[you]** **Unsplash production app** — SUBMITTED 2026-11-11; gates the full
  restaurant/real-photo rollout. Pending approval.
- [ ] **orang-asli-food** — held editorial call: respectful documentary photo vs. keep
  the neutral branded fallback. ~17 fine-dining/MICHELIN profiles acceptably on fallback.
- [x] **[me]** **Drink hero images — DONE (2026-11-19).** 15 drink articles given a
  free-licensed Wikimedia Commons hero (× 13 langs, localised `heroAlt`): teh-tarik,
  teh-halia, teh-o-ais-limau, kopi-cham, sirap-bandung, milo-dinosaur, air-kelapa,
  air-kekwa, air-limau-ais, air-tebu, lassi, bubble-tea, soya-bean, cincau,
  air-mata-kucing. Generator `scripts/build-drink-heroes.mjs`; every licence verified
  against the Commons API; stall/vendor shots tagged `representative`, clean servings
  `actual`. **nutmeg-juice + barley deliberately skipped** — Commons has no genuine free
  photo, and a wrong-looking substitute would mislead. Freshness-neutral (0 stale).

---

## 📣 Social / Facebook
- [ ] **[you → me]** FB **comment-mode** — Meta App Review is still **PENDING** (submitted
  2026-11-28, verdict ~mid-Dec). `pages_manage_engagement` shows "Pending App Review" (the green
  dashboard check only = submitted, NOT approved), so the app **cannot be published** and
  comment-create returns #200. Scheduled poster **reverted to caption mode** (visible link) during
  the wait (`d4c4f5c1c`). On APPROVE: [me] flips the default back to `comment`, publishes the app,
  runs a test comment post, backfill fills the gap posts. See [[negaraku-fb-app-review]].
- [ ] **[me, when wanted]** **Arabic Facebook layer** — deliberately excluded from the ar launch.
- [ ] **[you]** Set each FB Page's **website field** to its locale (e.g. `negaraku.md/ko`).

---

## 💰 Monetization & analytics
- [x] **AdSense — assessed → RECOMMENDED AGAINST** (2026-11-13): ~$10–20/mo, cannibalizes
  the 1company funnel, tanks page speed, 3R/brand risk. Real alternative = **affiliate
  (Klook/Grab outbound) + sponsor CTA on `/tools`**.
- [ ] **[you/auto]** GA4 — run **Actions → "Archive Google Analytics"** once consented
  data accrues → `/analytics` panel fills (or wait for the schedule).
- [ ] **[you]** Analytics workers that need a `wrangler deploy` + secrets (GSC_SA_KEY,
  CF_API_TOKEN, CF_ZONE_ID) to fully light up — see `worker-deploy-and-secrets-runbook.md`.

---

## 🔧 Redesign / minor / parked
- [ ] **[you direction → me]** **Compliance calendar** redesign flagged (currently a
  deadline calculator + eligibility checker; user-owned direction).
- [x] **`/llms-full.txt`** — RESOLVED: 301 → R2 (`og.negaraku.md/_llms/llms-full.txt`,
  18.6 MB full corpus); curated `/llms.txt` also live. Verified 2026-11-20.
- [ ] **Wikidata item creation** for articles still missing a QID — needs Chrome.
- [ ] **[you]** Switch ms IG flagship login email to `ig-ms@negaraku.md`.
- [ ] **PARKED "will consider"** (cloudsmagazine study): per-article lastVerified date,
  top quick-answer table, auto-TOC, scam-awareness module.

---

## ✅ Recently completed (for context)
- **喝 Drink layer** (23 drinks × 13 langs, 5 families) · **dish cards** (33 × 13) ·
  **festival cards** (16 × 13) · **scenario band** (11 scenes) · **kopi-lingo-decoder**.
- **Tools hub** + income-tax/PCB calculator · **llms.txt** curation · **industries atlas**
  (46 sectors) · **sponsor funnel** · **MICHELIN subcategory** rework.
- **All 13 languages LIVE** (ms/en/zh/ta/ja/ko/th/vi/id/ar/hi/es/fr) · GA4 + consent
  banner + `/analytics` · analytics stack v2 + edge cache · menu/start-page redesign +
  Reader/Contributor view + GitHub OAuth · article-lifecycle system · 3R publish-gate
  hardening · HF dataset ×13 · Wikidata QID sweep · GSC-404 triage · ~895 cross-links.
