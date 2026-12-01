# Creator Fan Channels — design & phased plan

> **Status:** proposed, not started. Blocked behind the content-policy / age-gate
> epic (see the dependency section). This is direction, not code — confirm
> current priority before picking it up.
>
> **The idea (Stephen, 2026-11-30):** let a creator open a forum channel for
> their fans who are also on ND Riot — a space the creator owns and moderates,
> where readers can take part.

---

## Why this is the right shape

We spent a session circling "how do readers fit into the social surfaces," and
kept hitting a wall: readers have no public identity (only a hashed email), the
forum and messaging are both keyed to a **public creator profile**, and the
obvious reader features (reader→creator DMs, a reader directory) each broke
either moderation or the follower-privacy guarantee in AGENTS §3.

Fan channels resolve that bind instead of fighting it:

- **Participation is the identity, and it's scoped.** A reader doesn't need a
  public directory or a DM handle — they need a name *inside a channel they
  chose to join*. The identity is bounded to the creator's space, not the whole
  site.
- **Moderation distributes.** The creator owns their channel and has the
  incentive to keep it healthy, so moderation scales with the network rather
  than all landing on the operator. The operator is the backstop, not the front
  line.
- **It's §3-clean by construction.** A fan joins by explicit choice (a follow /
  opt-in). Nothing is inferred, nothing is ranked. It is literally "direct
  elevation of creators" — fans rallying around the work — done the on-model
  way.

It is also the social half of giving readers a beneficial experience; the other
half is explicit personalization (a chosen feed + subscriptions). Together they
are the concrete, incremental form of the broader comics-creator social-network
direction.

---

## The hard dependency: content policy + age gate must land first

This is the single biggest change to *what ND Riot is* — from a directory the
operator curates to a **host of live, reader-generated conversation.** That is a
different legal and operational posture, and it is exactly what the paused
content-policy / age-gate epic exists to cover. **Do not open reader posting
before that epic's gating phases are live.**

Precise map (epic phases 1–3, 6, 7-subset, 9 are already done):

| Needed for fan channels | Epic phase | State |
|---|---|---|
| Every participant has an `account` doc + accepted ToS (clickwrap, versioned, timestamped — makes Terms enforceable) | **Phase 4** (`/welcome`, age screen, account doc, middleware gate) | ⛔ blocked on final legal text |
| A report / takedown path for reader posts + an admin review queue | **Phase 8** (report routes, category-routed, admin queue) | ⛔ blocked on final legal text |
| Public Content Policy + "report something" + Terms/Privacy links | **Phase 10** (footer legal links + policy pages) | ⛔ blocked on final legal text |
| CSAM scanning on any reader-uploaded image | **Phase 9** (img.ndriot.com proxy + Cloudflare CSAM) | ✅ **done + live** — reader uploads must route through the same `img.ndriot.com` builder so they are scanned too |
| Maturity rules on reader posts (sexual content prohibited; the apparent-minor rule) | Phases 2/6/7 (tiers, rating model, `apparentMinorRule` copy) | ✅ model exists — reuse it |

**Bottom line:** finishing Phase 4 (+ 8 + 10) of the content-policy epic is the
prerequisite. That epic is paused only on the attorney red-line of the
Terms / Content-Policy / Privacy text and a few `[TBC]` values (postal address,
DMCA agent, venue county). Fan channels are a strong reason to get that text
finalized.

---

## What already exists (reuse map)

The forum machinery does most of the heavy lifting; this is an *extension*, not a
new subsystem.

- **Boards → threads → posts**, all in the private `ndriot_auth` dataset
  (`forumBoard` / `forumThread` / `forumPost`). Edit history (`revisions[]`),
  soft-delete tombstones, per-thread unread, images, and reports already work
  (`src/sanity/forum-client.ts`, `src/app/actions/forum.ts`).
- **The whole forum is already private + gated to signed-in users.** A fan
  channel reuses that model unchanged — fans are signed-in readers. Nothing new
  about the dataset or the auth boundary.
- **Authors are denormalized as `{id, name}` strings, not references** (an
  `ndriot_auth` doc can't reference a `production` creator). This is the key
  enabler: a *reader* author slots in as `{authorId: <readerHmac>, authorName:
  <displayName>}` without a schema fight. The forum already leans this way.
- **Moderation primitives exist:** `adminOnlyPosts` on a board, thread lock,
  pin, soft-delete, `reportForumPost` → Studio Operations queue + team email.
  Fan-channel creator tools are a *scoping* of these to the channel owner, not
  net-new mechanics.
- **Follow (`readerSave`) already is the opt-in relationship** — Save = Follow,
  §3-safe (recency, never ranked). It's the natural join key for "your fans."
- **The creator update feed already does the broadcast half** (creator posts →
  followers see it on `/me` + home rail). Fan channels add the *conversation*
  half.

### What's genuinely new (three primitives)

1. **A lightweight reader identity** — a display name (and optionally an avatar)
   keyed to the reader's account. The one truly new thing. Keep it minimal, with
   a naming / impersonation / change policy. Lives in `ndriot_auth`, keyed by
   `emailHmac` like `readerPrefs` / `account`; never a plaintext email.
2. **Channel ownership** — a `forumBoard` variant (or a new `creatorChannel`
   type) carrying an `ownerCreatorId`, so the forum knows which channels a given
   creator owns and who may moderate them.
3. **Creator moderation tools scoped to their channel** — remove a post, lock a
   thread, and ban a fan from *their* channel (not site-wide). Admin backstop
   sits above every channel.

---

## Access & §3 model (recommended defaults)

- **Post: follow-gated.** Only readers who follow the creator can post in that
  creator's channel. This is the §3 explicit opt-in *and* it makes the channel
  self-defining ("your fans" = people who followed you). A reader joins a channel
  by following; leaving a channel = unfollowing or an explicit "leave."
- **Read: follow-gated too (v1).** Keep the whole thing inside the existing
  private, signed-in-gated model to start; a "public read, members post" option
  can come later if wanted, but it widens the moderation + legal surface, so not
  in v1.
- **No ranking, ever (§3).** Channels list neutrally (alphabetical or the
  creator's own order) — never "most active channel," "biggest fandom," or any
  activity leaderboard. Thread order stays pinned-then-recency, as the forum
  already does.
- **The hero / discovery stays neutral and never personalized** (AGENTS §3) —
  channels surface on the *creator's profile* and in the forum, not by injecting
  a "popular channels" module into discovery.
- **Every participant is a confirmed, age-gated account** (the Phase-4
  dependency) — this is both the legal floor and the anti-spam / Sybil floor.

---

## Suggested data model (sketch — derive real shapes from the schema at build time)

- `readerProfile` (new, `ndriot_auth`, keyed `readerProfile.<emailHmac>`):
  `displayName`, optional `avatar`, `createdAt`. The reader-identity primitive.
  Reuse `emailHmac` from `src/lib/email-hash.ts`. **Never** a plaintext email.
- `creatorChannel` (new, or a flag on `forumBoard`): `ownerCreatorId`, `title`,
  `slug`, `description`, `visibility` (v1: `followers`), optional `icon`. One per
  creator to start (cap it — a creator doesn't need five channels on day one).
- `forumThread` / `forumPost`: reused as-is, but the author may now be a reader
  (`authorKind: 'creator' | 'reader'` + the existing denormalized `{authorId,
  authorName}`). Add a `channel` reference alongside the existing `board` path,
  or treat the channel as a board subtype.
- `channelBan` (new, `ndriot_auth`): `channelId` + banned `readerHmac`, set by
  the channel owner — scopes a ban to one channel, distinct from a site-wide
  admin block.
- Reader-uploaded images route through the **existing `img.ndriot.com` builder**
  in `src/sanity/image.ts` so Cloudflare CSAM scanning sees them. Respect the
  asset-storage caps (images → Sanity, width-capped per `asset-storage-plan`).

---

## Phased rollout

Gate 0 is non-negotiable; the rest de-risk by starting with the lighter
moderation profile.

- **Gate 0 — content-policy epic (Phases 4, 8, 10) live.** Accounts + ToS
  clickwrap, report/takedown routes + admin queue, public policy pages. Phase 9
  (CSAM) already done. *Nothing below ships before this.*
- **Phase A — reader identity.** Build `readerProfile` (display name + optional
  avatar), a naming/impersonation policy, and a small `/me` setup step. Nothing
  social yet — just the primitive. Lowest-risk, independently useful (it also
  unlocks "signed as" on anything a reader does later).
- **Phase B — creator channel + broadcast-with-replies.** A creator opens their
  one channel; the creator posts, and following fans can **reply** (no
  fan-started threads yet). Reuses the update-feed broadcast model + forum
  replies. Lighter moderation: the creator seeds every thread.
- **Phase C — fan-started threads.** Open full conversation: following fans can
  start threads in the channel. This is the real forum-for-fans. Requires the
  creator moderation tools (remove / lock / channel-ban) to be in place first.
- **Phase D — polish & surfacing.** Channel entry point on the creator profile
  ("Join the conversation"), per-channel unread, notification prefs
  (reuse `readerPrefs` + the unread-digest cadence), and the leave-channel flow.
- **Later / optional:** public-read channels; more than one channel per creator;
  co-mods; a reader's cross-channel activity view.

---

## Open questions to settle when picking this up

1. **Channel home:** does a channel live under `/forum/<channel>`,
   `/creators/<slug>/channel`, or both? (Lean: surfaced on the profile, lives in
   the forum.)
2. **Broadcast vs. conversation first:** ship Phase B (replies only) before
   Phase C (fan threads), or go straight to full threads? (Lean: B first — build
   moderation confidence.)
3. **Reader display-name policy:** uniqueness? real-name vs handle? change
   frequency? impersonation of a creator must be blocked.
4. **One channel per creator, or many?** (Lean: one to start.)
5. **What exactly does a channel ban do** — hide the fan's posts, block new
   posts, both? And the appeal path.
6. **Does a fan leaving a channel == unfollowing the creator,** or are they
   separable? (Lean: joining a channel is a distinct, lighter act than following
   the creator's work — keep them separable.)

---

## Guardrails (carry these into the build)

- **§3:** explicit opt-in only; neutral/alphabetical channel listing; no activity
  ranking or "popular channels"; discovery/hero stay un-personalized.
- **Privacy:** reader identity keyed by `emailHmac`, never a plaintext email;
  follower counts stay aggregate-only and never read back to individuals.
- **Safety:** every reader-uploaded image through `img.ndriot.com` (CSAM-scanned);
  sexual content prohibited, apparent-minor rule shown; report path on every
  post; manual review stays the backstop.
- **American English, sharp/concise voice** in all reader-facing copy and Studio
  labels; every new string is CMS-managed (AGENTS §2).
- **Reuse before new** (AGENTS §4): extend the forum, don't fork it.

---

### Related
- `docs/community-forum.md` — the existing creator-only forum.
- `docs/legal-brief.md`, `docs/content-intake.md` — the legal + intake framing.
- Memory: `content-policy-age-gate` (the gating epic), `forum-feature-status`,
  `messaging-feature-status`, `nd-riot-social-network-vision`,
  `creator-messaging`, `backlog-agenda`.
