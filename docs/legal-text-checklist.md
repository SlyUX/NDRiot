# Legal-text handoff checklist

> **Purpose:** finalize the Terms of Service, Content Policy, and Privacy Policy
> so ND Riot can ship its age gate and (downstream) self-serve creator editing
> and creator fan channels. Draft v1.0 of all three documents already exists;
> this is the punch list to get them final.
>
> **What's blocked until this is done:** the `/welcome` age gate + Terms
> clickwrap, the report/takedown flow, the public policy pages, self-serve
> creator edits, and fan channels (live reader conversation). The technical
> build is ready and waiting on this text.

---

## A. Decisions only the owner can make (no attorney needed)

- [ ] **Venue county** for the governing-law clause — **Wilson** vs **Davidson**
      (Tennessee). The drafts have this as `[TBC]`.
- [ ] **Commercial mailing address** — a real street address for the legal
      notices + the CAN-SPAM postal footer on ND Noise emails. **A PO box does
      not satisfy CAN-SPAM; a mail-forwarding street address does.** This is
      currently a live gap on outbound email.
- [ ] **DMCA agent details** — the designated agent's name, mailing address, and
      telephone number (can be the owner).
- [ ] **Entity**: ship v1.0 as **Stephen Fox d/b/a Sly UX** (already decided). If
      an LLC forms later, the entity name must be updated in all three documents.

## B. For the attorney — red-line / confirm

Hand over the three v1.0 drafts (Terms, Content Policy, Privacy) plus the
"settled facts" below, and ask them to red-line and bless:

- [ ] **Governing law = Tennessee**, venue = the county chosen in A. Confirm the
      arbitration / dispute language is appropriate for a solo-operator US site.
- [ ] **Self-attestation age model is defensible.** No ID checks, no date of
      birth stored — only derived booleans (over-13 / over-18). The argument that
      makes this defensible: **sexual content is prohibited entirely** (non-sexual
      nudity and graphic violence are permitted under the Mature tier). Confirm
      this holds.
- [ ] **Clickwrap enforceability.** Acceptance is an unchecked box, versioned
      (`termsVersion`), with a per-account timestamp — designed to be enforceable
      clickwrap rather than browsewrap. Confirm the mechanism and wording suffice.
- [ ] **User-generated content provisions** for what's coming: creators editing
      live, and **readers posting in creator-run channels.** Confirm the content
      license, the DMCA / notice-and-takedown path, the right to remove content
      and suspend accounts, and the liability/indemnity posture cover reader-
      generated content, not only creator submissions.
- [ ] **Content license is narrow and honest** — it forbids using submitted work
      to train AI models and is not a rights grab (creators keep their rights).
      Confirm the wording achieves that.
- [ ] **CSAM / mandatory-reporting workflow.** Known-hash scanning is live
      (Cloudflare). Confirm the preservation (§2258A), account-termination, and
      NCMEC CyberTipline reporting workflow — including that filing stays
      human-reviewed — is correct, and whether ESP registration is advisable
      before any automated filing.
- [ ] **Privacy specifics** match the build: sign-in collects only Google name +
      email; **date of birth is never stored**; follows/accounts are keyed to a
      one-way HMAC, not a plaintext email list. Confirm the Privacy Policy
      describes this accurately.

## C. External registrations / logistics

- [ ] **Register the DMCA agent** with the US Copyright Office (~$6). Required for
      safe-harbor protection once hosting user content.
- [ ] **Reconcile the contact/report address**: the legal drafts use
      `submissions@ndriot.com` (plural); the app currently uses `submission@`
      (singular) as the notification reply-to. Make `submissions@` the real inbox
      and alias the singular to it, so the published policy address actually
      receives mail.

---

## Once the final text is in hand

The engineering side is sketched and ready: Phase 4 of the content-policy epic
(`/welcome` age screen + clickwrap + account creation + the middleware gate),
Phase 8 (report routes + admin queue), and Phase 10 (the public
`/terms`, `/content-policy`, `/privacy` pages built from the final documents,
replacing the current hand-written `/privacy`). Use the documents' own copy deck
verbatim where it exists — it's written in a plain, creator-facing voice on
purpose; don't re-legalize it.

See the memory note `content-policy-age-gate` for the full epic state and
`docs/fan-channels.md` for what this unblocks next.
