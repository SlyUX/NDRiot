# Community membership, the Rag open call & the Extended Edition

> **Status:** proposed. The vocabulary change (step 0) is shipped; the rest is a
> plan to pick up. Direction, not code — confirm priority before building.
>
> **Origin (Stephen, 2026-12-01):** a Discord member who hasn't self-published
> wants to submit to ND Riot 003, which is currently creator-gated. That surfaced
> three linked ideas, all aligned this session.

---

## The model: Community is the base, Creator is additive

The key reframe. Don't treat "Community" and "Creator" as mutually-exclusive
tiers — creators are community too, so that never partitions cleanly.

> **Everyone who signs in is a Community member. Some community members also hold
> a Creator profile (or a Media profile).** Creator is a capability added on top,
> not a different kind of account.

Why this matters:
- It's honest — creators are part of the community, not outside it.
- It dissolves the "convert a Reader into a Creator" problem. Nobody converts;
  a community member **gains** a creator profile. Community membership persists.
- It matches the architecture exactly: `ownership` already lets one account own
  a creator doc, and `/join/creators` already creates one for an existing
  signed-in account. The "promotion" is an *addition*, not a migration.

**Vocabulary (step 0 — DONE):** the Join funnel's "Reader profiles" card is now
**"Community"** (`join.readersLabel`; internal field keys stay `readers*` per the
label-vs-type rule, like `creator`/`book`). Chose "Community" over "Community
profiles" — parallel to "Media," and "profile" overpromises when a community
member has no public page yet. Tunable in Studio. Follow-up (not done):
the admin Metrics "Readers" tile label, if you want it consistent.

---

## Feature 1 — the Rag as an open call (Community → Creator on-ramp)

**Today:** `submitRagSubmission` is creator-gated — "Submissions are open to ND
Riot creators — add a creator profile first" (`src/app/actions/rag-submission.ts`).
A non-creator can't submit, even though they *could* self-create a creator
profile first via `/join/creators`.

**The change:** make the Rag an **open call.** A community member submits without
first declaring as a creator; **acceptance is what makes them a creator.** That's
the warm on-ramp — "submit your work; if we take it, you're a creator here" — and
it's the Community→Creator pipeline made real.

### How it works (reuses what's shipped)

The anthology is a **multi-credit book**, and the comic-collaborator-credits +
`/claim/[token]` system already handles exactly this (shipped 2026-11-25):

1. A community member submits to the open issue. The submission denormalizes
   their name (from Google) + email; the **creator link is left optional** until
   acceptance (today it's required — that's the one gate to relax).
2. On **acceptance**, 003 is created/updated as a book that **credits** each
   accepted contributor (linked creator or plain name + email).
3. A contributor who isn't yet a creator gets a **claim link** (`/claim/[token]`).
   Claiming it creates their creator profile and attaches the 003 credit — so
   003 becomes the first book on their new profile, exactly as Stephen wanted.
   No profile conversion; community membership persists, creator profile added.

### Safety

This is self-serve creator onboarding (UGC), but **Rag acceptance is
admin-reviewed** — a human accepts each submission — so the acceptance step *is*
the safety gate. It does not need to wait on the full age-gate epic, as long as
that human review stays in front and CSAM scanning (live) covers uploaded images.

### For the actual person, right now

Not blocked on any of this: he can create a creator profile at `/join/creators`
today (empty is fine — 003 becomes his first book when it publishes) and submit
through the current flow. The feature work is about making it a smoother open
call, not unblocking him.

---

## Feature 2 — the Extended Edition (inclusive free digital edition)

**The idea:** the official printed book stays curated as-is. Add a **free digital
edition** whose **Extended Edition** section includes **every submission that
opted in and passes the content bar** — so amateurs who didn't make the print cut
still get included and feel seen.

### Shape (decisions locked 2026-12-01)

- **One digital edition = the curated issue up front, then an "Extended Edition"
  section** with everyone who opted in. Being in the Extended Edition means
  you're in the *official digital issue*, just the bonus half. (Standalone stays
  an option; one artifact is simpler to produce and host.)
- **"Extended Edition"** — the film sense: the *fuller* cut, never the lesser
  one. Deliberately not "the ones that didn't make print." No condescension.
- **Inclusion = opt-in at submission.** A checkbox: *"If not selected for print,
  include my work in the free digital edition."* Explicit consent; dignity; legal
  cleanliness. **Capture this field now**, even though the edition ships later.
- **Content bar = All-Ages + Teen only** (capped like strips — Mature prohibited
  in the Extended Edition). This is the big de-risker: **no 18+ gate needed**, so
  it lifts off the hardest, still-paused part of the age-gate epic. Mature-rated
  work stays print-only / on the creator's profile.
- **Neutral order, no ranking** (§3). Organize by genre/theme, not quality — a
  showcase, not a slush pile.

### Why the Teen cap makes this closer to shippable than it first seemed

With the Teen cap, the Extended Edition needs: (a) per-item safety review — but
submissions are already human-reviewed and CSAM scanning is live; (b) the
apparent-minor rule — copy already exists; (c) digital-publication **consent** —
a terms line + the opt-in checkbox, which the submission flow can carry now. It
does **not** need the paused Phase 4/5 Mature/18+ machinery. So its real
dependency is narrower: clear submission-agreement language (ideally the
finalized ToS, but the submission already presents terms) + the hosting/reader
for a Teen-capped digital publication.

### Hosting

A digital edition is hosted readable content (a PDF or an on-site reader). Per
`asset-storage-plan`, a large preview/edition PDF is the case that goes to
**Cloudflare R2**, not Sanity. Factor that in when the edition is built.

---

## Phasing

- **Step 0 — vocabulary: Community base membership.** ✅ done (funnel label).
- **Phase A — Rag open call.** Relax the creator gate on Rag submission; submission
  carries name/email with the creator link optional; add the Extended Edition
  **opt-in checkbox + consent line** here (so the data exists from day one).
- **Phase B — acceptance → claim → creator.** Wire acceptance to the existing
  credits + `/claim/[token]` flow: accepted non-creators get a claim link that
  creates their creator profile and attaches the 003 credit.
- **Phase C — Extended Edition publication.** Build the Teen-capped digital edition
  (curated issue + Extended Edition section), hosted per `asset-storage-plan`
  (R2 for the PDF). Gated by: per-item safety review (human + CSAM, both in
  place) and the submission consent language.

Phases A + B are a self-contained, high-value on-ramp and can ship without the
Extended Edition. Phase C is the generous payoff and rides mainly on consent
language + hosting, not the full age gate.

---

## Open questions for build time

1. Do we relax the Rag gate for *all* issues, or mark specific issues as "open
   call" (so some stay invite/creator-only)? (Lean: a per-issue `openCall` flag.)
2. Does an accepted contributor's claim link expire / how is it delivered (email
   vs. shown on submission status)? Reuse the existing claim-link delivery.
3. Extended Edition: one PDF per issue, or an on-site reader? (Lean: PDF via R2 to
   start — simplest, matches the print artifact.)
4. Consent wording for digital publication — ideally lands with the finalized ToS
   (see `docs/legal-text-checklist.md`), but a submission-scoped line can ship
   earlier.

---

## Guardrails

- **§3:** open call is explicit participation; Extended Edition is neutral-order,
  no ranking, framed as a showcase. Print curation is a legitimate editorial act;
  digital inclusion is generous and un-ranked. The two coexist cleanly.
- **Safety:** Teen cap (no Mature) in the Extended Edition; per-item human review
  stays the control; CSAM scanning on all uploads; apparent-minor rule shown.
- **Consent:** opt-in only for the Extended Edition; never publish someone's work
  in a venue they didn't agree to.
- **Reuse (AGENTS §4):** lean on credits + claim-links + Rag submission; don't
  fork them.
- **American English, sharp/concise voice;** every new string CMS-managed (§2).

### Related
- Memory: `rag-submissions-feature`, `comic-collaborator-credits`,
  `spinner-rack-feature`, `asset-storage-plan`, `content-policy-age-gate`,
  `backlog-agenda`, `nd-riot-social-network-vision`.
- `docs/fan-channels.md`, `docs/legal-text-checklist.md`.
