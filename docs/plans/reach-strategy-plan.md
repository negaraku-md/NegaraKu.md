# REACH strategy — earning citability without burning the domain

**Status:** DRAFT for approval · **Date:** 2026-12-02 · **Owner:** ashton-tan
**Context:** Content is complete, 13-lang, fully synced (0 stale / 0 orphaned across
1,449 topics). The binding growth constraint is no longer *content* — it is
**reach / citability** (being found and cited by humans and AI assistants). This
plan opens that lever **compliantly**, protecting the domain's clean standing.

---

## First principles — why the obvious move is a trap

The naive read of "Wikipedia presence" is *place links/citations to negaraku.md on
Wikipedia articles.* **We will not do this.** For a self-published knowledge base it
is against policy, gets reverted, and risks a permanent negative:

- **WP:SPS / reliable sources** — a self-published site is *not* a reliable source
  for third-party facts; it is usable only for uncontentious facts about itself.
  NegaraKu cannot be cited as a reference on Malaysia topics. ([WP:USESPS](https://en.wikipedia.org/wiki/Wikipedia:Identifying_and_using_self-published_works))
- **WP:ELNO #10 / WP:EL** — Wikipedia "is not a directory of a subject's complete
  web presence"; links added mainly to promote a site are out of scope, and the
  burden is on the editor adding them. ([WP:EL](https://en.wikipedia.org/wiki/Wikipedia:External_links))
- **WP:COI / WP:PAID** — the site operator adding its own links is a conflict of
  interest; such editors are told to *propose on Talk pages with disclosure*, not
  edit directly. ([WP:COI](https://en.wikipedia.org/wiki/Wikipedia:Conflict_of_interest))
- **Spam blacklist risk** — repeated promotional link additions can get the whole
  domain added to the Wikimedia spam blacklist. That is **permanent and global**,
  and it would also break our *reverse* flow: we source hero images **from**
  Wikimedia Commons. A blacklisted domain is a self-inflicted wound.

**Current standing (audited 2026-12-02):** `negaraku.md` has **zero footprint** on
Wikipedia and is **not blacklisted**. That clean slate is an asset to *protect*,
not spend.

## The unlock — we are a bona-fide Open Educational Resource

Content is **CC BY-SA 4.0** (`LICENSE-CONTENT`); code MIT; design CC BY 4.0. An
openly-licensed Malaysia knowledge corpus is exactly what open-knowledge / OER
directories and open-data lists *want* listed. Submitting there is welcome and
policy-clean — the opposite of linkspam. CC BY-SA 4.0 is also Wikipedia's own text
license, which matters for Tier 3.

---

## Tiered plan (ordered by ROI × safety)

### Tier 0 — Protect (zero-risk, do once)
- Record a **standing "no self-link placement on Wikipedia"** rule so no future
  contributor or auto-poster ever sprays negaraku.md onto Wikipedia articles.
- Keep an eye on the domain's blacklist status (currently clean).

### Tier 1 — Structured data on Wikimedia (sanctioned; mostly live, deepen)
- **Wikidata is the legitimate Wikimedia presence** and it is already live
  (per-article QID entity links; 13 items created via QuickStatements; account
  *Ashton Tan*). This is the "Wikimedia presence" that actually sticks — structured,
  neutral, policy-clean.
- **Deepen, don't spam:** verify entity mappings are correct and references are
  well-formed. Do **not** mass-add `official website → negaraku.md` to unrelated
  items (that is linkspam by another name). Internal, low-volume quality work.

### Tier 2 — Earned, legitimate backlinks (RECOMMENDED FIRST; outward-facing → per-submission approval)
Real, welcome listings on neutral directories. Each submission is a PR/issue/form
you approve before it posts.

**Concrete candidates (verified to exist 2026-12-02):**

| Target | Fit | Route | Notes |
|---|---|---|---|
| [Sinar/awesome-dotmy-opendata-resources](https://github.com/Sinar/awesome-dotmy-opendata-resources) | **Strong** — Malaysia-centric open data/guides/resources, CC-BY-SA | PR to README | Credible civic-tech org (Sinar Project); same license family |
| [jerrychong25/awesome-malaysia](https://github.com/jerrychong25/awesome-malaysia) | Medium — Malaysian tech resources (APIs, open data) | PR / issue | Add under an "open data / knowledge" category |
| [itschrislow/awesome-stuff](https://github.com/itschrislow/awesome-stuff) | Weak — dev-focused | PR | Only if a knowledge/reference section fits |
| [OER Commons](https://oercommons.org) | **Strong** — open submission, requires open license (we have CC BY-SA 4.0) | Submit content | Positions NegaraKu as an OER; durable .edu-adjacent authority |

**Method per target:** read its CONTRIBUTING / inclusion criteria first; write a
single, honest, non-promotional entry (what it is, the CC BY-SA 4.0 license, the
13-language + AI-friendly angle); submit; never spam multiple lists with identical
boilerplate. Quality over volume.

### Tier 3 — Wikipedia, the compliant way (high-effort, low-yield, optional)
- **Talk-page proposals with COI disclosure** — only for the *few* articles where
  NegaraKu is genuinely the single best external resource on a topic. Post on the
  article Talk page, disclose the COI, let neutral editors decide. Never place
  directly. Expect most to be declined; a couple of organic acceptances are durable.
- **Original media to Wikimedia Commons** (CC BY-SA 4.0) — if/when we create
  *original* photography or diagrams we own, upload to Commons; reuse on Wikipedia
  carries attribution. Mostly N/A today (our heroes come *from* Commons).
- **Text adaptation note:** our CC BY-SA 4.0 text is *license-compatible* with
  Wikipedia, but copying it in still requires notability, neutrality, and
  attribution — and self-insertion is COI. Not a shortcut; flagged only for accuracy.

### Tier 4 — The real flywheel (already serving)
- Be the most citable neutral source so writers and AI assistants cite organically.
  llms.txt, HuggingFace dataset, IndexNow, SEO, structured data already feed this.
  Every Tier-2 backlink compounds it.

---

## Recommended first action

**Start Tier 2** — I draft the vetted submissions (Sinar list + OER Commons first,
as the strongest fits), show you each entry text, and submit **only** the ones you
approve. Tier 1 Wikidata quality-deepening can run in parallel as internal work.
Tier 3 is opt-in later.

## Approval gates (outward-facing = you approve before it posts)
- Every GitHub PR / directory submission: I show the exact entry text + target first.
- No Wikipedia article edits, ever, without an explicit per-article decision by you.
- No bulk Wikidata `official website` additions.

## Risk register
- **Domain blacklisting** — mitigated by Tier-0 rule + never direct-linking.
- **Over-submission looking like a campaign** — mitigated by quality-over-volume,
  honest non-boilerplate entries, and your per-submission approval.
- **Reverse-flow dependency** — we rely on Wikimedia Commons for images; keeping the
  domain clean protects that.
