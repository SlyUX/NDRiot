import { defineType, defineField, defineArrayMember } from "sanity";

/** A site-internal path: present and starting with "/". Shared by nav fields. */
const sitePath = (value: unknown) =>
  typeof value === "string" && value.startsWith("/")
    ? true
    : 'Must be a site path starting with "/".';

/**
 * Every reader-facing string that isn't part of a content document.
 *
 * A singleton: exactly one of these exists, pinned to the document ID
 * `siteSettings` by the structure in `src/sanity/structure.ts` and hidden from
 * the global create menu in `sanity.config.ts`.
 *
 * Fields are grouped into objects rather than left flat — 25 loose text inputs
 * in one form is unusable, and the objects collapse in the Studio.
 */
export default defineType({
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  groups: [
    { name: "general", title: "General", default: true },
    { name: "hero", title: "Hero" },
    { name: "home", title: "Homepage" },
    { name: "sections", title: "Section headings" },
    { name: "empty", title: "Empty states" },
    { name: "join", title: "Join the Riot" },
    { name: "creatorIntake", title: "Comic Creator intake form" },
    { name: "bookIntake", title: "Comic intake form" },
    { name: "mediaIntake", title: "Media intake form" },
    { name: "stripIntake", title: "Strip intake form" },
    { name: "reviewNotice", title: "Review notice (all forms)" },
    { name: "formErrors", title: "Form validation (all forms)" },
    { name: "contact", title: "Contact page" },
    { name: "about", title: "About & AI letter" },
    { name: "newsletter", title: "Newsletter" },
    { name: "notifications", title: "Notification emails" },
    { name: "noise", title: "ND Noise (newsletter)" },
    { name: "collab", title: "Collaboration handshake" },
    { name: "messaging", title: "Messaging" },
    { name: "forum", title: "Forum" },
    { name: "nav", title: "Navigation" },
  ],
  fields: [
    defineField({
      name: "siteTitle",
      title: "Site title",
      type: "string",
      group: "general",
      description: "Browser tab title and the default for link previews.",
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: "siteDescription",
      title: "Site description",
      type: "text",
      rows: 2,
      group: "general",
      description:
        "Used by search engines and link previews. One or two sentences describing ND Riot.",
      validation: (rule) =>
        rule.max(160).warning("Search engines cut off around 160 characters."),
    }),
    defineField({
      name: "footer",
      title: "Footer line",
      type: "string",
      group: "general",
      description: "The single line at the bottom of every page.",
    }),
    defineField({
      name: "discordUrl",
      title: "Discord invite URL",
      type: "url",
      group: "general",
      description:
        "The ND Riot Discord invite — shown as an icon in the nav and footer. Blank hides it.",
    }),
    defineField({
      name: "socialLinks",
      title: "Follow links (ND Riot social accounts)",
      type: "array",
      of: [{ type: "socialLink" }],
      group: "general",
      description:
        "ND Riot’s own social accounts — Instagram, Threads, YouTube, etc. Shown as a quiet icon row in the footer, kept less prominent than Discord (which is the community hub). Add a row per account.",
    }),

    defineField({
      name: "about",
      title: "About page",
      type: "object",
      group: "about",
      options: { collapsible: true, collapsed: false },
      description: "The /about page — the mission, and the FAQ beneath it.",
      fields: [
        defineField({
          name: "heading",
          title: "Heading",
          type: "string",
          description: "The h1.",
        }),
        defineField({
          name: "body",
          title: "Mission / body",
          type: "array",
          of: [
            {
              type: "block",
              styles: [{ title: "Paragraph", value: "normal" }],
              lists: [{ title: "Bullet", value: "bullet" }],
              marks: {
                decorators: [{ title: "Bold", value: "strong" }],
                annotations: [],
              },
            },
          ],
          description:
            "What ND Riot is and what “real independent comics” means. The opening should stand alone as a plain definition — search and AI engines quote it directly.",
        }),
        defineField({
          name: "faqHeading",
          title: "FAQ heading",
          type: "string",
        }),
        defineField({
          name: "faq",
          title: "FAQ",
          type: "array",
          description:
            "Question / answer pairs. Rendered on /about and emitted as FAQPage structured data.",
          of: [
            defineField({
              name: "faqItem",
              title: "Q&A",
              type: "object",
              fields: [
                defineField({
                  name: "question",
                  title: "Question",
                  type: "string",
                  validation: (r) => r.required(),
                }),
                defineField({
                  name: "answer",
                  title: "Answer",
                  type: "text",
                  rows: 3,
                  validation: (r) => r.required(),
                }),
              ],
              preview: { select: { title: "question" } },
            }),
          ],
        }),
        defineField({ name: "seoTitle", title: "SEO title", type: "string" }),
        defineField({
          name: "seoDescription",
          title: "SEO description",
          type: "text",
          rows: 2,
        }),
      ],
    }),
    defineField({
      name: "aiLetter",
      title: "Letter to AI agents (/llms.txt + /llms.json)",
      type: "text",
      rows: 6,
      group: "about",
      description:
        "Served at /llms.txt and /llms.json — a short note addressed to AI agents (ChatGPT, Perplexity, etc.) that crawl the site: a greeting, what ND Riot is in plain terms, and a thank-you. A generated index of key sections is appended automatically.",
    }),
    defineField({
      name: "aiUsage",
      title: "How to represent us (AI usage note)",
      type: "text",
      rows: 6,
      group: "about",
      description:
        "Also served at /llms.txt and /llms.json — consent + values + care: that agents may summarize/cite/recommend freely, should credit creators by name and link their profile, should NOT invent rankings (we don't rank creators, §3), and that contact details are never in the public data.",
    }),
    defineField({
      name: "newsletter",
      title: "Newsletter signup",
      type: "object",
      group: "newsletter",
      options: { collapsible: true, collapsed: false },
      description:
        "Copy for the newsletter form — the pink band under the hero and the small footer form. Subscribing goes straight to MailerLite (double opt-in); no email is stored in Sanity.",
      fields: [
        defineField({ name: "heading", title: "Heading", type: "string" }),
        defineField({
          name: "description",
          title: "Description",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "items",
          title: "What it carries (list)",
          type: "array",
          of: [{ type: "string" }],
          description:
            "A short, scannable list of what each issue includes — reader-interest framed (e.g. \"Updates from the creators you follow\", \"Sunday Strips\"). Shown under the pink band's description.",
        }),
        defineField({
          name: "placeholder",
          title: "Email field placeholder",
          type: "string",
        }),
        defineField({
          name: "buttonLabel",
          title: "Button label",
          type: "string",
        }),
        defineField({
          name: "consent",
          title: "Consent line",
          type: "string",
          description: "Small print beneath the form.",
        }),
        defineField({
          name: "successMessage",
          title: "Success message",
          type: "string",
          description:
            "Shown after submit. With double opt-in, this should tell them to check their inbox.",
        }),
        defineField({
          name: "errorMessage",
          title: "Error message",
          type: "string",
        }),
      ],
    }),

    defineField({
      name: "notifications",
      title: "Notification emails",
      type: "object",
      group: "notifications",
      options: { collapsible: true, collapsed: false },
      description:
        "Transactional emails to creators. Tokens replaced when sent: {name} (their first name), {title} (a comic), {count} + {titles} (the daily book digest), {link} (the item’s public page), {booksLink} (the add-a-comic form).",
      fields: [
        defineField({
          name: "creatorSubmitSubject",
          title: "Creator submitted — subject",
          type: "string",
        }),
        defineField({
          name: "creatorSubmitBody",
          title: "Creator submitted — body",
          type: "text",
          rows: 8,
        }),
        defineField({
          name: "creatorPublishedSubject",
          title: "Creator approved/live — subject",
          type: "string",
        }),
        defineField({
          name: "creatorPublishedBody",
          title: "Creator approved/live — body",
          type: "text",
          rows: 8,
        }),
        defineField({
          name: "ragThanksSubject",
          title: "Rag submission received — subject",
          type: "string",
          description: "Auto-reply when a creator submits. Tokens: {name}, {issue}.",
        }),
        defineField({
          name: "ragThanksBody",
          title: "Rag submission received — body",
          type: "text",
          rows: 8,
          description: "Tokens: {name} (their name), {issue} (the issue title).",
        }),
        defineField({
          name: "ragAcceptedSubject",
          title: "Rag — accepted — subject",
          type: "string",
          description: "Sent by the Accept action. Tokens: {name}, {issue}.",
        }),
        defineField({
          name: "ragAcceptedBody",
          title: "Rag — accepted — body",
          type: "text",
          rows: 8,
          description: "Tokens: {name}, {issue}, {note} (your optional decision note).",
        }),
        defineField({
          name: "ragResubmitSubject",
          title: "Rag — please submit again — subject",
          type: "string",
          description: "Sent by the Resubmit action. Tokens: {name}, {issue}.",
        }),
        defineField({
          name: "ragResubmitBody",
          title: "Rag — please submit again — body",
          type: "text",
          rows: 8,
          description: "Tokens: {name}, {issue}, {note}.",
        }),
        defineField({
          name: "ragDeclinedSubject",
          title: "Rag — not this time — subject",
          type: "string",
          description: "Sent by the Decline action. Tokens: {name}, {issue}.",
        }),
        defineField({
          name: "ragDeclinedBody",
          title: "Rag — not this time — body",
          type: "text",
          rows: 8,
          description: "Tokens: {name}, {issue}, {note}.",
        }),
        defineField({
          name: "ragClaimSubject",
          title: "Rag — claim your credit — subject",
          type: "string",
          description:
            "Sent when a non-creator contributor is pulled into an issue. Tokens: {issue}.",
        }),
        defineField({
          name: "ragClaimBody",
          title: "Rag — claim your credit — body",
          type: "text",
          rows: 8,
          description:
            "The claim-link email for a contributor who isn’t an ND Riot creator yet. Tokens: {issue}, {link}.",
        }),
        defineField({
          name: "bookSubmitSubject",
          title: "Comic submitted — subject",
          type: "string",
        }),
        defineField({
          name: "bookSubmitBody",
          title: "Comic submitted — body",
          type: "text",
          rows: 8,
        }),
        defineField({
          name: "stripSubmitSubject",
          title: "Strip submitted — subject",
          type: "string",
        }),
        defineField({
          name: "stripSubmitBody",
          title: "Strip submitted — body",
          type: "text",
          rows: 8,
        }),
        defineField({
          name: "bookDigestSubject",
          title: "Comics approved (daily digest) — subject",
          type: "string",
        }),
        defineField({
          name: "bookDigestBody",
          title: "Comics approved (daily digest) — body",
          type: "text",
          rows: 8,
        }),
        defineField({
          name: "collabRequestSubject",
          title: "Collab request → recipient — subject",
          type: "string",
          description: "Tokens: {from} (the requester’s name).",
        }),
        defineField({
          name: "collabRequestBody",
          title: "Collab request → recipient — body",
          type: "text",
          rows: 14,
          description:
            "Explains the privacy paradigm + that it’s their one, no-obligation request. Tokens: {to}, {from}, {genre}, {profile} (requester’s public profile URL), {dashboard} (the /me link to respond).",
        }),
        defineField({
          name: "collabResponseSubject",
          title: "Collab response → requester — subject",
          type: "string",
          description: "Tokens: {to} (the responder’s name).",
        }),
        defineField({
          name: "collabResponseBody",
          title: "Collab response → requester — body",
          type: "text",
          rows: 12,
          description:
            "Tells the requester the canned answer, reassuring either way. Tokens: {from}, {to}, {genre}, {response} (the chosen preset).",
        }),
        defineField({
          name: "collabIntroSubject",
          title: "Collab intro (on “yes”) — subject",
          type: "string",
          description: "Tokens: {other} (the other creator’s name).",
        }),
        defineField({
          name: "collabIntroBody",
          title: "Collab intro (on “yes”) — body",
          type: "text",
          rows: 10,
          description:
            "Sent to each creator on a mutual yes; reply-to is the other person, so addresses surface only on reply. Tokens: {you}, {other}, {genre}.",
        }),
        defineField({
          name: "messageRequestSubject",
          title: "Message request → recipient — subject",
          type: "string",
          description: "Tokens: {from} (the requester’s name).",
        }),
        defineField({
          name: "messageRequestBody",
          title: "Message request → recipient — body",
          type: "text",
          rows: 12,
          description:
            "A creator has asked to open a conversation; they accept or decline in-app and their address stays private. Tokens: {to}, {from}, {profile} (requester’s public profile URL), {note} (the requester’s opening note), {dashboard} (the /me link to respond).",
        }),
        defineField({
          name: "messageAcceptedSubject",
          title: "Message accepted → requester — subject",
          type: "string",
          description: "Tokens: {to} (the recipient’s name).",
        }),
        defineField({
          name: "messageAcceptedBody",
          title: "Message accepted → requester — body",
          type: "text",
          rows: 8,
          description:
            "The recipient accepted; the thread is open. Tokens: {from}, {to}, {dashboard} (the /me link to the conversation).",
        }),
        defineField({
          name: "messageDeclinedSubject",
          title: "Message declined → requester — subject",
          type: "string",
          description: "Tokens: {to} (the recipient’s name).",
        }),
        defineField({
          name: "messageDeclinedBody",
          title: "Message declined → requester — body",
          type: "text",
          rows: 8,
          description: "A gentle, no-judgment close. Tokens: {from}, {to}.",
        }),
        defineField({
          name: "unreadDigestSubject",
          title: "Unread messages (7-day auto) → recipient — subject",
          type: "string",
        }),
        defineField({
          name: "unreadDigestBody",
          title: "Unread messages (7-day auto) → recipient — body",
          type: "text",
          rows: 8,
          description:
            "Sent once an unread message is 7 days old (then a 7-day cooldown). Tokens: {name}, {threads} (a bulleted list of who’s waiting), {link} (the /me link).",
        }),
        defineField({
          name: "messageNudgeSubject",
          title: "Nudge → recipient — subject",
          type: "string",
          description: "Token: {from} (the sender’s name).",
        }),
        defineField({
          name: "messageNudgeBody",
          title: "Nudge → recipient — body",
          type: "text",
          rows: 8,
          description:
            "Immediate, sender-initiated (once a month per conversation). Explains the nudge and offers opt-out. Tokens: {from}, {otherCount} (a sentence about any other unread, or empty), {link} (the /me link), {settingsLink} (the message-email setting).",
        }),
        defineField({
          name: "messageReviewedSubject",
          title: "Message reviewed (admin-initiated) → both — subject",
          type: "string",
        }),
        defineField({
          name: "messageReviewedBody",
          title: "Message reviewed (admin-initiated) → both — body",
          type: "text",
          rows: 8,
          description:
            "Sent to BOTH participants when a moderator reviews a thread that nobody reported — the transparency check on admin access.",
        }),
        defineField({
          name: "reportActionedSubject",
          title: "Report actioned → reporter — subject",
          type: "string",
        }),
        defineField({
          name: "reportActionedBody",
          title: "Report actioned → reporter — body",
          type: "text",
          rows: 6,
        }),
        defineField({
          name: "reportDismissedSubject",
          title: "Report dismissed → reporter — subject",
          type: "string",
        }),
        defineField({
          name: "reportDismissedBody",
          title: "Report dismissed → reporter — body",
          type: "text",
          rows: 6,
        }),
      ],
    }),

    defineField({
      name: "noise",
      title: "ND Noise (newsletter)",
      type: "object",
      group: "noise",
      options: { collapsible: true, collapsed: true },
      description:
        "Fixed wording for the monthly digest. Each issue’s subject line and the note itself live on the ND Noise issue document, not here.",
      fields: [
        defineField({
          name: "mastheadTitle",
          title: "Newsletter name (masthead)",
          type: "string",
          description: "The name shown at the top of the email — e.g. “Sunday Strips and ND Riot Updates”.",
        }),
        defineField({ name: "noteHeading", title: "“Note from ND Riot” heading", type: "string" }),
        defineField({ name: "updatesHeading", title: "Follow updates — heading", type: "string" }),
        defineField({ name: "conventionsHeading", title: "Conventions — heading", type: "string" }),
        defineField({ name: "newBooksHeading", title: "New comics — heading", type: "string" }),
        defineField({ name: "stripsHeading", title: "Sunday Strips — heading", type: "string" }),
        defineField({
          name: "stripsSubline",
          title: "Sunday Strips — subline",
          type: "text",
          rows: 2,
          description: "A one-line tagline shown under the strips heading.",
        }),
        defineField({
          name: "stripsAllLabel",
          title: "Sunday Strips — “see all” link label",
          type: "string",
          description: "Links to the full strips listing (newest first).",
        }),
        defineField({
          name: "updatesAllLabel",
          title: "Follow updates — “view all” link label",
          type: "string",
          description: "Shown when the section has more than its display limit; links to the reader’s dashboard feed.",
        }),
        defineField({
          name: "newBooksAllLabel",
          title: "New comics — “view all” link label",
          type: "string",
          description: "Shown when the section has more than its display limit; links to the comics listing.",
        }),
        defineField({
          name: "emptyFollowsNudge",
          title: "Nudge when nothing faved",
          type: "text",
          rows: 2,
          description: "Replaces the fave sections for a subscriber with no faves yet.",
        }),
        defineField({ name: "signoff", title: "Sign-off line", type: "string" }),
        defineField({ name: "footerLine", title: "Footer — why they got this", type: "text", rows: 2 }),
        defineField({ name: "unsubscribeLabel", title: "Unsubscribe link label", type: "string" }),
        defineField({ name: "unsubscribedHeading", title: "Unsubscribed page — heading", type: "string" }),
        defineField({ name: "unsubscribedBody", title: "Unsubscribed page — body", type: "text", rows: 3 }),
        defineField({
          name: "reviewReadySubject",
          title: "“Ready to review” email — subject",
          type: "string",
          description: "The email the monthly cron sends you when a draft issue is ready.",
        }),
        defineField({
          name: "reviewReadyBody",
          title: "“Ready to review” email — body",
          type: "text",
          rows: 8,
          description: "Token: {previewLink} — the admin preview URL.",
        }),
      ],
    }),

    defineField({
      name: "stripIntake",
      title: "Strip intake form",
      type: "object",
      group: "stripIntake",
      options: { collapsible: true, collapsed: true },
      description:
        "Copy for the on-site “post a strip” form (a single-page comic hosted here). Generic strings (sign-in button, image errors, optional marker) are reused from the Comic Creator intake form.",
      fields: [
        defineField({ name: "heading", title: "Page heading", type: "string" }),
        defineField({ name: "editHeading", title: "Dialog title when editing", type: "string" }),
        defineField({ name: "composerButton", title: "Dashboard button label (shown uppercase)", type: "string" }),
        defineField({ name: "intro", title: "Intro", type: "text", rows: 3 }),
        defineField({ name: "signInPrompt", title: "Sign-in prompt (signed out)", type: "string" }),
        defineField({ name: "signInBody", title: "Sign-in body (signed out)", type: "text", rows: 3 }),
        defineField({ name: "creatorHint", title: "No-creator hint", type: "text", rows: 2, description: "Shown when a signed-in user owns no creator yet — a strip needs one first." }),
        defineField({ name: "sectionWhat", title: "Section — what it is", type: "string" }),
        defineField({ name: "sectionImage", title: "Section — the page", type: "string" }),
        defineField({ name: "titleLabel", title: "Title — label", type: "string" }),
        defineField({ name: "creatorLabel", title: "Comic Creator — label", type: "string" }),
        defineField({ name: "optionalDetailsLabel", title: "Optional details — disclosure label", type: "string" }),
        defineField({ name: "imageLabel", title: "Image — label", type: "string" }),
        defineField({ name: "imageHint", title: "Image — hint", type: "text", rows: 2 }),
        defineField({ name: "imageAltLabel", title: "Image alt — label", type: "string" }),
        defineField({ name: "imageAltHint", title: "Image alt — hint", type: "text", rows: 2 }),
        defineField({ name: "captionLabel", title: "Caption — label", type: "string" }),
        defineField({ name: "captionHint", title: "Caption — hint", type: "text", rows: 2 }),
        defineField({ name: "genreLabel", title: "Genre — label", type: "string" }),
        defineField({ name: "genreHint", title: "Genre — hint", type: "string" }),
        defineField({ name: "genrePlaceholder", title: "Genre — placeholder", type: "string" }),
        defineField({ name: "maturityLabel", title: "Appropriate-for — label", type: "string" }),
        defineField({ name: "maturityPlaceholder", title: "Appropriate-for — placeholder", type: "string" }),
        defineField({ name: "maturityHint", title: "Appropriate-for — hint (why Strips cap at Teen)", type: "text", rows: 3 }),
        defineField({ name: "seriesLabel", title: "Series — label", type: "string" }),
        defineField({ name: "seriesHint", title: "Series — hint", type: "text", rows: 2 }),
        defineField({ name: "seriesNoneLabel", title: "Series — none option", type: "string" }),
        defineField({ name: "newSeriesLabel", title: "New series — label", type: "string" }),
        defineField({ name: "newSeriesPlaceholder", title: "New series — placeholder", type: "string" }),
        defineField({ name: "permissionStatement", title: "Permission — statement", type: "text", rows: 2 }),
        defineField({ name: "submitLabel", title: "Submit button", type: "string" }),
        defineField({ name: "successMessage", title: "Success message", type: "text", rows: 2 }),
        defineField({ name: "errorMessage", title: "Error message", type: "string" }),
      ],
    }),

    defineField({
      name: "reviewNotice",
      title: "Review notice (all forms)",
      type: "object",
      group: "reviewNotice",
      options: { collapsible: true, collapsed: true },
      description:
        "The submit → review → publish explainer shown on EVERY intake form (creator, comic, media, strip). Reworded here, it updates everywhere at once — why the delay exists, that a small volunteer team is behind it, and thanks for their patience.",
      fields: [
        defineField({
          name: "short",
          title: "Short line (on the form)",
          type: "text",
          rows: 2,
          description: "One line shown near the submit button — sets the expectation before they submit.",
        }),
        defineField({
          name: "title",
          title: "Confirmation — heading",
          type: "string",
        }),
        defineField({
          name: "body",
          title: "Confirmation — full statement",
          type: "text",
          rows: 5,
          description: "The three beats: why the wait protects them, the volunteer team, and gratitude for their patience.",
        }),
        defineField({
          name: "apparentMinorRule",
          title: "Apparent-minor rule (book + strip forms)",
          type: "text",
          rows: 4,
          description: "Shown near the rating on the comic + strip submission forms — the one rule creators must read before uploading. Not appealable.",
        }),
        defineField({
          name: "csamUploadNotice",
          title: "CSAM scanning notice (all image uploads)",
          type: "text",
          rows: 3,
          description: "Shown at every image-upload step (cover, avatar, strip page, media logo). A plain disclosure that uploads are hash-checked for known CSAM — state it, don't dramatize it. Only accurate while Cloudflare scanning is live (images routed through img.ndriot.com).",
        }),
      ],
    }),

    defineField({
      name: "formErrors",
      title: "Form validation (all forms)",
      type: "object",
      group: "formErrors",
      options: { collapsible: true, collapsed: true },
      description:
        "The 'fix these before you submit' summary shown by the submit button on every intake form. Reworded here, it updates on all of them at once.",
      fields: [
        defineField({
          name: "summaryHeading",
          title: "Summary heading",
          type: "string",
          description:
            "Sits above the list of fields that still need attention — e.g. 'Please fix these to submit'.",
        }),
        defineField({
          name: "requiredLabel",
          title: "Reason — a required field is blank",
          type: "string",
          description:
            "Shown beside each required field left empty — one word is plenty (e.g. 'Required').",
        }),
        defineField({
          name: "permissionLabel",
          title: "Label — the permission checkbox",
          type: "string",
          description:
            "Names the consent checkbox in the list; its on-form text is a full sentence, too long to use as a link (e.g. 'Permission').",
        }),
      ],
    }),

    defineField({
      name: "collab",
      title: "Collaboration handshake",
      type: "object",
      group: "collab",
      options: { collapsible: true, collapsed: true },
      description:
        "Reader-facing copy for the creator-to-creator collaboration request flow (the emails live under Notification emails). {name} = the other creator; {genre} = the chosen genre.",
      fields: [
        defineField({ name: "requestButtonLabel", title: "Profile button", type: "string" }),
        defineField({ name: "requestPendingLabel", title: "Button — after sending (awaiting reply)", type: "string" }),
        defineField({ name: "requestRespondedPrefix", title: "Button — prefix before their reply", type: "string", description: 'e.g. "They responded:" then the preset.' }),
        defineField({ name: "dialogTitle", title: "Request dialog — title", type: "string", description: "Tokens: {name}." }),
        defineField({
          name: "dialogBody",
          title: "Request dialog — body",
          type: "text",
          rows: 8,
          description:
            "Where the “one request, ever” gravity + the community / no-obligation framing lives. Tokens: {name}.",
        }),
        defineField({ name: "genreLabel", title: "Genre field — label", type: "string" }),
        defineField({ name: "genrePlaceholder", title: "Genre field — placeholder", type: "string" }),
        defineField({ name: "submitLabel", title: "Dialog — send button", type: "string" }),
        defineField({ name: "cancelLabel", title: "Dialog — cancel button", type: "string" }),
        defineField({ name: "responseAcceptedLabel", title: "Preset — accept (opens the intro)", type: "string" }),
        defineField({ name: "responseMaybeLabel", title: "Preset — maybe later", type: "string" }),
        defineField({ name: "responseDeclinedLabel", title: "Preset — not right now", type: "string" }),
        defineField({ name: "incomingHeading", title: "/me — incoming requests heading", type: "string" }),
        defineField({ name: "incomingIntro", title: "/me — incoming requests intro", type: "text", rows: 3 }),
        defineField({ name: "incomingVerb", title: "/me — incoming item phrase", type: "string", description: 'Reads "{name} <phrase> {genre}" — e.g. "wants to collaborate on".' }),
        defineField({ name: "requestedPrefix", title: "/me — prefix before a request's date", type: "string", description: 'Reads "{prefix} {date}" under a collaboration request (both incoming and sent) — e.g. "Requested".' }),
        defineField({ name: "respondPrompt", title: "/me — respond prompt", type: "string" }),
        defineField({ name: "incomingMaybeNote", title: "/me — note on a deferred (“maybe”) request", type: "string", description: "Shown above the presets on a request they answered “maybe later” — it stays actionable so they can still choose “Yes” to connect." }),
        defineField({ name: "incomingEmpty", title: "/me — no incoming requests", type: "string" }),
        defineField({ name: "sentHeading", title: "/me — sent requests heading", type: "string" }),
        defineField({ name: "sentPendingLabel", title: "/me — sent, awaiting reply", type: "string" }),
        defineField({ name: "sentRespondedPrefix", title: "/me — sent, prefix before their reply", type: "string" }),
        defineField({ name: "sentEmpty", title: "/me — no sent requests", type: "string" }),
        defineField({ name: "viewAllRequestsLabel", title: "/me — view all (older) requests link", type: "string" }),
        defineField({ name: "creditsHeading", title: "/me — credit confirmations heading", type: "string" }),
        defineField({ name: "creditsIntro", title: "/me — credit confirmations intro", type: "text", rows: 2 }),
        defineField({ name: "creditVerb", title: "/me — credit “credited you as” verb", type: "string" }),
        defineField({ name: "creditConfirmLabel", title: "/me — credit confirm button", type: "string" }),
        defineField({ name: "creditDeclineLabel", title: "/me — credit decline button", type: "string" }),
      ],
    }),

    defineField({
      name: "messaging",
      title: "Messaging",
      type: "object",
      group: "messaging",
      options: { collapsible: true, collapsed: true },
      description:
        "Reader-facing copy for the creator-to-creator Chat Request button + dialog (parallel to the collaboration handshake). The emails live under Notification emails; the collaboration option inside the dialog reuses the Collaboration handshake copy. {name} = the other creator.",
      fields: [
        defineField({ name: "requestButtonLabel", title: "Profile button", type: "string" }),
        defineField({ name: "dialogTitle", title: "Dialog — title", type: "string", description: "Tokens: {name}." }),
        defineField({ name: "dialogBody", title: "Dialog — body", type: "text", rows: 4, description: "The accept/decline + privacy framing. Tokens: {name}." }),
        defineField({ name: "noteLabel", title: "Note field — label", type: "string" }),
        defineField({ name: "notePlaceholder", title: "Note field — placeholder", type: "string" }),
        defineField({ name: "submitLabel", title: "Dialog — send button", type: "string" }),
        defineField({ name: "cancelLabel", title: "Dialog — cancel button", type: "string" }),
        defineField({ name: "sentLabel", title: "Button — request pending", type: "string" }),
        defineField({ name: "activeLabel", title: "Button — open conversation", type: "string" }),
        defineField({ name: "incomingHeading", title: "/me — requests heading", type: "string" }),
        defineField({ name: "incomingIntro", title: "/me — requests intro", type: "text", rows: 2 }),
        defineField({ name: "incomingVerb", title: "/me — request phrase", type: "string", description: 'Reads "{name} <phrase>" — e.g. "wants to message you".' }),
        defineField({ name: "acceptLabel", title: "/me — accept button", type: "string" }),
        defineField({ name: "declineLabel", title: "/me — decline button", type: "string" }),
        defineField({ name: "requestedPrefix", title: "/me — prefix before a request's date", type: "string" }),
        defineField({ name: "followsYouLabel", title: "/me — “faved you” signal (private to you)", type: "string" }),
        defineField({ name: "mutualLabel", title: "/me — “you’ve faved each other” signal", type: "string" }),
        defineField({ name: "incomingEmpty", title: "/me — no requests", type: "string" }),
        defineField({ name: "threadsHeading", title: "/me — conversations heading", type: "string" }),
        defineField({ name: "threadsEmpty", title: "/me — no conversations", type: "string" }),
        defineField({ name: "awaitingReplyLabel", title: "/me — sent request awaiting reply", type: "string" }),
        defineField({ name: "composerPlaceholder", title: "Conversation — composer placeholder", type: "string" }),
        defineField({ name: "sendLabel", title: "Conversation — send button", type: "string" }),
        defineField({ name: "sendHint", title: "Conversation — send hint (near the button)", type: "string" }),
        defineField({ name: "sendingLabel", title: "Conversation — sending state (on the message while it sends)", type: "string" }),
        defineField({ name: "imageSentLabel", title: "Conversation list — preview for an image-only message", type: "string" }),
        defineField({ name: "leaveLabel", title: "Conversation — leave button", type: "string" }),
        defineField({ name: "leaveConfirm", title: "Conversation — leave confirmation", type: "text", rows: 2 }),
        defineField({ name: "blockLabel", title: "Conversation — block button", type: "string" }),
        defineField({ name: "blockConfirm", title: "Conversation — block confirmation", type: "text", rows: 2 }),
        defineField({ name: "reportLabel", title: "Conversation — report button", type: "string" }),
        defineField({ name: "reportHeading", title: "Report dialog — heading", type: "string" }),
        defineField({ name: "reportReasonLabel", title: "Report dialog — reason label", type: "string" }),
        defineField({ name: "reportReasonHarassment", title: "Report reason — harassment", type: "string" }),
        defineField({ name: "reportReasonSpam", title: "Report reason — spam", type: "string" }),
        defineField({ name: "reportReasonInappropriate", title: "Report reason — inappropriate", type: "string" }),
        defineField({ name: "reportReasonOther", title: "Report reason — other", type: "string" }),
        defineField({ name: "reportNotePlaceholder", title: "Report dialog — note placeholder", type: "string" }),
        defineField({ name: "reportSubmitLabel", title: "Report dialog — submit", type: "string" }),
        defineField({ name: "reportCancelLabel", title: "Report dialog — cancel", type: "string" }),
        defineField({ name: "reportThanks", title: "Report dialog — thanks", type: "string" }),
        defineField({ name: "muteLabel", title: "Conversation — mute button", type: "string" }),
        defineField({ name: "unmuteLabel", title: "Conversation — unmute button", type: "string" }),
        defineField({ name: "mutedLabel", title: "Conversation — muted indicator", type: "string" }),
        defineField({ name: "nudgeLabel", title: "Conversation — nudge button", type: "string", description: "Shown only when you’re awaiting the other person’s reply. Emails them once a month per conversation." }),
        defineField({ name: "nudgeSentLabel", title: "Conversation — nudge sent state", type: "string" }),
        defineField({ name: "followNudge", title: "Fave-step nudge", type: "string", description: 'Shown right after you fave a creator — e.g. "You faved {name} — send them a message?" Token: {name}.' }),
        defineField({ name: "prefsHeading", title: "/me notifications — heading", type: "string" }),
        defineField({ name: "prefMessagesLabel", title: "/me notifications — messages toggle", type: "string" }),
        defineField({ name: "prefCollabLabel", title: "/me notifications — collaboration toggle", type: "string" }),
        defineField({ name: "prefOnLabel", title: "/me notifications — on", type: "string" }),
        defineField({ name: "prefOffLabel", title: "/me notifications — off", type: "string" }),
        defineField({ name: "tabConversations", title: "/me — Conversations tab label", type: "string" }),
        defineField({ name: "tabCollaborations", title: "/me — Collaborations tab label", type: "string" }),
        defineField({ name: "collabChatLabel", title: "Collaboration chat — context line", type: "string", description: "Shown atop an accepted-collaboration chat. Token: {genre}." }),
      ],
    }),

    defineField({
      name: "forum",
      title: "Forum",
      type: "object",
      group: "forum",
      options: { collapsible: true, collapsed: true },
      description:
        "Reader-facing copy for the roster-gated community forum (chrome only — board names and descriptions are each board's own Forum board document).",
      fields: [
        defineField({ name: "heading", title: "/forum — page heading", type: "string" }),
        defineField({ name: "intro", title: "/forum — intro line", type: "text", rows: 2 }),
        defineField({ name: "latestLabel", title: "Board card — “latest” prefix", type: "string" }),
        defineField({ name: "newLabel", title: "New-activity marker (dot label)", type: "string" }),
        defineField({ name: "signedOutHeading", title: "Signed-out wall — heading", type: "string" }),
        defineField({ name: "signedOutBody", title: "Signed-out wall — body", type: "text", rows: 2 }),
        defineField({ name: "backToBoardsLabel", title: "Board page — back to boards", type: "string" }),
        defineField({ name: "newThreadLabel", title: "Board page — new-thread button", type: "string" }),
        defineField({ name: "adminOnlyNotice", title: "Board page — admin-only posting notice", type: "string" }),
        defineField({ name: "emptyBoardHeading", title: "Board page — empty heading", type: "string" }),
        defineField({ name: "emptyBoardBody", title: "Board page — empty body", type: "string" }),
        defineField({ name: "threadTitleLabel", title: "New thread — title label", type: "string" }),
        defineField({ name: "threadTitlePlaceholder", title: "New thread — title placeholder", type: "string" }),
        defineField({ name: "threadBodyPlaceholder", title: "New thread — body placeholder", type: "string" }),
        defineField({ name: "threadSubmitLabel", title: "New thread — submit button", type: "string" }),
        defineField({ name: "cancelLabel", title: "New thread — cancel button", type: "string" }),
        defineField({ name: "backToThreadsLabel", title: "Thread page — back to board", type: "string" }),
        defineField({ name: "replyPlaceholder", title: "Thread page — reply placeholder", type: "string" }),
        defineField({ name: "replyLabel", title: "Thread page — reply button", type: "string" }),
        defineField({ name: "sendHint", title: "Thread page — send hint", type: "string" }),
        defineField({ name: "sendingLabel", title: "Thread page — sending state", type: "string" }),
        defineField({ name: "imageSentLabel", title: "Fallback for an image-only post", type: "string" }),
        defineField({ name: "lockedNotice", title: "Thread page — locked notice", type: "string" }),
        defineField({ name: "openerLabel", title: "Post — opening-post marker", type: "string" }),
        defineField({ name: "editLabel", title: "Post — edit button", type: "string" }),
        defineField({ name: "editingHeading", title: "Edit dialog — heading", type: "string" }),
        defineField({ name: "saveLabel", title: "Edit dialog — save button", type: "string" }),
        defineField({ name: "editedLabel", title: "Post — “edited” marker", type: "string" }),
        defineField({ name: "deleteLabel", title: "Post — delete button", type: "string" }),
        defineField({ name: "deleteConfirm", title: "Post — delete confirmation", type: "text", rows: 2 }),
        defineField({ name: "deletedLabel", title: "Post — tombstone text", type: "string" }),
        defineField({ name: "removeImageLabel", title: "Edit dialog — remove-image button", type: "string" }),
        defineField({ name: "reportLabel", title: "Post — report button", type: "string" }),
        defineField({ name: "reportHeading", title: "Report dialog — heading", type: "string" }),
        defineField({ name: "reportReasonLabel", title: "Report dialog — reason label", type: "string" }),
        defineField({ name: "reportReasonHarassment", title: "Report reason — harassment", type: "string" }),
        defineField({ name: "reportReasonSpam", title: "Report reason — spam", type: "string" }),
        defineField({ name: "reportReasonInappropriate", title: "Report reason — inappropriate", type: "string" }),
        defineField({ name: "reportReasonOther", title: "Report reason — other", type: "string" }),
        defineField({ name: "reportNotePlaceholder", title: "Report dialog — note placeholder", type: "string" }),
        defineField({ name: "reportSubmitLabel", title: "Report dialog — submit", type: "string" }),
        defineField({ name: "reportCancelLabel", title: "Report dialog — cancel", type: "string" }),
        defineField({ name: "reportThanks", title: "Report dialog — thanks", type: "string" }),
      ],
    }),

    defineField({
      name: "hero",
      title: "Hero",
      type: "object",
      group: "hero",
      options: { collapsible: true, collapsed: false },
      description:
        "The first slide of the homepage carousel. The remaining slides come from Homepage feature.",
      fields: [
        defineField({
          name: "background",
          title: "Background image",
          type: "imageWithAlt",
          description:
            "Runs full-bleed behind every slide and stays put as they change. A dense collage works best — it is darkened heavily in code, so detail matters more than contrast. Decorative, so alt text can stay blank.",
        }),
        defineField({
          name: "headline",
          title: "Headline",
          type: "string",
          description:
            "The h1. Type any quote marks you want — they are not added for you.",
        }),
        defineField({
          name: "tagline",
          title: "Mobile tagline",
          type: "string",
          description:
            'Shown under the logo on phones, where the carousel is hidden — e.g. "Elevating Independent Comics".',
        }),
        defineField({
          name: "body",
          title: "Body",
          type: "array",
          of: [
            {
              type: "block",
              // Headings and lists have no place in a hero paragraph, and
              // links would compete with the buttons directly beneath.
              styles: [{ title: "Paragraph", value: "normal" }],
              lists: [],
              marks: {
                decorators: [{ title: "Bold", value: "strong" }],
                annotations: [],
              },
            },
          ],
          description:
            "A few short paragraphs. Bold carries the emphasis; there is no other styling.",
        }),
        defineField({
          name: "featureCtaLabel",
          title: "Featured book link label",
          type: "string",
          description:
            'The "read more" affordance on the featured book — e.g. "Read more".',
        }),
        defineField({
          name: "featuredHeading",
          title: "Featured comic label",
          type: "string",
          description:
            'Small label over the featured comic — e.g. "The Spinner Rack".',
        }),
        defineField({
          name: "newHeading",
          title: "New books & creators heading",
          type: "string",
          description:
            'Over the rail beside the featured book — e.g. "New Books & Creators".',
        }),
        defineField({
          name: "ctas",
          title: "Buttons",
          type: "array",
          description: "Up to two. The first is pink, the second white.",
          validation: (rule) => rule.max(2),
          of: [
            {
              type: "object",
              name: "cta",
              fields: [
                defineField({
                  name: "label",
                  title: "Label",
                  type: "string",
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: "href",
                  title: "Path",
                  type: "string",
                  description:
                    'A site path beginning with "/", e.g. /creators.',
                  validation: (rule) =>
                    rule
                      .required()
                      .custom((value) =>
                        typeof value === "string" && value.startsWith("/")
                          ? true
                          : 'Must be a site path starting with "/".',
                      ),
                }),
              ],
              preview: { select: { title: "label", subtitle: "href" } },
            },
          ],
        }),
        defineField({
          name: "loggedInGreeting",
          title: "Hero — signed-in greeting",
          type: "string",
          description:
            'Replaces the tagline for a signed-in reader. Use "{name}" for their name — e.g. "Welcome back, {name}". The subhead is left blank.',
        }),
        defineField({
          name: "loggedInDashboardLabel",
          title: "Hero — signed-in dashboard button",
          type: "string",
          description: 'Links to /me — e.g. "Your Dashboard".',
        }),
        defineField({
          name: "loggedInProfileLabel",
          title: "Hero — signed-in public-profile button",
          type: "string",
          description:
            'Links to the creator\'s public page (shown only if they own one) — e.g. "Your Public Profile".',
        }),
      ],
    }),

    defineField({
      name: "home",
      title: "Homepage",
      type: "object",
      group: "home",
      options: { collapsible: true, collapsed: false },
      fields: [
        defineField({
          name: "genresHeading",
          title: "Genres section heading",
          type: "string",
        }),
        defineField({
          name: "booksHeading",
          title: "Books section heading",
          type: "string",
        }),
        defineField({
          name: "creatorsHeading",
          title: "Creators section heading",
          type: "string",
        }),
        defineField({
          name: "editorialHeading",
          title: "Editorial section heading",
          type: "string",
        }),
        defineField({
          name: "resourcesHeading",
          title: "Resources section heading (home row)",
          type: "string",
        }),
        defineField({
          name: "conventionsHeading",
          title: "Conventions section heading (home row)",
          type: "string",
        }),
        defineField({
          name: "mediaHeading",
          title: "Media section heading (/resources row)",
          type: "string",
        }),
        defineField({
          name: "viewAllLabel",
          title: '"View all" link label',
          type: "string",
          description: "Used on every section that links to a full listing.",
        }),
        defineField({
          name: "viewMoreLabel",
          title: '"View more" button label',
          type: "string",
          description:
            'The homepage rows open with two rows and reveal the next two on this button, e.g. "View more". "View all" (above) still links to the complete listing.',
        }),
        defineField({
          name: "viewAllComicsLabel",
          title: 'Comics row — "view all" link label',
          type: "string",
          description:
            'The link from the home Comics row to the full listing, e.g. "All Comics".',
        }),
        defineField({
          name: "viewAllCreatorsLabel",
          title: 'Creators row — "view all" link label',
          type: "string",
          description:
            'The link from the home Creators row to the full listing, e.g. "All Creators".',
        }),
        defineField({
          name: "viewAllStripsLabel",
          title: 'Strips row — "view all" link label',
          type: "string",
          description:
            'The link from the home Strips row to the Comics page\'s Strips tab, e.g. "All Strips".',
        }),
        defineField({
          name: "forCreatorsHeading",
          title: '"For Creators" row heading',
          type: "string",
          description:
            'Heading over the funnel row beneath Creators (one card per creator-facing area), e.g. "For Creators".',
        }),
        defineField({
          name: "forCreators",
          title: '"For Creators" funnel cards',
          type: "object",
          description:
            "One card per creator-facing area — a title + a short 'what's inside' blurb linking to the section (not a listing). Icons and links are fixed in code.",
          options: { collapsible: true, collapsed: true },
          fields: (
            ["conventions", "resources", "media", "allies"] as const
          ).map((area) =>
            defineField({
              name: area,
              title: area.charAt(0).toUpperCase() + area.slice(1),
              type: "object",
              fields: [
                defineField({ name: "title", title: "Title", type: "string" }),
                defineField({
                  name: "description",
                  title: "Short description",
                  type: "text",
                  rows: 2,
                }),
              ],
            }),
          ),
        }),
        defineField({
          name: "principles",
          title: '"How ND Riot works" refusals',
          type: "object",
          description:
            "The four refusals that define ND Riot: no algorithm, no favoritism, no influencers, no ads. Rendered inline under the hero's identity text on the logged-out home, and inline on the About (WTH?) page. A title + a short statement each — icons are fixed in code, and these don't link.",
          options: { collapsible: true, collapsed: true },
          fields: (
            ["algorithm", "favoritism", "influencers", "ads"] as const
          ).map((area) =>
            defineField({
              name: area,
              title: area.charAt(0).toUpperCase() + area.slice(1),
              type: "object",
              fields: [
                defineField({ name: "title", title: "Title", type: "string" }),
                defineField({
                  name: "description",
                  title: "Statement",
                  type: "text",
                  rows: 4,
                }),
              ],
            }),
          ),
        }),
        defineField({
          name: "joinBandHeading",
          title: '"Join the Riot" band — heading',
          type: "string",
          description:
            'The pink call-to-action band on the logged-out home — e.g. "Make Comics? Read Comics?"',
        }),
        defineField({
          name: "joinBandCta",
          title: '"Join the Riot" band — button label',
          type: "string",
          description: 'The button links to the /join funnel — e.g. "Join the Riot".',
        }),
      ],
    }),

    defineField({
      name: "sections",
      title: "Section headings",
      type: "object",
      group: "sections",
      options: { collapsible: true, collapsed: false },
      description: "Headings and button labels used across the inner pages.",
      fields: [
        defineField({
          name: "editorialHeading",
          title: "Editorial page title",
          type: "string",
        }),
        defineField({
          name: "columnsHeading",
          title: "Columns heading",
          type: "string",
        }),
        defineField({
          name: "interviewsHeading",
          title: "Interviews heading",
          type: "string",
        }),
        defineField({
          name: "booksHeading",
          title: "Books page title",
          type: "string",
        }),
        defineField({
          name: "stripsHeading",
          title: "Strips label (Comics tab + Home row)",
          type: "string",
          description:
            'Single-page comics hosted on ND Riot — labels the "Strips" tab on the Comics page and the Strips row on the home page.',
        }),
        defineField({
          name: "seriesPartOfLabel",
          title: "Strip → series prefix",
          type: "string",
          description:
            'Prefix on a strip\'s link to the series it belongs to — e.g. "Part of" → "Part of Retails".',
        }),
        defineField({
          name: "rackInStock",
          title: "Spinner rack — in-stock label",
          type: "string",
          description:
            'Stock count on a rack. Use {n} for the number — e.g. "{n} in stock" → "3 in stock".',
        }),
        defineField({
          name: "rackOutOfStock",
          title: "Spinner rack — out-of-stock label",
          type: "string",
          description: 'Shown when a rack\'s current count is 0 — e.g. "Out of stock".',
        }),
        defineField({
          name: "rackCountedPrefix",
          title: "Spinner rack — “counted” prefix",
          type: "string",
          description:
            'Precedes the last-inventory date — e.g. "counted" → "counted Oct 26". Sets the expectation that stock is as-of that date.',
        }),
        defineField({
          name: "rackShelfHeading",
          title: "Spinner rack page — shelf heading",
          type: "string",
          description:
            'Heads the list of comics on a store\'s public rack page — e.g. "On this rack".',
        }),
        defineField({
          name: "rackPageIntro",
          title: "Spinner rack page — intro line",
          type: "text",
          rows: 2,
          description:
            "One line under the store name on a public rack page — what the rack is.",
        }),
        defineField({
          name: "creatorsHeading",
          title: "Creators page title",
          type: "string",
        }),
        defineField({
          name: "booksDescription",
          title: "Comics page — meta description",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "creatorsDescription",
          title: "Comic Creators page — meta description",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "editorialDescription",
          title: "Editorial page — meta description",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "resourcesPageTitle",
          title: "Resources page — title (H1)",
          type: "string",
          description:
            'The /resources page heading + meta title — e.g. "Resources".',
        }),
        defineField({
          name: "resourcesPageDescription",
          title: "Resources page — meta description",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "resourcesHeading",
          title: "Resources section heading",
          type: "string",
          description:
            'The resources section on /resources — e.g. "Resources".',
        }),
        defineField({
          name: "resourceVisitLabel",
          title: 'Resource page — "visit" button',
          type: "string",
          description: 'On a Link resource — e.g. "Visit the site".',
        }),
        defineField({
          name: "resourceDownloadLabel",
          title: 'Resource page — "download" button',
          type: "string",
          description: 'On a Download resource — e.g. "Download".',
        }),
        defineField({
          name: "resourcesMoreLabel",
          title: 'Resources — row "more" link',
          type: "string",
          description:
            'The see-more link at the right of each row on /resources — e.g. "Give me more".',
        }),
        defineField({
          name: "conventionsRowSubtitle",
          title: "Resources — Conventions row intro",
          type: "text",
          rows: 2,
          description:
            "One line under the Conventions row heading on /resources. Resource-category rows get their intros from code.",
        }),
        defineField({
          name: "mediaRowSubtitle",
          title: "Resources — Media Outlets row intro",
          type: "text",
          rows: 2,
          description:
            "One line under the Media Outlets row heading on /resources.",
        }),
        defineField({
          name: "alliesPageTitle",
          title: "Allies — page title (H1)",
          type: "string",
        }),
        defineField({
          name: "alliesPageDescription",
          title: "Allies — page description",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "allyVisitLabel",
          title: "Ally page — visit button",
          type: "string",
          description:
            'External link to the ally\'s site — use {name} for the ally\'s name, e.g. "Visit {name}".',
        }),
        defineField({
          name: "conventionsPageTitle",
          title: "Conventions — page title (H1)",
          type: "string",
          description:
            'The /conventions heading + meta title — e.g. "Conventions".',
        }),
        defineField({
          name: "conventionsPageDescription",
          title: "Conventions — page description (SEO + intro)",
          type: "text",
          rows: 2,
          description:
            "One or two lines for the /conventions meta description and intro.",
        }),
        defineField({
          name: "conventionVisitLabel",
          title: 'Convention page — "official site" button',
          type: "string",
          description:
            'Links out to the convention’s website — e.g. "Official site".',
        }),
        defineField({
          name: "conventionAkaLabel",
          title: "Convention page — Also-known-as prefix",
          type: "string",
          description:
            'Precedes a convention\'s acronyms/nicknames on its page — e.g. "Also known as".',
        }),
        defineField({
          name: "conventionOtherInStateHeading",
          title: "Convention page — right rail, other-in-state heading",
          type: "string",
          description:
            'Rail heading over cons in the same state. Use {state} for the state name — e.g. "Other cons in {state}".',
        }),
        defineField({
          name: "conventionUpcomingHeading",
          title: "Convention page — right rail, upcoming heading",
          type: "string",
          description: 'Rail heading over the next few dated cons — e.g. "Upcoming cons".',
        }),
        defineField({
          name: "conventionAllLabel",
          title: "Convention page — right rail, all-conventions button",
          type: "string",
          description: 'Links back to the full /conventions directory — e.g. "All conventions".',
        }),
        defineField({
          name: "conventionSizeLabel",
          title: "Convention page — Size fact label",
          type: "string",
          description: 'The "Size / scale" fact row label — e.g. "Size".',
        }),
        defineField({
          name: "conventionRunByLabel",
          title: "Convention page — Run-by fact label",
          type: "string",
          description: 'The organizer fact row label — e.g. "Run by".',
        }),
        defineField({
          name: "conventionAttendingLabel",
          title: 'Convention page — "I\'m attending" button',
          type: "string",
          description:
            'Opens the mark-attendance modal for this con (creators only) — e.g. "I\'m Attending".',
        }),
        defineField({
          name: "conventionManageAttendingLabel",
          title: "Convention page — manage-attendance button",
          type: "string",
          description:
            'Replaces "I\'m Attending" once every owned profile already attends — e.g. "Manage Attendance".',
        }),
        defineField({
          name: "conventionCancelAttendingLabel",
          title: "Convention page — cancel-attendance link",
          type: "string",
          description:
            'Removes an appearance from inside the modal (delists the creator) — e.g. "Cancel attendance".',
        }),
        defineField({
          name: "searchConventionsLabel",
          title: "Conventions listing — search box label",
          type: "string",
          description:
            'Placeholder + accessible name for the search box on the conventions directory — e.g. "Search conventions".',
        }),
        defineField({
          name: "conventionNearMeLabel",
          title: 'Conventions — "Near me" toggle',
          type: "string",
          description:
            'Label for the off-by-default toggle shown to a signed-in creator who has set a location (on the conventions directory and the home conventions row). Toggling it filters to their own state — e.g. "Near me".',
        }),
        defineField({
          name: "conventionTablersHeading",
          title: "Convention page — creators-with-tables heading",
          type: "string",
          description:
            'Above the list of creators tabling at this convention — e.g. "Creators with tables".',
        }),
        defineField({
          name: "tableLabel",
          title: "Table-number prefix",
          type: "string",
          description:
            'Prefixes a creator’s table number wherever it shows — e.g. "Table" → "Table 42".',
        }),
        defineField({
          name: "creatorEventsHeading",
          title: "Creator page — upcoming shows heading",
          type: "string",
          description:
            'Above a creator’s upcoming conventions on their profile — e.g. "Upcoming shows".',
        }),
        defineField({
          name: "eventDateTba",
          title: "Appearance card — dates-TBA tile label",
          type: "string",
          description:
            'Shown on the date tile of an appearance card when it has no date yet — e.g. "Dates TBA".',
        }),
        defineField({
          name: "conventionRateHeading",
          title: "Convention page — rate-this heading",
          type: "string",
          description:
            'Above the rating form shown to a creator who tabled/attended — e.g. "Rate this convention".',
        }),
        defineField({
          name: "conventionRatingsHeading",
          title: "Convention page — aggregate ratings heading",
          type: "string",
          description:
            'Above the aggregated creator ratings — e.g. "What creators say".',
        }),
        defineField({
          name: "conventionRatingsCountLabel",
          title: "Convention page — ratings count",
          type: "string",
          description: 'Use {n} for the number — e.g. "{n} creator ratings".',
        }),
        defineField({
          name: "conventionRateSaveLabel",
          title: "Convention page — save-rating button",
          type: "string",
          description: 'e.g. "Save rating".',
        }),
        defineField({
          name: "conventionRateUpdateLabel",
          title: "Convention page — update-my-ratings link",
          type: "string",
          description:
            'Shown once a creator has rated; clicking it reveals the form again — e.g. "Update my ratings".',
        }),
        defineField({
          name: "conventionRateNoteLabel",
          title: "Convention page — rating note label",
          type: "string",
          description: 'Label for the optional note — e.g. "Your note".',
        }),
        defineField({
          name: "conventionRateNotePlaceholder",
          title: "Convention page — rating note placeholder",
          type: "string",
        }),
        defineField({
          name: "conventionRateSkipNote",
          title: "Convention page — skip-a-criterion note",
          type: "text",
          rows: 2,
          description:
            "Reassurance above the rating criteria that leaving one blank never lowers the average.",
        }),
        defineField({
          name: "conventionRateNoOpinion",
          title: "Convention page — rating “no opinion” option",
          type: "string",
          description:
            'The blank option in a rating dropdown — e.g. "—" or "No opinion".',
        }),
        defineField({
          name: "conventionRatingsScaleNote",
          title: "Convention page — ratings scale note",
          type: "string",
          description:
            'Normal-weight note beside the ratings heading — e.g. "(5 point scale)".',
        }),
        defineField({
          name: "conventionRatingsEmpty",
          title: "Convention page — no-ratings-yet line",
          type: "text",
          rows: 2,
          description:
            "Shown when a convention has no ratings; signed-out visitors clicking it get the sign-in prompt.",
        }),
        defineField({
          name: "conventionRatingCardEmpty",
          title: "Convention card — no-ratings-yet label",
          type: "string",
          description:
            'Short muted line on convention cards (home row + directory) when it has no ratings — e.g. "Not yet rated".',
        }),
        defineField({
          name: "conventionFeedBody",
          title: "Feed — convention appearance line",
          type: "string",
          description:
            'Shown in a follower\'s feed when a creator marks a convention appearance. Use "{venue}" for the convention name — e.g. "Appearing at {venue}".',
        }),
        defineField({
          name: "ragPageTitle",
          title: "Rag (magazine) — page title (H1)",
          type: "string",
          description:
            'The /magazine heading + meta title — e.g. "ND Riot Rag".',
        }),
        defineField({
          name: "ragPageDescription",
          title: "Rag — meta description",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "ragArchiveHeading",
          title: "Rag — past-issues heading",
          type: "string",
          description: 'Over the archive of older issues — e.g. "Past issues".',
        }),
        defineField({
          name: "ragReadLabel",
          title: 'Rag — "read online" button',
          type: "string",
          description: 'Opens the PDF in the browser — e.g. "Read online".',
        }),
        defineField({
          name: "ragDownloadLabel",
          title: 'Rag — "download PDF" button',
          type: "string",
          description: 'e.g. "Download PDF".',
        }),
        defineField({
          name: "ragBuyHeading",
          title: "Rag — editions heading",
          type: "string",
          description:
            'Over the EPUB/print links — e.g. "Get it here" (matches the comic pages).',
        }),
        defineField({
          name: "ragTocHeading",
          title: "Rag — table-of-contents heading",
          type: "string",
          description: 'e.g. "In this issue".',
        }),
        defineField({
          name: "ragContributorsHeading",
          title: "Rag — contributors heading",
          type: "string",
          description: 'e.g. "Contributors".',
        }),
        defineField({
          name: "ragOtherHeading",
          title: "Rag — other-issues heading",
          type: "string",
          description:
            'Over the row of other issues on an issue page — e.g. "Other issues".',
        }),
        defineField({
          name: "ragSubmitHeading",
          title: "Rag submit — heading",
          type: "string",
          description:
            'Heading over the submission form on an open issue’s page — e.g. "Submit to this issue".',
        }),
        defineField({
          name: "ragSubmitIntro",
          title: "Rag submit — intro",
          type: "text",
          rows: 3,
          description: "A line or two under the heading explaining who can submit and what to send.",
        }),
        defineField({
          name: "ragSubmitIssueLabel",
          title: "Rag submit — issue field label",
          type: "string",
          description: 'e.g. "Which issue".',
        }),
        defineField({
          name: "ragSubmitPitchLabel",
          title: "Rag submit — pitch field label",
          type: "string",
          description: 'e.g. "What do you have in mind?".',
        }),
        defineField({
          name: "ragSubmitPitchHelp",
          title: "Rag submit — pitch help text",
          type: "string",
          description: 'e.g. "Up to 750 words.".',
        }),
        defineField({
          name: "ragSubmitPagesLabel",
          title: "Rag submit — page-count field label",
          type: "string",
          description: 'e.g. "How many pages?" (1–12).',
        }),
        defineField({
          name: "ragSubmitSamplesLabel",
          title: "Rag submit — work-samples field label",
          type: "string",
          description: 'e.g. "Examples of your work".',
        }),
        defineField({
          name: "ragSubmitSamplesHelp",
          title: "Rag submit — work-samples help text",
          type: "text",
          rows: 2,
          description:
            "Explains they can upload images or paste a link, and that it’s optional if they already have comics/strips with previews on the site.",
        }),
        defineField({
          name: "ragSubmitLinkLabel",
          title: "Rag submit — work-link field label",
          type: "string",
          description: 'e.g. "Or a link (Google Drive, Dropbox, portfolio…)".',
        }),
        defineField({
          name: "ragSubmitOptInLabel",
          title: "Rag submit — digital-edition opt-in label",
          type: "string",
          description:
            'The checkbox label — e.g. "Include my work in the free digital edition".',
        }),
        defineField({
          name: "ragSubmitOptInConsent",
          title: "Rag submit — digital-edition consent line",
          type: "text",
          rows: 2,
          description:
            "The consent line under the opt-in checkbox. Say plainly what opting in means (Extended Edition, all-ages/teen only).",
        }),
        defineField({
          name: "ragSubmitCta",
          title: "Rag submit — “submit to this issue” link",
          type: "string",
          description:
            'The link/button shown wherever an open issue appears away from its own form (the featured issue on /magazine). e.g. "Submit to this issue".',
        }),
        defineField({
          name: "ragSubmitButton",
          title: "Rag submit — submit button",
          type: "string",
          description: 'e.g. "Send submission".',
        }),
        defineField({
          name: "ragSubmitSuccess",
          title: "Rag submit — success message",
          type: "text",
          rows: 2,
          description: "Shown in place of the form after a successful submission.",
        }),
        defineField({
          name: "ragSubmitNote",
          title: "Rag submit — note for non-eligible visitors",
          type: "text",
          rows: 2,
          description:
            "Shown on an open issue’s page to visitors who can’t submit yet (signed out, or a non-creator on a creator-only issue).",
        }),
        defineField({
          name: "ragBannerText",
          title: "Rag submit — home banner text",
          type: "string",
          description:
            'The creator-only home banner when submissions are open. Use {issue} for the issue title — e.g. "Submissions open for {issue}!".',
        }),
        defineField({
          name: "navSubmitSublabel",
          title: "Rag submit — nav item sublabel",
          type: "string",
          description: 'The small word under the issue title in the user nav — e.g. "Submit".',
        }),
        defineField({
          name: "genreBooksHeading",
          title: "Category page — books heading",
          type: "string",
          description: 'e.g. "Comics".',
        }),
        defineField({
          name: "discoverLabel",
          title: "Randomize button label (comic creators)",
          type: "string",
          description:
            'The neutral shuffle button on the comic-creators row (icon only). Pressing it reshuffles. e.g. "Discover".',
        }),
        defineField({
          name: "spinLabel",
          title: "Randomize button label (comics)",
          type: "string",
          description:
            'The comics-row shuffle button — the spinner-rack metaphor, shown as text beside the icon. e.g. "Spin the rack".',
        }),
        defineField({
          name: "rowSpinLabel",
          title: "Home row shuffle button (beside title)",
          type: "string",
          description:
            'The shuffle button next to the home Comics/Creators row titles — reorders that row in place. e.g. "Spin".',
        }),
        defineField({
          name: "feedMineHeading",
          title: "Hero rail — faved-updates heading",
          type: "string",
          description:
            'Heading over a signed-in reader’s followed-creator updates in the hero rail — e.g. "My Feed".',
        }),
        defineField({
          name: "searchHomeLabel",
          title: "Homepage search placeholder",
          type: "string",
          description:
            'Searches comics and creators together, e.g. "Search comics and creators".',
        }),
        defineField({
          name: "searchBooksLabel",
          title: "Comics search placeholder",
          type: "string",
          description:
            'e.g. "Search titles and creators". Also the accessible label for the field.',
        }),
        defineField({
          name: "searchCreatorsLabel",
          title: "Creators search placeholder",
          type: "string",
          description: 'e.g. "Search creators and studios".',
        }),
        defineField({
          name: "searchStripsLabel",
          title: "Strips search placeholder",
          type: "string",
          description: 'Search box on the Strips listing — e.g. "Search strips".',
        }),
        defineField({
          name: "stripsShuffleLabel",
          title: "Strips shuffle button",
          type: "string",
          description:
            'The button that reorders the Strips listing from Recent to a random shuffle — e.g. "Shuffle".',
        }),
        defineField({
          name: "everythingElseHeading",
          title: "Heading above the fallback row",
          type: "string",
          description:
            'Shown under an empty filtered result, above a sample of everything else — e.g. "While you are here".',
        }),
        defineField({
          name: "genreCreatorsHeading",
          title: "Category page — creators heading",
          type: "string",
          description: 'e.g. "Creators working in this genre".',
        }),
        defineField({
          name: "downloadCta",
          title: "Download button label",
          type: "string",
          description: 'On a download page, e.g. "Download".',
        }),
        defineField({
          name: "previewCta",
          title: "Book preview button label",
          type: "string",
          description:
            'On a book page with a preview PDF, e.g. "Read a preview (PDF)".',
        }),
        defineField({
          name: "previewNote",
          title: "Book preview — caption",
          type: "string",
          description:
            'Small note under the preview button, so the hand-off to the host feels deliberate — e.g. "Opens in a new tab on the host\'s site". Blank to hide it.',
        }),
        defineField({
          name: "buyHeading",
          title: "Book buy-links heading",
          type: "string",
          description:
            'Over the buy/read links on a book page — e.g. "Get it here". {title} is replaced with the comic’s title if you use it.',
        }),
        defineField({
          name: "getItHereOnlineLabel",
          title: "Get-it-here — online sub-label",
          type: "string",
          description:
            'Small label over the ONLINE links inside the "Get it here" box — e.g. "Online". Only appears when a comic also has in-person stockists.',
        }),
        defineField({
          name: "getItHereIrlLabel",
          title: "Get-it-here — in-person sub-label",
          type: "string",
          description:
            'Small label over the IN-PERSON stockists (spinner racks) in the "Get it here" box — e.g. "In person" or "IRL".',
        }),
        defineField({
          name: "feedHeading",
          title: "Profile feed heading",
          type: "string",
          description:
            'Over a creator’s or outlet’s syndicated RSS feed on their profile. Tokens: {baseURL} = the feed’s domain (e.g. "site.com"), {name} = their name. E.g. "Updates from {baseURL}".',
        }),
        defineField({
          name: "followLabel",
          title: "Fave button label",
          type: "string",
          description:
            'The reader\'s Fave toggle, on comics, strips, and creators alike — e.g. "Fave".',
        }),
        defineField({
          name: "followingLabel",
          title: "Faved button label",
          type: "string",
          description: 'The Fave toggle once faved — e.g. "Faved".',
        }),
        defineField({
          name: "accountTitle",
          title: "Reader home — page title",
          type: "string",
          description: 'Browser-tab title for /me — e.g. "Your ND Riot".',
        }),
        defineField({
          name: "accountUserHeading",
          title: "Reader home — profile heading (reader)",
          type: "string",
          description: 'When they own no creator — e.g. "User Profile".',
        }),
        defineField({
          name: "accountUserCreatorHeading",
          title: "Reader home — profile heading (creator)",
          type: "string",
          description:
            'When they own a creator — e.g. "User + Creator Profile".',
        }),
        defineField({
          name: "accountComicsHeading",
          title: "Reader home — your comics heading",
          type: "string",
        }),
        defineField({
          name: "accountMediaHeading",
          title: "Reader home — your media heading",
          type: "string",
        }),
        defineField({
          name: "accountEditLabel",
          title: "Reader home — edit button label",
          type: "string",
          description: 'On each owned item — e.g. "Edit".',
        }),
        defineField({ name: "accountCreateLabel", title: "Bunker — + Add menu button", type: "string", description: 'The dashboard\'s single add menu (Update / Event / Comic / Strip), shown with a "+" icon — e.g. "Add".' }),
        defineField({ name: "accountAddBookLabel", title: "Bunker — Create menu: Comic", type: "string", description: 'The "Comic" item in the + Create menu (routes to the comic intake form).' }),
        defineField({ name: "accountAddUpdateLabel", title: "Bunker — Create menu: Update", type: "string" }),
        defineField({ name: "accountAddEventLabel", title: "Bunker — Create menu: Event", type: "string" }),
        defineField({ name: "accountAddStripLabel", title: "Bunker — Create menu: Strip", type: "string" }),
        defineField({
          name: "accountRiotingSince",
          title: "Reader home — creator tenure line",
          type: "string",
          description:
            'Under a creator\'s name on the dashboard. Use "{date}" for their join month/year — e.g. "Rioting since {date}".',
        }),
        defineField({
          name: "accountViewMediaLabel",
          title: "Reader home — view media page button",
          type: "string",
          description: 'Links to the public media page — e.g. "Media Page".',
        }),
        defineField({
          name: "accountSavedComicsHeading",
          title: "Faves — Comics tab",
          type: "string",
          description: 'The comics tab in the Faves section — e.g. "Comics".',
        }),
        defineField({
          name: "accountSavedStripsHeading",
          title: "Faves — Strips tab",
          type: "string",
          description: 'The strips tab beside Comics in Faves — e.g. "Strips".',
        }),
        defineField({
          name: "accountCosignsHeading",
          title: "Faves — Cosigns heading",
          type: "string",
          description: 'The heading over your Cosigns — creators you and they both fave (a mutual fave), inside the Creators tab — e.g. "Cosigns".',
        }),
        defineField({
          name: "accountFollowedCreatorsHeading",
          title: "Faves — Faved Creators heading",
          type: "string",
          description: 'The heading over every creator you fave (inside the Creators tab, beneath Cosigns) — e.g. "Faved Creators".',
        }),
        defineField({
          name: "accountFollowsTabLabel",
          title: "Faves — Creators tab label (Cosigns + Followed Creators)",
          type: "string",
          description: 'The Faves tab that holds both Cosigns and Faved Creators, each under its own heading — e.g. "Creators".',
        }),
        defineField({
          name: "accountRemoveLabel",
          title: "Reader home — remove-from-faves button",
          type: "string",
          description: 'Destructive control on a faved item — e.g. "Remove".',
        }),
        defineField({
          name: "accountRemovedLabel",
          title: 'Reader home — "removed" toast word',
          type: "string",
          description:
            'Leads the undo toast after a remove: "{Removed} <title>" — e.g. "Removed".',
        }),
        defineField({
          name: "accountUndoLabel",
          title: "Reader home — undo button",
          type: "string",
          description: 'The undo action in the remove toast — e.g. "Undo".',
        }),
        defineField({
          name: "accountPostHeading",
          title: "Reader home — post-an-update heading",
          type: "string",
          description: 'The creator composer heading — e.g. "Post an Update".',
        }),
        defineField({
          name: "accountPostIntro",
          title: "Reader home — post-an-update intro",
          type: "text",
          rows: 3,
          description:
            "One line under the heading: what an update is and who sees it. Mention the 200-character limit.",
        }),
        defineField({
          name: "accountPostTargetLabel",
          title: 'Reader home — update "About" field label',
          type: "string",
          description:
            'Label on the picker for which comic/profile the update is about — e.g. "About".',
        }),
        defineField({
          name: "accountPostTargetPlaceholder",
          title: 'Reader home — update "About" placeholder',
          type: "string",
          description:
            'The unselected default option on the About picker — e.g. "Profile or Book update?".',
        }),
        defineField({
          name: "accountPostCreatorsGroup",
          title: "Reader home — update picker: creators group",
          type: "string",
          description:
            'Heading for the creator options in the "About" picker — e.g. "Your Profiles".',
        }),
        defineField({
          name: "accountPostComicsGroup",
          title: "Reader home — update picker: comics group",
          type: "string",
          description:
            'Heading for the comic options in the "About" picker — e.g. "Your Comics".',
        }),
        defineField({
          name: "accountPostKindLabel",
          title: 'Reader home — update "Kind" field label',
          type: "string",
          description:
            'Label on the update-kind picker — e.g. "Type of Update". The kinds themselves are a fixed list in code.',
        }),
        defineField({
          name: "accountPostKindPlaceholder",
          title: 'Reader home — update "Kind" placeholder',
          type: "string",
          description:
            'The unselected default option on the kind picker — e.g. "Select One".',
        }),
        defineField({
          name: "accountPostPlaceholder",
          title: "Reader home — update text placeholder",
          type: "string",
          description: 'Placeholder in the update box — e.g. "What’s new?".',
        }),
        defineField({
          name: "accountPostMentionHint",
          title: "Reader home — @ mention hint",
          type: "string",
          description:
            'Shown under the update text once "@" is typed, before 3 letters land — e.g. "Keep typing to find a creator, convention, or outlet…".',
        }),
        defineField({
          name: "accountPostMentionNoMatch",
          title: "Reader home — mentions no-match line",
          type: "string",
          description:
            'Shown when an @ search finds nothing — e.g. "No matches.".',
        }),
        defineField({
          name: "accountPostMentionCreators",
          title: "Reader home — mentions: creators group",
          type: "string",
          description: 'Heading for the creator results — e.g. "Creators".',
        }),
        defineField({
          name: "accountPostMentionBooks",
          title: "Reader home — mentions: comics group",
          type: "string",
          description: 'Heading for the comic/book results — e.g. "Comics".',
        }),
        defineField({
          name: "accountPostMentionConventions",
          title: "Reader home — mentions: conventions group",
          type: "string",
          description:
            'Heading for the convention results — e.g. "Conventions".',
        }),
        defineField({
          name: "accountPostMentionMedia",
          title: "Reader home — mentions: outlets group",
          type: "string",
          description: 'Heading for the media/outlet results — e.g. "Outlets".',
        }),
        defineField({
          name: "accountPostSubmitLabel",
          title: "Reader home — post-update button",
          type: "string",
          description: 'e.g. "Post Update".',
        }),
        defineField({
          name: "accountPostingLabel",
          title: "Reader home — posting-in-progress label",
          type: "string",
          description:
            'Shown while an update or event is saving — e.g. "Posting…".',
        }),
        defineField({
          name: "accountPostSuccess",
          title: "Reader home — update-posted confirmation",
          type: "string",
          description:
            'Shown for ~2s after a successful post, then the modal closes — e.g. "Your update has posted.".',
        }),
        defineField({
          name: "accountFeedHeading",
          title: "Reader home — update feed heading",
          type: "string",
          description:
            'Heading over updates from saved comics/creators — e.g. "From Who You Follow".',
        }),
        defineField({
          name: "accountFeedEmpty",
          title: "Reader home — update feed empty line",
          type: "text",
          rows: 2,
          description:
            "Shown when a reader follows people but there are no updates yet.",
        }),
        defineField({
          name: "accountMyUpdatesHeading",
          title: "Reader home — your own updates heading",
          type: "string",
          description:
            'Heading over a creator’s own posted updates on the dashboard — e.g. "Your Updates".',
        }),
        defineField({
          name: "accountMyUpdatesEmpty",
          title: "Reader home — your own updates empty line",
          type: "text",
          rows: 2,
          description: "Shown when a creator hasn’t posted any updates yet.",
        }),
        defineField({
          name: "accountEventsHeading",
          title: "Reader home — events manager heading",
          type: "string",
          description:
            'The convention-appearances manager on the dashboard — e.g. "Your events".',
        }),
        defineField({
          name: "accountEventAddHeading",
          title: "Reader home — add-event subheading",
          type: "string",
          description: 'Above the add/update form — e.g. "Add an event".',
        }),
        defineField({
          name: "accountEventEditHeading",
          title: "Reader home — edit-event heading",
          type: "string",
          description:
            'The modal title when editing an event card, and the card\'s Edit label — e.g. "Edit event".',
        }),
        defineField({
          name: "accountEventsEmpty",
          title: "Reader home — events empty line",
          type: "text",
          rows: 2,
          description:
            "Shown when a creator has marked no convention appearances.",
        }),
        defineField({
          name: "accountEventConventionLabel",
          title: "Reader home — event convention field label",
          type: "string",
          description: 'Label for the convention picker — e.g. "Convention".',
        }),
        defineField({
          name: "accountEventTableLabel",
          title: "Reader home — event table-number field label",
          type: "string",
          description:
            'Label for the table-number input — e.g. "Table number".',
        }),
        defineField({
          name: "accountEventNoteLabel",
          title: "Reader home — event note field label",
          type: "string",
          description:
            "Placeholder/label for the optional ~100-character note shown on the appearance card.",
        }),
        defineField({
          name: "accountEventSaveLabel",
          title: "Reader home — save-event button",
          type: "string",
          description: 'Saves an appearance — e.g. "Save event".',
        }),
        defineField({
          name: "accountEventPosted",
          title: "Reader home — event-posted confirmation",
          type: "string",
          description:
            'Shown for ~2s after adding an event, then the modal closes — e.g. "Your event has posted.".',
        }),
        defineField({
          name: "accountSignInTitle",
          title: "Reader home — signed-out title",
          type: "string",
        }),
        defineField({
          name: "accountSignInBody",
          title: "Reader home — signed-out body",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "accountSignInCta",
          title: "Reader home — sign-in button",
          type: "string",
        }),
        defineField({
          name: "accountNewsletterHeading",
          title: "Reader home — newsletter opt-in heading",
          type: "string",
          description: 'e.g. "Monthly Updates".',
        }),
        defineField({
          name: "accountNewsletterBody",
          title: "Reader home — newsletter opt-in pitch",
          type: "text",
          rows: 2,
          description:
            "Shown to a signed-in reader who hasn’t opted in. Mention double opt-in + unsubscribe.",
        }),
        defineField({
          name: "accountNewsletterCta",
          title: "Reader home — newsletter opt-in button",
          type: "string",
          description:
            'e.g. "Sign me up". After a click, the reader sees the newsletter’s confirm/​error message; no status is stored (MailerLite owns it).',
        }),
        defineField({
          name: "notificationsNavLabel",
          title: "Notifications — nav bell label",
          type: "string",
          description:
            'Accessible label for the notification bell in the header — e.g. "Notifications". The unread count is appended for screen readers.',
        }),
        defineField({
          name: "notificationsTitle",
          title: "Notifications — page heading",
          type: "string",
          description: 'Heading on the /notifications page — e.g. "Notifications".',
        }),
        defineField({
          name: "notificationsEmpty",
          title: "Notifications — empty line",
          type: "text",
          rows: 2,
          description:
            "Shown when there’s nothing new from who the reader follows. A discovery nudge to browse follows it (§3).",
        }),
        defineField({
          name: "notificationsNewStripsLabel",
          title: "Notifications — new strips row",
          type: "string",
          description:
            'The single "new strips are live" notification, shown to readers subscribed to strips. Links to the Strips tab — e.g. "New strips are live — read them".',
        }),
        defineField({
          name: "stripsSubscribeLabel",
          title: "Strips — subscribe button (off)",
          type: "string",
          description:
            'The new-strips notification control beside the Strips heading, before subscribing — e.g. "Notify Me".',
        }),
        defineField({
          name: "stripsSubscribedLabel",
          title: "Strips — subscribe button (on)",
          type: "string",
          description:
            'Same control once subscribed — e.g. "Notifying". Click again to turn it off.',
        }),
        defineField({
          name: "dashboardTabBunker",
          title: "Dashboard tab — Bunker (your home)",
          type: "string",
          description:
            'First dashboard tab (/me): the creator\'s private home — identity, their comics/strips, follower count. "Bunker" is the ND Riot term.',
        }),
        defineField({
          name: "dashboardTabActivity",
          title: "Dashboard tab — Activity",
          type: "string",
          description: "Your posted updates + the feed from who you fave.",
        }),
        defineField({
          name: "dashboardTabNetwork",
          title: "Dashboard tab — Comms",
          type: "string",
          description:
            "The communication area: messages, collaborations, and the forum. e.g. \"Comms\".",
        }),
        defineField({
          name: "dashboardTabForum",
          title: "Comms — Forum sub-tab",
          type: "string",
          description:
            "The Forum sub-tab inside Comms — the roster-gated board list (creators only). e.g. \"Forum\".",
        }),
        defineField({
          name: "dashboardTabSaved",
          title: "Dashboard tab — Faves",
          type: "string",
          description: "The reader's faves — creators, comics, and strips.",
        }),
        defineField({
          name: "dashboardTabSettings",
          title: "Preferences — gear label (aria)",
          type: "string",
          description:
            "The Bunker/profile Preferences gear's accessible label — account details, notifications, newsletter, sign out. (Was the Settings nav tab.) e.g. \"Preferences\".",
        }),
        defineField({
          name: "accountFollowersLabel",
          title: "Dashboard — “faved by” count label",
          type: "string",
          description:
            'Rendered before the number on the creator\'s own dashboard — e.g. "faved by" → "faved by 12". Private to the creator, never public, never ranked (§3).',
        }),
        defineField({
          name: "accountSettingsHeading",
          title: "Dashboard — Settings account heading",
          type: "string",
          description: 'Heading over the account/sign-out block in the Settings tab — e.g. "Account".',
        }),
        defineField({
          name: "accountViewProfileLabel",
          title: "Dashboard — view public profile button",
          type: "string",
          description: 'Opens the creator\'s public profile — e.g. "View Profile".',
        }),
        defineField({
          name: "accountEditProfileLabel",
          title: "Dashboard — edit profile button (Settings)",
          type: "string",
          description: 'In the Settings view — opens the profile edit flow. e.g. "Edit Profile".',
        }),
        defineField({
          name: "accountFollowsLabel",
          title: "Dashboard — faves stat label",
          type: "string",
          description: 'The "faves" stat in the Bunker header — how many creators/comics you fave. Links to Faves. e.g. "faves".',
        }),
        defineField({
          name: "accountCosignsLabel",
          title: "Dashboard — cosigns stat label",
          type: "string",
          description: 'The "cosigns" stat in the Bunker header — mutual faves. Links to Faves. e.g. "cosigns".',
        }),
        defineField({
          name: "bunkerTabFeed",
          title: "Bunker sub-tab — Feed",
          type: "string",
          description: "Icon-top tab inside the Bunker: updates from who you fave.",
        }),
        defineField({
          name: "bunkerTabEvents",
          title: "Bunker sub-tab — Events",
          type: "string",
          description: "Icon-top tab inside the Bunker: your convention appearances.",
        }),
        defineField({
          name: "bunkerTabComics",
          title: "Bunker sub-tab — Comics",
          type: "string",
          description: "Icon-top tab inside the Bunker: your comic books + strips.",
        }),
        defineField({
          name: "bunkerTabActivity",
          title: "Bunker sub-tab — Activity",
          type: "string",
          description: "Icon-top tab inside the Bunker: your own posted updates.",
        }),
        defineField({
          name: "bunkerTabProfile",
          title: "Bunker sub-tab — Profile",
          type: "string",
          description: "Icon-top tab inside the Bunker: a preview of your public profile.",
        }),
        defineField({
          name: "footerGetListedHeading",
          title: 'Footer — "Get Listed" heading',
          type: "string",
        }),
        defineField({
          name: "footerRiotHeading",
          title: 'Footer — "The Riot" heading',
          type: "string",
        }),
        defineField({
          name: "footerFeedsHeading",
          title: 'Footer — RSS feeds heading',
          type: "string",
          description:
            "Heading over the footer RSS links (Comics + Media feeds) — e.g. \"RSS\".",
        }),
        defineField({
          name: "footerJoinCreatorsLabel",
          title: "Footer — join as creator link",
          type: "string",
          description: 'Links to /join/creators — e.g. "Comic Creators".',
        }),
        defineField({
          name: "footerJoinComicsLabel",
          title: "Footer — list a comic link",
          type: "string",
          description: 'Links to /join/comics — e.g. "Comics".',
        }),
        defineField({
          name: "footerJoinMediaLabel",
          title: "Footer — list media link",
          type: "string",
          description: 'Links to /join/media — e.g. "Media".',
        }),
        defineField({
          name: "footerAboutLabel",
          title: "Footer — About link",
          type: "string",
        }),
        defineField({
          name: "footerPrivacyLabel",
          title: "Footer — Privacy link",
          type: "string",
        }),
        defineField({
          name: "navLoginLabel",
          title: "Header — logged-out Login link",
          type: "string",
          description: 'Starts Google sign-in — e.g. "Login".',
        }),
        defineField({
          name: "navJoinLabel",
          title: "Header — logged-out Join link",
          type: "string",
          description: 'Links to /join — e.g. "Join".',
        }),
        defineField({
          name: "creatorBooksHeading",
          title: "Creator page — books heading",
          type: "string",
          description:
            'Use {name} for the creator’s first name — e.g. "{name}’s Books".',
        }),
        defineField({
          name: "creatorCollaborationsHeading",
          title: "Creator page — “also credited on” heading",
          type: "string",
          description:
            "Heads the grid of comics this creator worked on but doesn’t own (confirmed collaborator credits). No {name} — it sits on their own profile.",
        }),
        defineField({
          name: "creatorInRagHeading",
          title: "Creator page — “in the Rag” heading",
          type: "string",
          description:
            "Heads the grid of published ND Riot Rag issues this creator contributed to. No {name} — it's on their own profile.",
        }),
        defineField({
          name: "creatorStoresHeading",
          title: "Creator page — stores-that-carry heading",
          type: "string",
          description:
            'Heads the box listing physical stores (spinner racks) carrying this creator’s books. Use {name} for the first name — e.g. "Stores that carry {name}’s books".',
        }),
        defineField({
          name: "creatorUpdatesHeading",
          title: "Creator page — updates heading",
          type: "string",
          description:
            'Heading over the creator’s ND Riot updates. Use {name} for their first name — e.g. "{name}’s Updates".',
        }),
        defineField({
          name: "updateDeleteLabel",
          title: "Creator page — delete update (aria)",
          type: "string",
          description:
            'Accessible label on the delete control an owner sees on each of their updates — e.g. "Delete update".',
        }),
        defineField({
          name: "updateDeletedLabel",
          title: 'Creator page — "deleted" undo word',
          type: "string",
          description:
            'Leads the in-place undo after deleting an update — e.g. "Deleted".',
        }),
        defineField({
          name: "updateUndoLabel",
          title: "Creator page — undo delete",
          type: "string",
          description:
            'The undo action after deleting an update — e.g. "Undo".',
        }),
        defineField({
          name: "updateEditLabel",
          title: "Creator page — edit update (aria + dialog title)",
          type: "string",
          description:
            'Label on the edit pencil an owner sees on each update — e.g. "Edit update".',
        }),
        defineField({
          name: "updateEditSubmit",
          title: "Creator page — save edited update button",
          type: "string",
          description:
            'Submit button in the edit-update dialog — e.g. "Save changes".',
        }),
        defineField({
          name: "profileOwnerEditLabel",
          title: "Creator page — owner edit chip",
          type: "string",
          description:
            'The owner-only Edit chip on the profile avatar\'s corner → the full edit form — e.g. "Edit Profile".',
        }),
        defineField({
          name: "mediaOwnerEditLabel",
          title: "Media page — owner edit link",
          type: "string",
          description:
            'Owner-only shortcut atop a media outlet\'s page → its edit form (outlet management lives here now, not the dashboard) — e.g. "Edit your Outlet".',
        }),
        defineField({
          name: "comicOwnerEditLabel",
          title: "Comic page — owner edit chip",
          type: "string",
          description:
            'The owner-only Edit chip over a comic\'s cover → its edit form — e.g. "Edit Comic".',
        }),
        defineField({
          name: "profileManageUpdatesLabel",
          title: "Creator page — owner “manage updates” link",
          type: "string",
          description:
            'Beside the owner’s own updates on their profile — links to the editable “Your Updates” on the dashboard (/me#your-updates). Updates aren’t edited on the public profile. E.g. "Manage on your dashboard".',
        }),
        defineField({
          name: "creatorWorksHeading",
          title: "Creator page — external works heading",
          type: "string",
          description:
            'Above the creator’s external book links (works not entered as full documents). Use {name} for their first name — e.g. "Where to find {name}’s work".',
        }),
        defineField({
          name: "creatorOrganizationsHeading",
          title: "Creator page — organizations heading",
          type: "string",
          description: 'e.g. "Member of".',
        }),
        defineField({
          name: "openToCollaborationLabel",
          title: "Creator page — collaboration badge",
          type: "string",
          description:
            'Shown on creators who are open to collaboration, e.g. "Open to collaboration".',
        }),
        defineField({
          name: "mediaPageHeading",
          title: "Media page — title",
          type: "string",
        }),
        defineField({
          name: "mediaIntro",
          title: "Media page — intro",
          type: "text",
          rows: 2,
          description:
            "The framing under the title — a resource for creators + readers, unranked.",
        }),
        defineField({
          name: "mediaDisclaimer",
          title: "Media page — independence disclaimer",
          type: "text",
          rows: 2,
          description:
            "Makes clear a listing is not an ND Riot endorsement or partnership. Important — keep it.",
        }),
        defineField({
          name: "mediaPitchHeading",
          title: 'Media detail — "how to get covered" heading',
          type: "string",
        }),
        defineField({
          name: "mediaLinksHeading",
          title: "Media detail — links heading",
          type: "string",
        }),
        defineField({
          name: "mediaGenresHeading",
          title: "Media page — covered-genres heading",
          type: "string",
        }),
        defineField({
          name: "shareLabel",
          title: "Share bar — label",
          type: "string",
        }),
        defineField({
          name: "linkCopiedLabel",
          title: 'Share bar — "link copied" confirmation',
          type: "string",
        }),
        defineField({
          name: "creatorFavoritesHeading",
          title: "Creator page — cosigns heading",
          type: "string",
          description:
            'A creator’s Cosigns — the creators they mutually follow (each follows the other). Derived, not curated. Use {name} for their first name — e.g. "{name}’s Cosigns" renders as "Stephen’s Cosigns".',
        }),
        defineField({
          name: "creatorStripsHeading",
          title: "Creator page — strips heading",
          type: "string",
          description:
            'Above a creator’s single-page comics (strips) hosted on ND Riot. Use {name} — e.g. "{name}’s Strips".',
        }),
        defineField({
          name: "followCosignHint",
          title: "Creator page — fave-becomes-cosign hint",
          type: "text",
          rows: 2,
          description:
            "Shown beside Follow when a signed-in creator views ANOTHER creator's profile: a mutual follow (both follow each other) becomes a public Cosign. Not shown to readers.",
        }),
        defineField({
          name: "otherBooksHeading",
          title: "Book page — more from the creator heading",
          type: "string",
          description:
            'Above the creator’s other books on a book page. Use {name} for their full name — e.g. "Other books by {name}".',
        }),
        defineField({
          name: "bookCreatorsHeading",
          title: "Book page — creator block heading",
          type: "string",
          description:
            'Above the creator card on a book page, e.g. "Creators:".',
        }),
        defineField({
          name: "creditClaimLinkLabel",
          title: "Credit — owner “invite to claim” label",
          type: "string",
        }),
        defineField({
          name: "creditClaimCopiedLabel",
          title: "Credit — claim link “copied” label",
          type: "string",
        }),
        defineField({
          name: "claimHeading",
          title: "Claim page — heading",
          type: "string",
        }),
        defineField({
          name: "claimBody",
          title: "Claim page — body (tokens {roles}, {title})",
          type: "text",
          rows: 2,
        }),
        defineField({ name: "claimSignIn", title: "Claim page — sign-in button", type: "string" }),
        defineField({
          name: "claimNeedProfile",
          title: "Claim page — needs a profile first",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "claimCreateProfile",
          title: "Claim page — create-profile link",
          type: "string",
        }),
        defineField({
          name: "claimButton",
          title: "Claim page — claim button (token {name})",
          type: "string",
        }),
        defineField({ name: "claimInvalid", title: "Claim page — invalid link", type: "string" }),
        defineField({ name: "claimAlready", title: "Claim page — already claimed", type: "string" }),
        defineField({ name: "claimDone", title: "Claim page — success", type: "string" }),
        defineField({
          name: "bookVideosHeading",
          title: "Book page — videos section heading",
          type: "string",
          description:
            'The collapsible videos section on a book page, e.g. "Videos".',
        }),
        defineField({
          name: "editorialAuthorHeading",
          title: "Editorial page — author block heading",
          type: "string",
          description:
            'Above the author card at the foot of a column/interview, e.g. "Author:".',
        }),
      ],
    }),

    defineField({
      name: "empty",
      title: "Empty states",
      type: "object",
      group: "empty",
      options: { collapsible: true, collapsed: false },
      description:
        "Shown when a listing has nothing in it. Readers see these, so keep them useful rather than apologetic.",
      fields: [
        defineField({ name: "books", title: "No books", type: "string" }),
        defineField({ name: "creators", title: "No creators", type: "string" }),
        defineField({
          name: "genreBooks",
          title: "No books in a genre",
          type: "string",
        }),
        defineField({
          name: "formatBooks",
          title: "No books in a format",
          type: "string",
        }),
        defineField({
          name: "genreCreators",
          title: "No creators in a genre",
          type: "string",
        }),
        defineField({
          name: "filteredBooks",
          title: "No comics match the filters",
          type: "string",
          description:
            "Shown when filtering empties the page. Suggest widening rather than apologizing.",
        }),
        defineField({
          name: "filteredCreators",
          title: "No creators match the filters",
          type: "string",
        }),
        defineField({
          name: "filteredConventions",
          title: "No conventions match the state filter",
          type: "string",
          description:
            "Shown when a state filter yields no conventions — the page then offers everything upcoming instead (a discovery moment, not a dead end; §3).",
        }),
        defineField({
          name: "saved",
          title: "Nothing saved yet",
          type: "string",
          description:
            "Empty state on the reader home when nothing is bookmarked.",
        }),
        defineField({ name: "columns", title: "No columns", type: "string" }),
        defineField({
          name: "interviews",
          title: "No interviews",
          type: "string",
        }),
        defineField({
          name: "resources",
          title: "No resources",
          type: "string",
        }),
        defineField({
          name: "conventions",
          title: "No conventions",
          type: "string",
        }),
        defineField({
          name: "allies",
          title: "No allies",
          type: "string",
        }),
        defineField({
          name: "strips",
          title: "No strips",
          type: "string",
        }),
        defineField({
          name: "filteredStrips",
          title: "No strips match the filters",
          type: "string",
          description:
            "Shown on the Strips listing when a series/creator/search filter matches nothing — offer to clear, don't dead-end (§3).",
        }),
        defineField({
          name: "ragIssues",
          title: "No Rag issues",
          type: "string",
        }),
        defineField({ name: "media", title: "No media", type: "string" }),
      ],
    }),

    defineField({
      name: "join",
      title: "Join page",
      type: "object",
      group: "join",
      options: { collapsible: true, collapsed: false },
      description:
        "The /join funnel hub and the creator form page at /join/creators. The funnel fields below drive the hub; the heading/body/CTA fields drive the creator form page.",
      fields: [
        defineField({
          name: "funnelHeading",
          title: "Funnel · Heading",
          type: "string",
          description:
            "The h1 on /join, the hub that routes people to the right path in.",
        }),
        defineField({
          name: "funnelIntro",
          title: "Funnel · Intro",
          type: "text",
          rows: 2,
          description: "One line under the funnel heading.",
        }),
        defineField({
          name: "creatorsLabel",
          title: "Funnel · Creators card label",
          type: "string",
          description: "Title of the card that leads to the creator form.",
        }),
        defineField({
          name: "creatorsDesc",
          title: "Funnel · Creators card description",
          type: "string",
        }),
        defineField({
          name: "contactLabel",
          title: "Funnel · Contact card label",
          type: "string",
          description: "Title of the card that leads to the contact page.",
        }),
        defineField({
          name: "contactDesc",
          title: "Funnel · Contact card description",
          type: "string",
        }),
        defineField({
          name: "mediaLabel",
          title: "Funnel · Media card label",
          type: "string",
          description: "Title of the card that leads to the media form.",
        }),
        defineField({
          name: "mediaDesc",
          title: "Funnel · Media card description",
          type: "string",
        }),
        defineField({
          name: "readersLabel",
          title: "Funnel · Community card label",
          type: "string",
          description:
            "Title of the (not-yet-live) community card. Field key stays `readers*` internally.",
        }),
        defineField({
          name: "readersDesc",
          title: "Funnel · Community card description",
          type: "string",
        }),
        defineField({
          name: "readersBadge",
          title: "Funnel · Community card badge",
          type: "string",
          description: 'Small tag on the community card, e.g. "Coming soon".',
        }),
        defineField({
          name: "terms",
          title: "“The deal” — plain-terms reassurance",
          type: "text",
          rows: 3,
          description:
            "Shown across the Join flow (hub + Creator + Comic forms). The sentence a wary creator needs up front: cost, rights, exclusivity, and that we link rather than host/sell.",
        }),
        defineField({
          name: "termsWhy",
          title: "“What’s in it for us” — trust-closer (hub)",
          type: "text",
          rows: 2,
          description:
            "A short why-we-do-this line, shown on the Join hub beneath the deal.",
        }),
        defineField({
          name: "heading",
          title: "Creator form · Heading",
          type: "string",
          description:
            'The h1 on /join/creators for a NEW profile — e.g. "Get Listed".',
        }),
        defineField({
          name: "editHeading",
          title: "Creator form · Heading (editing)",
          type: "string",
          description:
            'The h1 on /join/creators when a returning owner is editing their profile — e.g. "Update Profile".',
        }),
        defineField({
          name: "body",
          title: "Body",
          type: "array",
          of: [
            {
              type: "block",
              styles: [{ title: "Paragraph", value: "normal" }],
              lists: [{ title: "Bullet", value: "bullet" }],
              marks: {
                decorators: [{ title: "Bold", value: "strong" }],
                annotations: [],
              },
            },
          ],
          description:
            "What you are looking for and what happens after someone submits. Saying how long a reply takes is the single most useful thing here — it stops people wondering whether it worked.",
        }),
        defineField({
          name: "ctaLabel",
          title: "Google Form fallback link label",
          type: "string",
          description:
            'The on-site form is primary now; this labels the small fallback link to the old Google Form beneath it — e.g. "Form not working? Submit via Google Forms".',
        }),
        defineField({
          name: "formUrl",
          title: "Form link",
          type: "url",
          description:
            "Where the button goes. A field rather than code so the form can be replaced, paused, or swapped for an on-site version without a deploy.",
        }),
      ],
    }),

    defineField({
      name: "creatorIntake",
      title: "Comic Creator intake form",
      type: "object",
      group: "creatorIntake",
      options: { collapsible: true, collapsed: true },
      description:
        'Labels for the on-site "get listed" form on the Join page. The form writes a review draft straight into the Studio for you to publish — every label here is what a creator filling it in reads. The option lists (genres, formats, audience) are not here: they come from the site’s taxonomy so they can never drift.',
      fields: [
        defineField({
          name: "heading",
          title: "Form heading",
          type: "string",
          description:
            'Above the form, under the Join page intro — e.g. "Add your details".',
        }),
        defineField({
          name: "editHeading",
          title: "Form heading — editing",
          type: "string",
          description:
            "Shown instead of the create heading when a signed-in creator is editing their own profile.",
        }),
        defineField({
          name: "oneProfileHeading",
          title: "One-profile-per-account — heading",
          type: "string",
          description:
            'Shown when an owner tries to create a SECOND profile on the same Google account (only one is allowed) — e.g. "One profile per account".',
        }),
        defineField({
          name: "oneProfileBody",
          title: "One-profile-per-account — explanation",
          type: "text",
          rows: 3,
          description:
            "Explains that each Google account has one profile, and that a separate profile needs a different Google account (sign out to switch). Shown with a Sign out button and a link back to editing.",
        }),
        defineField({
          name: "intro",
          title: "Form intro line",
          type: "string",
          description:
            "One line under the heading, e.g. what is required vs optional.",
        }),
        defineField({
          name: "updatePrompt",
          title: "Update — prompt",
          type: "string",
          description:
            'Heads the "updating an existing profile?" picker above the form.',
        }),
        defineField({
          name: "updateSelectLabel",
          title: "Update — search field placeholder",
          type: "string",
          description:
            'Placeholder in the searchable profile picker, e.g. "Search your name…".',
        }),
        defineField({
          name: "updateNoMatchLabel",
          title: "Update — no-match line",
          type: "string",
        }),
        defineField({
          name: "updateSkipHint",
          title: 'Update — "I\'m new" hint',
          type: "string",
        }),
        defineField({
          name: "editingNotice",
          title: "Update — editing notice",
          type: "text",
          rows: 2,
          description:
            "Shown once a profile is loaded for editing. Use {name} for the profile’s name. Say that blanks keep the live value and a human reviews the change.",
        }),
        defineField({
          name: "editingResetLabel",
          title: 'Update — "add new instead" link',
          type: "string",
        }),
        defineField({
          name: "sectionYou",
          title: "Section: who you are",
          type: "string",
        }),
        defineField({
          name: "sectionWork",
          title: "Section: your work",
          type: "string",
        }),
        defineField({
          name: "sectionFind",
          title: "Section: where to find you",
          type: "string",
        }),
        defineField({
          name: "sectionPermission",
          title: "Section: permission",
          type: "string",
        }),
        defineField({ name: "nameLabel", title: "Name label", type: "string" }),
        defineField({
          name: "slugLabel",
          title: "Web address label",
          type: "string",
        }),
        defineField({
          name: "slugHint",
          title: "Web address hint",
          type: "string",
        }),
        defineField({
          name: "studioLabel",
          title: "Studio label",
          type: "string",
        }),
        defineField({
          name: "studioSelectPlaceholder",
          title: "Studio — dropdown placeholder",
          type: "string",
        }),
        defineField({
          name: "studioCreateLabel",
          title: 'Studio — "create it" lead-in',
          type: "string",
          description:
            "Introduces the create-a-studio fields below the dropdown.",
        }),
        defineField({
          name: "studioNamePlaceholder",
          title: "Studio — name placeholder",
          type: "string",
        }),
        defineField({
          name: "studioUrlPlaceholder",
          title: "Studio — URL placeholder",
          type: "string",
        }),
        defineField({
          name: "studioLogoLabel",
          title: "Studio — logo label",
          type: "string",
        }),
        defineField({
          name: "studioLogoHint",
          title: "Studio — logo hint",
          type: "string",
        }),
        defineField({
          name: "orgsLabel",
          title: "Collectives label",
          type: "string",
        }),
        defineField({
          name: "orgAddLabel",
          title: "Add-organization legend",
          type: "string",
        }),
        defineField({
          name: "orgAddHint",
          title: "Add-organization hint",
          type: "string",
          description:
            "Under the name + URL rows for adding an org that isn’t listed.",
        }),
        defineField({
          name: "orgNamePlaceholder",
          title: "Add-organization — name placeholder",
          type: "string",
        }),
        defineField({
          name: "cityLabel",
          title: "City field label",
          type: "string",
        }),
        defineField({
          name: "stateLabel",
          title: "State field label",
          type: "string",
        }),
        defineField({
          name: "bioLabel",
          title: "About-your-work label",
          type: "string",
        }),
        defineField({
          name: "formatsLabel",
          title: "Formats label",
          type: "string",
        }),
        defineField({
          name: "genresLabel",
          title: "Genres label",
          type: "string",
        }),
        defineField({
          name: "genresHint",
          title: "Genres hint",
          type: "string",
          description:
            'e.g. "Pick up to three." The three-genre limit is enforced either way.',
        }),
        defineField({
          name: "collabLabel",
          title: "Collaboration label",
          type: "string",
        }),
        defineField({
          name: "collabYesLabel",
          title: "Collaboration — yes option",
          type: "string",
        }),
        defineField({
          name: "collabNoLabel",
          title: "Collaboration — no option",
          type: "string",
        }),
        defineField({
          name: "websiteLabel",
          title: "Website label",
          type: "string",
        }),
        defineField({
          name: "websiteHint",
          title: "Website hint",
          type: "text",
          rows: 2,
          description:
            "Clarifies this is their single main home link (vs. socials = follow, works = read/buy) — the trio testers found overlapping.",
        }),
        defineField({
          name: "feedUrlLabel",
          title: "Feed URL label",
          type: "string",
        }),
        defineField({
          name: "feedUrlHint",
          title: "Feed URL hint",
          type: "string",
        }),
        defineField({
          name: "socialsLabel",
          title: "Socials label",
          type: "string",
        }),
        defineField({
          name: "socialsHint",
          title: "Socials hint",
          type: "string",
          description:
            'Under the platform + URL rows, e.g. "Pick a platform and paste your profile link."',
        }),
        defineField({
          name: "socialPlatformPlaceholder",
          title: "Socials — platform dropdown placeholder",
          type: "string",
          description:
            'The unselected option in each row’s platform dropdown, e.g. "Choose a platform". The platform list itself comes from the site taxonomy.',
        }),
        defineField({
          name: "socialHandlePlaceholder",
          title: "Socials — handle placeholder",
          type: "string",
          description:
            'Placeholder for the account-name field shown after the platform prefix, e.g. "yourname".',
        }),
        defineField({
          name: "worksLabel",
          title: "Work links — label",
          type: "string",
          description: 'e.g. "Where can readers find your work?".',
        }),
        defineField({
          name: "worksHint",
          title: "Work links — help text",
          type: "text",
          rows: 3,
          description:
            "Guidance under the platform-name + URL rows. Steer people to platform PROFILE pages (Amazon Author, Webtoon Series), not individual book pages.",
        }),
        defineField({
          name: "workPlatformPlaceholder",
          title: "Work links — platform placeholder",
          type: "string",
        }),
        defineField({
          name: "workUrlPlaceholder",
          title: "Work links — URL placeholder",
          type: "string",
        }),
        defineField({
          name: "workAddLabel",
          title: "Work links — add-row button",
          type: "string",
        }),
        defineField({
          name: "workRemoveLabel",
          title: "Work links — remove-row label",
          type: "string",
        }),
        defineField({
          name: "photoLabel",
          title: "Photo upload label",
          type: "string",
        }),
        defineField({
          name: "photoHint",
          title: "Photo upload hint",
          type: "string",
          description: 'e.g. "PNG or JPG, up to 8MB."',
        }),
        defineField({
          name: "photoCurrentHint",
          title: "Photo — current-image note",
          type: "string",
          description:
            "Shown beside the existing avatar when a creator is editing, so they know a re-upload is optional.",
        }),
        defineField({
          name: "photoAltLabel",
          title: "Photo description label",
          type: "string",
        }),
        defineField({
          name: "photoAltHint",
          title: "Photo description hint",
          type: "string",
          description:
            "The alt text prompt — describe what the image shows, for readers who can’t see it.",
        }),
        defineField({
          name: "imageTypeError",
          title: "Image — wrong-type error",
          type: "string",
        }),
        defineField({
          name: "imageSizeError",
          title: "Image — too-large error",
          type: "string",
        }),
        defineField({
          name: "signInPrompt",
          title: "Sign-in — heading",
          type: "string",
          description:
            "Shown to a signed-out visitor above the sign-in button.",
        }),
        defineField({
          name: "signInBody",
          title: "Sign-in — explanation",
          type: "text",
          rows: 2,
          description:
            "Why sign-in is required. Reassure it is identity-only and note the Google Form fallback.",
        }),
        defineField({
          name: "signInButton",
          title: "Sign-in — button label",
          type: "string",
        }),
        defineField({
          name: "signedInLabel",
          title: "Signed-in prefix (before the email)",
          type: "string",
        }),
        defineField({
          name: "signOutLabel",
          title: "Sign-out link label",
          type: "string",
        }),
        defineField({
          name: "permissionStatement",
          title: "Permission checkbox statement",
          type: "text",
          rows: 2,
          description:
            "The consent a creator ticks — a real permission record. Word it plainly.",
        }),
        defineField({
          name: "newsletterOptInLabel",
          title: "Newsletter opt-in checkbox label",
          type: "text",
          rows: 2,
          description:
            "Optional monthly-email opt-in on the Comic Creator AND Media forms (both share this label). Unticked by default; ticking subscribes the signed-in email via double opt-in.",
        }),
        defineField({
          name: "anythingElseLabel",
          title: "Anything-else label",
          type: "string",
        }),
        defineField({
          name: "submitLabel",
          title: "Submit button label",
          type: "string",
        }),
        defineField({
          name: "successMessage",
          title: "Success message",
          type: "text",
          rows: 3,
          description:
            "Shown after a submission saves. Say what happens next — a person reviews it, then it goes live.",
        }),
        defineField({
          name: "errorMessage",
          title: "Error message",
          type: "string",
        }),
        defineField({
          name: "optionalLabel",
          title: '"Optional" marker',
          type: "string",
          description:
            'The small marker shown on optional fields, e.g. "optional".',
        }),
      ],
    }),

    defineField({
      name: "bookIntake",
      title: "Comic intake form",
      type: "object",
      group: "bookIntake",
      options: { collapsible: true, collapsed: true },
      description:
        'Labels for the on-site "add a comic" form (/join/comics). Generic strings (sign-in button, add/remove, image errors) are shared with the creator form. Option lists (genres, formats, statuses, link kinds) come from the taxonomy.',
      fields: [
        defineField({
          name: "heading",
          title: "Form heading (create)",
          type: "string",
        }),
        defineField({
          name: "editHeading",
          title: "Form heading (editing)",
          type: "string",
        }),
        defineField({
          name: "intro",
          title: "Form intro line",
          type: "string",
        }),
        defineField({
          name: "signInPrompt",
          title: "Sign-in — heading",
          type: "string",
        }),
        defineField({
          name: "signInBody",
          title: "Sign-in — explanation",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "updatePrompt",
          title: "Update — prompt",
          type: "string",
        }),
        defineField({
          name: "updateSelectLabel",
          title: "Update — search placeholder",
          type: "string",
        }),
        defineField({
          name: "updateNoMatchLabel",
          title: "Update — no-match line",
          type: "string",
        }),
        defineField({
          name: "updateSkipHint",
          title: 'Update — "new one" hint',
          type: "string",
        }),
        defineField({
          name: "editingNotice",
          title: "Update — editing notice ({name})",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "editingResetLabel",
          title: 'Update — "add new instead" link',
          type: "string",
        }),
        defineField({
          name: "sectionWhat",
          title: "Section: what it is",
          type: "string",
        }),
        defineField({
          name: "sectionClassification",
          title: "Section: classification",
          type: "string",
        }),
        defineField({
          name: "sectionWords",
          title: "Section: words",
          type: "string",
        }),
        defineField({
          name: "sectionCover",
          title: "Section: cover",
          type: "string",
        }),
        defineField({
          name: "sectionFind",
          title: "Section: where to find it",
          type: "string",
        }),
        defineField({
          name: "sectionPermission",
          title: "Section: permission",
          type: "string",
        }),
        defineField({
          name: "titleLabel",
          title: "Title label",
          type: "string",
        }),
        defineField({
          name: "slugLabel",
          title: "Web address label",
          type: "string",
        }),
        defineField({
          name: "slugHint",
          title: "Web address hint",
          type: "string",
        }),
        defineField({
          name: "creatorLabel",
          title: "Creator label",
          type: "string",
        }),
        defineField({
          name: "creatorHint",
          title: "Creator hint",
          type: "string",
        }),
        defineField({
          name: "formatLabel",
          title: "Format label",
          type: "string",
        }),
        defineField({
          name: "genresLabel",
          title: "Genres label",
          type: "string",
        }),
        defineField({
          name: "genresHint",
          title: "Genres hint",
          type: "string",
        }),
        defineField({
          name: "maturityLabel",
          title: "Audience label",
          type: "string",
        }),
        defineField({
          name: "maturitySkipLabel",
          title: 'Audience "rather not say" (legacy — unused now rating is required)',
          type: "string",
        }),
        defineField({
          name: "maturityHint",
          title: "Rating hint (how to rate)",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "statusLabel",
          title: "Status label",
          type: "string",
        }),
        defineField({
          name: "statusSkipLabel",
          title: 'Status "not sure"',
          type: "string",
        }),
        defineField({
          name: "issueCountLabel",
          title: "Issues-available label",
          type: "string",
        }),
        defineField({
          name: "issueCountHint",
          title: "Issues-available hint",
          type: "string",
        }),
        defineField({
          name: "shortDescLabel",
          title: "Short description label",
          type: "string",
        }),
        defineField({
          name: "shortDescHint",
          title: "Short description hint",
          type: "string",
        }),
        defineField({
          name: "fullDescLabel",
          title: "Full description label",
          type: "string",
        }),
        defineField({
          name: "fullDescHint",
          title: "Full description hint",
          type: "string",
        }),
        defineField({
          name: "coverLabel",
          title: "Cover label",
          type: "string",
        }),
        defineField({ name: "coverHint", title: "Cover hint", type: "string" }),
        defineField({ name: "coverMatureLabel", title: "Cover-is-Mature checkbox label", type: "string" }),
        defineField({ name: "coverMatureHint", title: "Cover-is-Mature hint", type: "text", rows: 2 }),
        defineField({
          name: "coverAltLabel",
          title: "Cover description label",
          type: "string",
        }),
        defineField({
          name: "coverAltHint",
          title: "Cover description hint",
          type: "string",
        }),
        defineField({
          name: "previewUrlLabel",
          title: "Preview PDF label",
          type: "string",
        }),
        defineField({
          name: "previewUrlHint",
          title: "Preview PDF hint",
          type: "string",
        }),
        defineField({
          name: "linksLabel",
          title: "Links label",
          type: "string",
        }),
        defineField({
          name: "linksHint",
          title: "Links hint",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "linkKindPlaceholder",
          title: "Link — kind placeholder",
          type: "string",
        }),
        defineField({
          name: "linkLabelPlaceholder",
          title: "Link — label placeholder",
          type: "string",
        }),
        defineField({
          name: "linkEndDateLabel",
          title: "Link — campaign end-date label",
          type: "string",
        }),
        defineField({
          name: "videosLabel",
          title: "Videos — section legend",
          type: "string",
          description: 'e.g. "Videos".',
        }),
        defineField({
          name: "videosHint",
          title: "Videos — hint",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "videoTitlePlaceholder",
          title: "Videos — label input placeholder",
          type: "string",
        }),
        defineField({
          name: "videoUrlPlaceholder",
          title: "Videos — URL input placeholder",
          type: "string",
        }),
        defineField({
          name: "videoAddLabel",
          title: "Videos — add-row label",
          type: "string",
        }),
        defineField({
          name: "ownerRolesLabel",
          title: "Credits — owner’s-role label",
          type: "string",
        }),
        defineField({
          name: "ownerRolesHint",
          title: "Credits — owner’s-role hint",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "creditsLabel",
          title: "Credits — section label",
          type: "string",
        }),
        defineField({
          name: "creditsHint",
          title: "Credits — section hint",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "creditRolesLabel",
          title: "Credits — per-person role label",
          type: "string",
        }),
        defineField({
          name: "creditNotePlaceholder",
          title: "Credits — per-person note placeholder",
          type: "string",
        }),
        defineField({
          name: "creditPersonPlaceholder",
          title: "Credits — person search/name placeholder",
          type: "string",
        }),
        defineField({
          name: "creditLinkedHint",
          title: "Credits — linked-creator confirmation note",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "creditAddLabel",
          title: "Credits — add-row label",
          type: "string",
        }),
        defineField({
          name: "permissionStatement",
          title: "Permission checkbox statement",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "anythingElseLabel",
          title: "Anything-else label",
          type: "string",
        }),
        defineField({
          name: "submitLabel",
          title: "Submit button label",
          type: "string",
        }),
        defineField({
          name: "successMessage",
          title: "Success message",
          type: "text",
          rows: 3,
        }),
        defineField({
          name: "errorMessage",
          title: "Error message",
          type: "string",
        }),
      ],
    }),

    defineField({
      name: "mediaIntake",
      title: "Media intake form",
      type: "object",
      group: "mediaIntake",
      options: { collapsible: true, collapsed: true },
      description:
        'Labels for the "list your outlet" form (/join/media). Generic strings (sign-in button, add/remove, image errors) are shared with the creator form.',
      fields: [
        defineField({
          name: "heading",
          title: "Form heading (create)",
          type: "string",
        }),
        defineField({
          name: "editHeading",
          title: "Form heading (editing)",
          type: "string",
        }),
        defineField({
          name: "intro",
          title: "Form intro line",
          type: "string",
        }),
        defineField({
          name: "signInPrompt",
          title: "Sign-in — heading",
          type: "string",
        }),
        defineField({
          name: "signInBody",
          title: "Sign-in — explanation",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "updatePrompt",
          title: "Update — prompt",
          type: "string",
        }),
        defineField({
          name: "updateSelectLabel",
          title: "Update — search placeholder",
          type: "string",
        }),
        defineField({
          name: "updateNoMatchLabel",
          title: "Update — no-match line",
          type: "string",
        }),
        defineField({
          name: "updateSkipHint",
          title: 'Update — "new one" hint',
          type: "string",
        }),
        defineField({
          name: "editingNotice",
          title: "Update — editing notice ({name})",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "editingResetLabel",
          title: 'Update — "add new instead" link',
          type: "string",
        }),
        defineField({
          name: "sectionAbout",
          title: "Section: about",
          type: "string",
        }),
        defineField({
          name: "sectionReach",
          title: "Section: where to find it",
          type: "string",
        }),
        defineField({ name: "nameLabel", title: "Name label", type: "string" }),
        defineField({
          name: "slugLabel",
          title: "Web address label",
          type: "string",
        }),
        defineField({
          name: "slugHint",
          title: "Web address hint",
          type: "string",
        }),
        defineField({
          name: "kindLabel",
          title: "Kinds label",
          type: "string",
        }),
        defineField({ name: "kindHint", title: "Kinds hint", type: "string" }),
        defineField({
          name: "aboutLabel",
          title: "About label",
          type: "string",
        }),
        defineField({ name: "aboutHint", title: "About hint", type: "string" }),
        defineField({
          name: "genresLabel",
          title: "Genres-covered label",
          type: "string",
        }),
        defineField({
          name: "genresHint",
          title: "Genres-covered hint",
          type: "string",
        }),
        defineField({
          name: "pitchLabel",
          title: "How-to-get-covered label",
          type: "string",
        }),
        defineField({
          name: "pitchHint",
          title: "How-to-get-covered hint",
          type: "string",
        }),
        defineField({ name: "logoLabel", title: "Logo label", type: "string" }),
        defineField({ name: "logoHint", title: "Logo hint", type: "string" }),
        defineField({
          name: "logoAltLabel",
          title: "Logo description label",
          type: "string",
        }),
        defineField({
          name: "logoAltHint",
          title: "Logo description hint",
          type: "string",
        }),
        defineField({
          name: "linksLabel",
          title: "Links label",
          type: "string",
        }),
        defineField({ name: "linksHint", title: "Links hint", type: "string" }),
        defineField({
          name: "feedUrlLabel",
          title: "Feed URL label",
          type: "string",
        }),
        defineField({
          name: "feedUrlHint",
          title: "Feed URL hint",
          type: "string",
        }),
        defineField({
          name: "feedConsentLabel",
          title: "Feed consent checkbox label",
          type: "string",
        }),
        defineField({
          name: "permissionStatement",
          title: "Permission checkbox statement",
          type: "text",
          rows: 2,
        }),
        defineField({
          name: "anythingElseLabel",
          title: "Anything-else label",
          type: "string",
        }),
        defineField({
          name: "submitLabel",
          title: "Submit button label",
          type: "string",
        }),
        defineField({
          name: "successMessage",
          title: "Success message",
          type: "text",
          rows: 3,
        }),
        defineField({
          name: "errorMessage",
          title: "Error message",
          type: "string",
        }),
      ],
    }),

    defineField({
      name: "contact",
      title: "Contact page",
      type: "object",
      group: "contact",
      options: { collapsible: true, collapsed: false },
      description:
        "The page at /contact. Messages are emailed to you — they are never stored in the CMS, because every document here is publicly readable and a stranger’s message and address are not ours to publish.",
      fields: [
        defineField({
          name: "heading",
          title: "Heading",
          type: "string",
          description: 'The h1, e.g. "Get in touch".',
        }),
        defineField({
          name: "linkLabel",
          title: "Footer link label",
          type: "string",
          description:
            'The link to this page, shown in the footer rather than the main nav — e.g. "Contact". Kept out of the header so Join stays the single call to action.',
        }),
        defineField({
          name: "body",
          title: "Intro",
          type: "array",
          of: [
            {
              type: "block",
              styles: [{ title: "Paragraph", value: "normal" }],
              lists: [],
              marks: {
                decorators: [{ title: "Bold", value: "strong" }],
                annotations: [],
              },
            },
          ],
          description:
            "A sentence or two above the form. Saying who should write and how fast you reply is the most useful thing here.",
        }),
        defineField({
          name: "nameLabel",
          title: "Name field label",
          type: "string",
          description: 'e.g. "Your name".',
        }),
        defineField({
          name: "emailLabel",
          title: "Email field label",
          type: "string",
          description:
            'e.g. "Your email". Used so you can reply — it is never published.',
        }),
        defineField({
          name: "subjectLabel",
          title: "Subject field label",
          type: "string",
          description: 'e.g. "Subject". Optional for the sender.',
        }),
        defineField({
          name: "messageLabel",
          title: "Message field label",
          type: "string",
          description: 'e.g. "Message".',
        }),
        defineField({
          name: "submitLabel",
          title: "Submit button label",
          type: "string",
          description: 'e.g. "Send".',
        }),
        defineField({
          name: "successMessage",
          title: "Success message",
          type: "string",
          description:
            'Shown after a message sends, e.g. "Thanks — we’ll be in touch."',
        }),
        defineField({
          name: "errorMessage",
          title: "Error message",
          type: "string",
          description:
            "Shown if sending fails. Give an alternative if you have one — the form is not the only way to reach you.",
        }),
      ],
    }),

    defineField({
      name: "nav",
      title: "Main navigation",
      type: "array",
      group: "nav",
      description:
        'The header, in order. Each item is either a plain Link (e.g. Join) or a Dropdown panel that opens a mega-menu of grouped links. Genres are not listed here — set a group to "Fill with genres" and the site adds them from the code taxonomy, so they never drift out of sync.',
      of: [
        defineArrayMember({
          type: "object",
          name: "navLink",
          title: "Link",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "Path",
              type: "string",
              description: 'A site path beginning with "/", e.g. /join.',
              validation: (rule) => rule.required().custom(sitePath),
            }),
          ],
          preview: { select: { title: "label", subtitle: "href" } },
        }),
        defineArrayMember({
          type: "object",
          name: "navPanel",
          title: "Dropdown panel",
          fields: [
            defineField({
              name: "label",
              title: "Label",
              type: "string",
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: "href",
              title: "Landing path",
              type: "string",
              description:
                "Optional. Where the panel’s own title links to — e.g. /comics. Leave blank for a label that only opens the menu.",
              validation: (rule) =>
                rule.custom((value) => !value || sitePath(value)),
            }),
            defineField({
              name: "groups",
              title: "Groups",
              type: "array",
              description: "Columns inside the dropdown.",
              of: [
                defineArrayMember({
                  type: "object",
                  name: "navGroup",
                  title: "Group",
                  fields: [
                    defineField({
                      name: "heading",
                      title: "Heading",
                      type: "string",
                      description: "Optional column heading.",
                    }),
                    defineField({
                      name: "useGenres",
                      title: "Fill with genres",
                      type: "boolean",
                      initialValue: false,
                      description:
                        "Populate this column from the site genre list automatically. When on, the links below are ignored.",
                    }),
                    defineField({
                      name: "useResourceCategories",
                      title: "Fill with resource categories",
                      type: "boolean",
                      initialValue: false,
                      description:
                        "Populate this column from the resource categories that have content (links to each category on /resources). When on, the links below are ignored.",
                    }),
                    defineField({
                      name: "links",
                      title: "Links",
                      type: "array",
                      hidden: ({ parent }) =>
                        Boolean(
                          parent?.useGenres || parent?.useResourceCategories,
                        ),
                      of: [
                        defineArrayMember({
                          type: "object",
                          name: "navGroupLink",
                          fields: [
                            defineField({
                              name: "label",
                              title: "Label",
                              type: "string",
                              validation: (rule) => rule.required(),
                            }),
                            defineField({
                              name: "href",
                              title: "Path",
                              type: "string",
                              description: 'A site path beginning with "/".',
                              validation: (rule) =>
                                rule.required().custom(sitePath),
                            }),
                          ],
                          preview: {
                            select: { title: "label", subtitle: "href" },
                          },
                        }),
                      ],
                    }),
                  ],
                  preview: {
                    select: { title: "heading", useGenres: "useGenres" },
                    prepare: ({ title, useGenres }) => ({
                      title: title || (useGenres ? "Genres" : "Group"),
                      subtitle: useGenres ? "Auto: genres" : undefined,
                    }),
                  },
                }),
              ],
            }),
          ],
          preview: {
            select: { title: "label" },
            prepare: ({ title }) => ({ title, subtitle: "Dropdown" }),
          },
        }),
      ],
    }),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
});
