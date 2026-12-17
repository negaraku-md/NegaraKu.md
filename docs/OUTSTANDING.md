# NegaraKu.md — Outstanding Tasks

A living tracker of open work, shared between the maintainer and the AI assistant.
Keep it honest: **verify against live state before trusting a status here** — markers
lag reality. Update the date + status when something moves.

**Legend:** 🔴 blocked on maintainer · 🟡 in progress · 🟢 ready to pick up ·
⚪ externally gated / parked · ✅ done. Dates are `YYYY-MM-DD`.

_Last reviewed: 2026-12-17._

---

## 🔴 Blocked on the maintainer (only you can do these)

- [ ] **Confirm Cloudflare Workers are current** — `deploy-worker.yml` auto-deploys on
  `worker/**` push, and live analytics prove the key secrets work, so this is almost
  certainly fine. Just glance at the CF dashboard to confirm; redeploy only if stale.
  _Owner: maintainer · Added 2026-12-17._
- [ ] **FB App Review — `pages_manage_engagement`** — submitted 2026-11-28, "review in
  progress", expected ~mid-Dec. Check the Meta App dashboard. On approval, flip the
  backlog poster to first-comment link mode. _Owner: maintainer · See memory
  negaraku-fb-app-review._

## 🟡 In progress

- _(nothing active)_

## 🟢 Ready to pick up (actionable, not gated)

- [ ] **`barley` (barley water / 薏米水) hero** — the one food-lifestyle article left
  heroless: no acceptable free photo exists (Unsplash returns beer or a coffee-layered
  drink; Commons has none). Needs a sourced/commissioned photo of actual barley water.
  _Owner: maintainer or AI (later) · Added 2026-12-17._
- [ ] **Dish → restaurant reciprocal links (fuzzy — needs a decision)** — restaurant
  profiles are hub-reachable but have no inbound `related[]` from dishes. BUT
  `michelin.json` has no cuisine/signature-dish field and most MICHELIN venues are
  fine-dining with no single dish, so a clean mapping doesn't exist — it would mean
  hand-curating fuzzy edges. Low confidence / debatable value; left for a maintainer
  call. _Owner: AI (if maintainer wants it) · Assessed 2026-12-17._

## ⚪ Externally gated / parked

- [ ] **Per-dish live "Top-10 by state"** — blocked on the maintainer's Google Places
  billing. CF Worker + `fetch-google-places.mjs` ready; Nasi Lemak pilot planned.
  _See memory negaraku-dish-top-places._
- [ ] **Image gallery rollout tail** — _audited 2026-12-17:_ galleries are well-covered
  where intended (arts-culture 84/89, healthcare 32/33, industries 40/46, etc.). Food
  articles use a **hero**, not a multi-image `images[]` gallery, by design — so the
  ~155-remaining memory figure is NOT real backlog. Reference categories are
  intentionally text-only. Nothing clean to do here.
- [ ] **Compliance-calendar redesign** — route exists in all 13 languages; maintainer
  flagged a planned redesign (their call on direction). _See memory
  negaraku-compliance-calendar._

## ✅ Recently completed (this session — 2026-12-17)

- [x] **`WORKFLOW_PAT` renewed** — root cause was an *expired* token (both analytics
  workflows red ~1 month). Regenerated (max 366d → expires 2027-12-18), repo secret
  updated, both workflows verified green. _Renew again before 2027-12-18._
- [x] **Analytics workflows hardened** — `accumulate-analytics.yml` + `google-analytics.yml`
  now rebase-retry their push so concurrent main-pushes don't fail non-fast-forward.
  (commit `e10ff7e71`)
- [x] **Restaurant real-photo rollout** — 20 heroless MICHELIN restaurants now carry
  appetite-first Unsplash heroes (representative stock, ToS-compliant attribution,
  13-lang alt text). (commit `1c837cc90`)
- [x] **Food-lifestyle drink/food heroes** — 5 of 6 heroless appetite articles
  (horlicks, michael-jackson, nutmeg-juice, orang-asli-food, three-layer-tea) now carry
  representative Unsplash heroes, 13-lang alt text. (`barley` deferred — see above.)
- [x] **GSC 404 second sweep** — 287 genuine 404s redirected to live targets. (commit
  `19c35f7d3`)
- [x] **Orphan reconnection** — food-lifestyle / business / law / taxation content
  orphans rewired via `related[]` (13 langs).
- [x] **Tools hub verified live** — 8 calculators shipped (income-tax, corporate-tax,
  EPF-retirement, car-loan, home-financing, cost-of-living-by-state, audit-exemption,
  kopi-lingo). Memory's "DONE+HELD" marker was stale — it's live.
- [x] **Parked-items audit** — confirmed tools hub live, compliance calendar exists
  (13 langs), gallery coverage intentional/complete. No hidden backlog surfaced.
