import { safeFetch } from "@/lib/queries";
import type { RichText, SanityImage } from "@/lib/types";

/**
 * Reader-facing chrome copy, from the `siteSettings` singleton.
 *
 * Two failure modes have to be survivable, which is why defaults live here:
 *
 *  1. The singleton does not exist yet — GROQ returns null, not an object.
 *  2. It exists but an editor cleared one field — that field is undefined
 *     while its siblings are fine.
 *
 * `getSiteSettings()` resolves both by merging what Sanity returns over these
 * defaults, so consumers get a fully populated object and never need `??` at
 * the point of use.
 *
 * These are DEFAULTS, not content. Sanity overrides every one of them. Do not
 * add a string here without a matching field in `schemaTypes/siteSettings.ts`
 * — a default with no field is unreachable copy an editor cannot change, which
 * is the thing AGENTS.md §2 exists to prevent.
 */

/** A single link — either a plain header item or one row inside a group. */
export interface NavLink {
  label: string;
  href: string;
}

/** One column inside a dropdown panel. */
export interface NavGroup {
  heading?: string;
  /** When true the links come from the genre taxonomy, not from `links`. */
  useGenres?: boolean;
  /** When true the links are the resource categories that have content. */
  useResourceCategories?: boolean;
  links?: NavLink[];
}

/** A header item: a plain link, or a dropdown that opens a mega-panel. */
export interface NavPanel {
  _type: "navPanel";
  label: string;
  /** Optional landing page the panel title links to. */
  href?: string;
  groups?: NavGroup[];
}

export type NavItem = ({ _type: "navLink" } & NavLink) | NavPanel;

export interface Cta {
  label: string;
  href: string;
}

export interface HeroSettings {
  /** Persists behind every carousel slide. No default — absent means the
   *  hero falls back to a plain background, which is a valid look. */
  background?: SanityImage;
  headline: string;
  body?: RichText;
  /** The hero's identity line — evangelism, not the pitch. */
  tagline: string;
  ctas: Cta[];
  /** Signed-in hero: greets the reader ("{name}" → their name) with a blank
   *  subhead and their own CTAs, in place of the evangelism above. */
  loggedInGreeting: string;
  loggedInDashboardLabel: string;
  loggedInProfileLabel: string;
  /** "Read more" affordance on the featured book. */
  featureCtaLabel: string;
  /** Label over the featured book — e.g. "Featured". */
  featuredHeading: string;
  /** Heading over the "new books & creators" rail. */
  newHeading: string;
}

export interface JoinSettings {
  heading: string;
  /** The page title when a returning owner is editing — e.g. "Update Profile". */
  editHeading: string;
  body?: RichText;
  ctaLabel: string;
  /** Absent means the page renders without a button rather than a dead link. */
  formUrl?: string;
  /* The /join funnel hub — cards to each path. */
  funnelHeading: string;
  funnelIntro: string;
  creatorsLabel: string;
  creatorsDesc: string;
  contactLabel: string;
  contactDesc: string;
  mediaLabel: string;
  mediaDesc: string;
  readersLabel: string;
  readersDesc: string;
  readersBadge: string;
  /** The plain-terms reassurance ("the deal") shown across the Join flow. */
  terms: string;
  /** The "what's in it for us" trust-closer, shown on the hub. */
  termsWhy: string;
}

/**
 * Every reader-facing label on the on-site creator intake form (§2). Flat
 * strings so `mergeGroup` restores any field an editor clears. The controlled
 * vocabularies (genres/formats/audience) are NOT here — they come from the
 * taxonomy so the form's options can never drift from the schema.
 */
export type CreatorIntakeSettings = {
  heading: string;
  editHeading: string;
  /** One-profile-per-account explanation, shown when an owner asks to create another. */
  oneProfileHeading: string;
  oneProfileBody: string;
  intro: string;
  updatePrompt: string;
  updateSelectLabel: string;
  updateNoMatchLabel: string;
  updateSkipHint: string;
  editingNotice: string;
  editingResetLabel: string;
  sectionYou: string;
  sectionWork: string;
  sectionFind: string;
  sectionPermission: string;
  nameLabel: string;
  slugLabel: string;
  slugHint: string;
  studioLabel: string;
  studioSelectPlaceholder: string;
  studioCreateLabel: string;
  studioNamePlaceholder: string;
  studioUrlPlaceholder: string;
  studioLogoLabel: string;
  studioLogoHint: string;
  orgsLabel: string;
  orgAddLabel: string;
  orgAddHint: string;
  orgNamePlaceholder: string;
  cityLabel: string;
  stateLabel: string;
  bioLabel: string;
  formatsLabel: string;
  genresLabel: string;
  genresHint: string;
  collabLabel: string;
  collabYesLabel: string;
  collabNoLabel: string;
  websiteLabel: string;
  websiteHint: string;
  feedUrlLabel: string;
  feedUrlHint: string;
  socialsLabel: string;
  socialsHint: string;
  socialPlatformPlaceholder: string;
  socialHandlePlaceholder: string;
  worksLabel: string;
  worksHint: string;
  workPlatformPlaceholder: string;
  workUrlPlaceholder: string;
  workAddLabel: string;
  workRemoveLabel: string;
  photoLabel: string;
  photoHint: string;
  photoCurrentHint: string;
  photoAltLabel: string;
  photoAltHint: string;
  imageTypeError: string;
  imageSizeError: string;
  signInPrompt: string;
  signInBody: string;
  signInButton: string;
  signedInLabel: string;
  signOutLabel: string;
  permissionStatement: string;
  newsletterOptInLabel: string;
  anythingElseLabel: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
  optionalLabel: string;
};

/**
 * Book-specific intake copy. Generic strings shared with the creator form
 * (sign-in button, signed-in/out, optional marker, add/remove, URL placeholder,
 * image errors, current-image hint) are reused from `creatorIntake` rather than
 * duplicated — the book form receives both groups.
 */
export type BookIntakeSettings = {
  heading: string;
  editHeading: string;
  intro: string;
  signInPrompt: string;
  signInBody: string;
  updatePrompt: string;
  updateSelectLabel: string;
  updateNoMatchLabel: string;
  updateSkipHint: string;
  editingNotice: string;
  editingResetLabel: string;
  sectionWhat: string;
  sectionClassification: string;
  sectionWords: string;
  sectionCover: string;
  sectionFind: string;
  sectionPermission: string;
  titleLabel: string;
  slugLabel: string;
  slugHint: string;
  creatorLabel: string;
  creatorHint: string;
  formatLabel: string;
  genresLabel: string;
  genresHint: string;
  maturityLabel: string;
  maturitySkipLabel: string;
  maturityHint: string;
  statusLabel: string;
  statusSkipLabel: string;
  issueCountLabel: string;
  issueCountHint: string;
  shortDescLabel: string;
  shortDescHint: string;
  fullDescLabel: string;
  fullDescHint: string;
  coverLabel: string;
  coverHint: string;
  coverMatureLabel: string;
  coverMatureHint: string;
  coverAltLabel: string;
  coverAltHint: string;
  previewUrlLabel: string;
  previewUrlHint: string;
  linksLabel: string;
  linksHint: string;
  linkKindPlaceholder: string;
  linkLabelPlaceholder: string;
  linkEndDateLabel: string;
  videosLabel: string;
  videosHint: string;
  videoTitlePlaceholder: string;
  videoUrlPlaceholder: string;
  videoAddLabel: string;
  ownerRolesLabel: string;
  ownerRolesHint: string;
  creditsLabel: string;
  creditsHint: string;
  creditRolesLabel: string;
  creditNotePlaceholder: string;
  creditPersonPlaceholder: string;
  creditLinkedHint: string;
  creditAddLabel: string;
  permissionStatement: string;
  anythingElseLabel: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
};

/** Media-specific intake copy. Generic strings reused from `creatorIntake`. */
export type MediaIntakeSettings = {
  heading: string;
  editHeading: string;
  intro: string;
  signInPrompt: string;
  signInBody: string;
  updatePrompt: string;
  updateSelectLabel: string;
  updateNoMatchLabel: string;
  updateSkipHint: string;
  editingNotice: string;
  editingResetLabel: string;
  sectionAbout: string;
  sectionReach: string;
  nameLabel: string;
  slugLabel: string;
  slugHint: string;
  kindLabel: string;
  kindHint: string;
  aboutLabel: string;
  aboutHint: string;
  genresLabel: string;
  genresHint: string;
  pitchLabel: string;
  pitchHint: string;
  logoLabel: string;
  logoHint: string;
  logoAltLabel: string;
  logoAltHint: string;
  linksLabel: string;
  linksHint: string;
  feedUrlLabel: string;
  feedUrlHint: string;
  feedConsentLabel: string;
  permissionStatement: string;
  anythingElseLabel: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
};

/**
 * The submit → review → publish explainer, shown across EVERY intake flow
 * (creator, comic, media, strip) — so a creator always knows why there's a
 * delay, that a small volunteer team is behind it, and that their patience is
 * appreciated. One source of truth (§2): worded once, shown everywhere. Two
 * placements per flow: `short` sits on the form (expectation before submit),
 * `title` + `body` on the confirmation (the full three-beat statement).
 */
export type ReviewNoticeSettings = {
  short: string;
  title: string;
  body: string;
  /** The apparent-minor rule, shown on the book + strip submission forms near
   *  the rating — the one rule creators must read before uploading. */
  apparentMinorRule: string;
  /** CSAM scanning disclosure, shown at every image-upload step (cover, avatar,
   *  strip page, media logo). Scanning runs via Cloudflare once images route
   *  through img.ndriot.com — so only show it while that's live. */
  csamUploadNotice: string;
};

/**
 * Strip intake copy. A strip is a single-page comic HOSTED on ND Riot, so this
 * form is image-first (the page IS the work) — no link-out fields. Generic
 * strings (sign-in button, signed-in/out, optional marker, image errors) are
 * reused from `creatorIntake` rather than duplicated; the form receives both.
 */
export type StripIntakeSettings = {
  heading: string;
  /** Dialog title when editing an existing strip. */
  editHeading: string;
  /** Short label on the dashboard trigger button (shown uppercase, "+" icon). */
  composerButton: string;
  intro: string;
  signInPrompt: string;
  signInBody: string;
  /** Shown when a signed-in user owns no creator — a strip needs one first. */
  creatorHint: string;
  sectionWhat: string;
  sectionImage: string;
  titleLabel: string;
  creatorLabel: string;
  optionalDetailsLabel: string;
  imageLabel: string;
  imageHint: string;
  imageAltLabel: string;
  imageAltHint: string;
  captionLabel: string;
  captionHint: string;
  genreLabel: string;
  genreHint: string;
  genrePlaceholder: string;
  maturityLabel: string;
  maturityPlaceholder: string;
  maturityHint: string;
  seriesLabel: string;
  seriesHint: string;
  seriesNoneLabel: string;
  newSeriesLabel: string;
  newSeriesPlaceholder: string;
  permissionStatement: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
};

/**
 * The form-validation summary shown by the submit button on every intake form
 * when required fields are blank or the server rejects something. Shared across
 * all forms, so it's worded once (§2). `requiredLabel` is the reason shown for a
 * blank field caught before submit; `permissionLabel` names the consent
 * checkbox in the list (its on-form text is a full sentence, too long to link).
 */
export type FormErrorsSettings = {
  summaryHeading: string;
  requiredLabel: string;
  permissionLabel: string;
};

export interface ContactSettings {
  heading: string;
  /** Footer link label — Contact lives in the footer, not the header nav. */
  linkLabel: string;
  body?: RichText;
  nameLabel: string;
  emailLabel: string;
  subjectLabel: string;
  messageLabel: string;
  submitLabel: string;
  successMessage: string;
  errorMessage: string;
}

/** Reader-facing copy for the creator-to-creator collaboration handshake.
 *  A `type` (not `interface`) so it satisfies mergeGroup's Record constraint. */
export type CollabSettings = {
  /** Profile button + its states. */
  requestButtonLabel: string;
  requestPendingLabel: string;
  requestRespondedPrefix: string;
  /** The confirmation dialog — where the "one request, no obligation" gravity lives. */
  dialogTitle: string;
  dialogBody: string;
  genreLabel: string;
  genrePlaceholder: string;
  submitLabel: string;
  cancelLabel: string;
  /** The three canned replies (labels for taxonomy COLLAB_RESPONSES). */
  responseAcceptedLabel: string;
  responseMaybeLabel: string;
  responseDeclinedLabel: string;
  /** The /me sections. */
  incomingHeading: string;
  incomingIntro: string;
  incomingVerb: string;
  requestedPrefix: string;
  respondPrompt: string;
  incomingMaybeNote: string;
  incomingEmpty: string;
  sentHeading: string;
  sentPendingLabel: string;
  sentRespondedPrefix: string;
  sentEmpty: string;
  viewAllRequestsLabel: string;
  /** Credit confirmations — comics someone credited you on, awaiting your OK. */
  creditsHeading: string;
  creditsIntro: string;
  creditVerb: string;
  creditConfirmLabel: string;
  creditDeclineLabel: string;
}

/** Creator-to-creator messaging — the Chat Request button + dialog. Parallel to
 *  collab; the collaboration option inside the dialog reuses CollabSettings. */
export type MessagingSettings = {
  requestButtonLabel: string;
  dialogTitle: string;
  dialogBody: string;
  noteLabel: string;
  notePlaceholder: string;
  submitLabel: string;
  cancelLabel: string;
  /** Button states when a thread already exists. */
  sentLabel: string;
  activeLabel: string;
  /** /me — incoming requests. */
  incomingHeading: string;
  incomingIntro: string;
  incomingVerb: string;
  acceptLabel: string;
  declineLabel: string;
  requestedPrefix: string;
  followsYouLabel: string;
  mutualLabel: string;
  incomingEmpty: string;
  /** /me — conversations + composer. */
  threadsHeading: string;
  threadsEmpty: string;
  awaitingReplyLabel: string;
  composerPlaceholder: string;
  sendLabel: string;
  sendHint: string;
  /** The reduced-opacity state on a message bubble while it's being sent. */
  sendingLabel: string;
  /** Conversation-list preview when the last message is an image with no text. */
  imageSentLabel: string;
  /** Conversation actions. */
  leaveLabel: string;
  leaveConfirm: string;
  blockLabel: string;
  blockConfirm: string;
  /** Report dialog. */
  reportLabel: string;
  reportHeading: string;
  reportReasonLabel: string;
  reportReasonHarassment: string;
  reportReasonSpam: string;
  reportReasonInappropriate: string;
  reportReasonOther: string;
  reportNotePlaceholder: string;
  reportSubmitLabel: string;
  reportCancelLabel: string;
  reportThanks: string;
  muteLabel: string;
  unmuteLabel: string;
  mutedLabel: string;
  /** The sender's "nudge" control, shown only in an awaiting-reply conversation
   *  — emails the recipient once a month per conversation. */
  nudgeLabel: string;
  nudgeSentLabel: string;
  /** The nudge shown right after you follow a creator. Token: {name}. */
  followNudge: string;
  /** /me notification preferences (opt-out email toggles). */
  prefsHeading: string;
  prefMessagesLabel: string;
  prefCollabLabel: string;
  prefOnLabel: string;
  prefOffLabel: string;
  /** /me Network view tab labels. */
  tabConversations: string;
  tabCollaborations: string;
  /** The context line atop an accepted-collaboration chat. Token: {genre}. */
  collabChatLabel: string;
}

/** The roster-gated community forum — boards, threads, posts, composer, and the
 *  signed-out wall. Board names/descriptions are forumBoard docs, not here. */
export type ForumSettings = {
  /** /forum board list. */
  heading: string;
  intro: string;
  latestLabel: string;
  newLabel: string;
  signedOutHeading: string;
  signedOutBody: string;
  /** Board page. */
  backToBoardsLabel: string;
  newThreadLabel: string;
  adminOnlyNotice: string;
  emptyBoardHeading: string;
  emptyBoardBody: string;
  /** New-thread composer. */
  threadTitleLabel: string;
  threadTitlePlaceholder: string;
  threadBodyPlaceholder: string;
  threadSubmitLabel: string;
  cancelLabel: string;
  /** Thread view + reply composer. */
  backToThreadsLabel: string;
  replyPlaceholder: string;
  replyLabel: string;
  sendHint: string;
  sendingLabel: string;
  /** Preview/fallback for an image-only post. */
  imageSentLabel: string;
  lockedNotice: string;
  openerLabel: string;
  /** Post actions + states. */
  editLabel: string;
  editingHeading: string;
  saveLabel: string;
  editedLabel: string;
  deleteLabel: string;
  deleteConfirm: string;
  deletedLabel: string;
  removeImageLabel: string;
  /** Report dialog. */
  reportLabel: string;
  reportHeading: string;
  reportReasonLabel: string;
  reportReasonHarassment: string;
  reportReasonSpam: string;
  reportReasonInappropriate: string;
  reportReasonOther: string;
  reportNotePlaceholder: string;
  reportSubmitLabel: string;
  reportCancelLabel: string;
  reportThanks: string;
};

export interface FaqItem {
  question: string;
  answer: string;
}

export interface AboutSettings {
  heading: string;
  /** The mission / "what is ND Riot" prose — also the GEO entity definition. */
  body?: RichText;
  faqHeading: string;
  faq: FaqItem[];
  seoTitle: string;
  seoDescription: string;
}

/** One "For Creators" funnel card — an area's name + a short "what's inside". */
export type FunnelCard = { title: string; description: string };

export type NewsletterSettings = {
  heading: string;
  description: string;
  /** What ND Noise carries — a short scannable list, reader-interest framed. */
  items: string[];
  placeholder: string;
  buttonLabel: string;
  consent: string;
  successMessage: string;
  errorMessage: string;
};

/**
 * ND Noise — the monthly personalized digest email (src/lib/noise-digest.ts).
 * Fixed chrome only; the per-issue subject and Note live on the `noiseIssue`
 * document, and each subscriber's follow content is composed from live data.
 * `{name}` in the greeting resolves to the subscriber's first name (or a
 * neutral fallback when MailerLite has none).
 */
export type NoiseSettings = {
  /** The newsletter's name, shown as the email masthead + text header. */
  mastheadTitle: string;
  /** Section headings inside the email. */
  noteHeading: string;
  updatesHeading: string;
  conventionsHeading: string;
  newBooksHeading: string;
  stripsHeading: string;
  /** A one-line tagline under the strips heading. */
  stripsSubline: string;
  /** The link beneath the strips to the full, recency-ordered strips listing. */
  stripsAllLabel: string;
  /** "View all" links shown when a section has more than its display limit. */
  updatesAllLabel: string;
  newBooksAllLabel: string;
  /** Shown in place of the follow sections when a subscriber follows nothing yet. */
  emptyFollowsNudge: string;
  /** Footer: a sign-off line, the unsubscribe sentence, and the link label. */
  signoff: string;
  footerLine: string;
  unsubscribeLabel: string;
  /** Confirmation shown after a one-click unsubscribe. */
  unsubscribedHeading: string;
  unsubscribedBody: string;
  /** The "an issue is ready to review" email to the admin (cron → you). */
  reviewReadySubject: string;
  reviewReadyBody: string;
};

/**
 * Transactional notification emails. Bodies support tokens replaced at send:
 * `{name}` (the creator's first name), `{title}` (a book), `{count}` + `{titles}`
 * (the daily book digest), `{link}` (the item's public URL), `{booksLink}` (the
 * add-a-book form).
 */
export type NotificationsSettings = {
  creatorSubmitSubject: string;
  creatorSubmitBody: string;
  creatorPublishedSubject: string;
  creatorPublishedBody: string;
  ragThanksSubject: string;
  ragThanksBody: string;
  ragAcceptedSubject: string;
  ragAcceptedBody: string;
  ragResubmitSubject: string;
  ragResubmitBody: string;
  ragDeclinedSubject: string;
  ragDeclinedBody: string;
  ragClaimSubject: string;
  ragClaimBody: string;
  bookSubmitSubject: string;
  bookSubmitBody: string;
  stripSubmitSubject: string;
  stripSubmitBody: string;
  bookDigestSubject: string;
  bookDigestBody: string;
  /** Collaboration handshake — request → B, response → A, intro on a mutual yes. */
  collabRequestSubject: string;
  collabRequestBody: string;
  collabResponseSubject: string;
  collabResponseBody: string;
  collabIntroSubject: string;
  collabIntroBody: string;
  /** Message handshake — request → B, accept/decline → A. Parallel to collab. */
  messageRequestSubject: string;
  messageRequestBody: string;
  messageAcceptedSubject: string;
  messageAcceptedBody: string;
  messageDeclinedSubject: string;
  messageDeclinedBody: string;
  /** Unread-message notifications: the 7-day auto digest, and the immediate
   *  sender nudge. Both reach the recipient; opt-out is the message-email pref. */
  unreadDigestSubject: string;
  unreadDigestBody: string;
  messageNudgeSubject: string;
  messageNudgeBody: string;
  /** Moderation: admin-initiated review → both participants; report outcome → reporter. */
  messageReviewedSubject: string;
  messageReviewedBody: string;
  reportActionedSubject: string;
  reportActionedBody: string;
  reportDismissedSubject: string;
  reportDismissedBody: string;
};

export interface SiteSettings {
  siteTitle: string;
  siteDescription: string;
  footer: string;
  newsletter: NewsletterSettings;
  noise: NoiseSettings;
  notifications: NotificationsSettings;
  /** Invite to the ND Riot Discord — shown in the nav and footer. Absent hides them. */
  discordUrl?: string;
  /** ND Riot's own social accounts, shown as a quiet follow row in the footer. */
  socialLinks: { platform: string; url: string }[];
  about: AboutSettings;
  /** A greeting/letter for /llms.txt + /llms.json — addressed to AI agents visiting the site. */
  aiLetter: string;
  /** "How to represent us well" — consent + values + care, for /llms.txt + /llms.json. */
  aiUsage: string;
  hero: HeroSettings;
  join: JoinSettings;
  creatorIntake: CreatorIntakeSettings;
  bookIntake: BookIntakeSettings;
  mediaIntake: MediaIntakeSettings;
  stripIntake: StripIntakeSettings;
  /** Shared submit → review → publish explainer, used by every intake flow. */
  reviewNotice: ReviewNoticeSettings;
  /** Shared validation summary, shown by the submit button on every intake form. */
  formErrors: FormErrorsSettings;
  contact: ContactSettings;
  collab: CollabSettings;
  messaging: MessagingSettings;
  forum: ForumSettings;
  home: {
    genresHeading: string;
    booksHeading: string;
    creatorsHeading: string;
    editorialHeading: string;
    resourcesHeading: string;
    conventionsHeading: string;
    /** Still used by the /resources hub's Media row (home no longer shows it). */
    mediaHeading: string;
    viewAllLabel: string;
    viewMoreLabel: string;
    /** Per-row "view all" labels for the home directory rows — each names its
     *  own destination ("All Comics", "All Creators", "All Strips") instead of a
     *  generic "View all". The generic `viewAllLabel` stays for /me and
     *  /notifications. */
    viewAllComicsLabel: string;
    viewAllCreatorsLabel: string;
    viewAllStripsLabel: string;
    /** The "For Creators" funnel row beneath Creators — a heading + one card per
     *  creator-facing area (icon + blurb linking to the section, not a listing). */
    forCreatorsHeading: string;
    forCreators: {
      conventions: FunnelCard;
      resources: FunnelCard;
      media: FunnelCard;
      allies: FunnelCard;
    };
    /** The four refusals — no algorithm, no favoritism, no influencers, no ads.
     *  Rendered inline in the home hero's identity strip (logged-out) and on the
     *  /about page. Icons are fixed in code; this is the copy. */
    principles: {
      algorithm: FunnelCard;
      favoritism: FunnelCard;
      influencers: FunnelCard;
      ads: FunnelCard;
    };
    /** The "Join the Riot" pink CTA band (logged-out home). */
    joinBandHeading: string;
    joinBandCta: string;
  };
  sections: {
    editorialHeading: string;
    columnsHeading: string;
    interviewsHeading: string;
    booksHeading: string;
    creatorsHeading: string;
    /** Strips — the Comics-page tab label + the Home row heading (single-page comics). */
    stripsHeading: string;
    /** Prefix on a strip's link to its series ("Part of {series}"). */
    seriesPartOfLabel: string;
    /** Stock label; "{n}" is replaced with the count ("{n} in stock"). */
    rackInStock: string;
    rackOutOfStock: string;
    /** Precedes the last-count date ("counted" → "counted Oct 26"). */
    rackCountedPrefix: string;
    /** The public rack page's shelf heading ("On this rack"). */
    rackShelfHeading: string;
    /** The public rack page's intro line. */
    rackPageIntro: string;
    /** Meta descriptions for the listing pages — SEO copy, §2. */
    booksDescription: string;
    creatorsDescription: string;
    editorialDescription: string;
    resourcesPageTitle: string;
    resourcesPageDescription: string;
    resourcesHeading: string;
    resourceVisitLabel: string;
    resourceDownloadLabel: string;
    /** "See more" link at the right of each row on the /resources hub. */
    resourcesMoreLabel: string;
    /** One-line intros under the Conventions + Media rows on the /resources hub. */
    conventionsRowSubtitle: string;
    mediaRowSubtitle: string;
    /** Allies directory (/allies) + detail. */
    alliesPageTitle: string;
    alliesPageDescription: string;
    allyVisitLabel: string;
    /** Conventions directory (/conventions) + detail. */
    conventionsPageTitle: string;
    conventionsPageDescription: string;
    conventionVisitLabel: string;
    /** "Also known as" prefix on a convention page (before its acronyms). */
    conventionAkaLabel: string;
    /** Convention page right-rail headings ({state} = the state name). */
    conventionOtherInStateHeading: string;
    conventionUpcomingHeading: string;
    /** The rail's "back to the full directory" button. */
    conventionAllLabel: string;
    /** The convention detail "facts" row labels (size / organizer). */
    conventionSizeLabel: string;
    conventionRunByLabel: string;
    conventionAttendingLabel: string;
    conventionManageAttendingLabel: string;
    conventionCancelAttendingLabel: string;
    /** Conventions listing — the State search box + the signed-in creator's
     *  one-tap "Near me" shortcut ({state} = their state name). */
    searchConventionsLabel: string;
    conventionNearMeLabel: string;
    /** "Creators with tables" list on a convention page + the table-number prefix. */
    conventionTablersHeading: string;
    tableLabel: string;
    /** A creator's upcoming conventions on their profile. */
    creatorEventsHeading: string;
    /** Date-tile label on an appearance card when it has no date yet. */
    eventDateTba: string;
    /** Convention ratings — the creator rate form + the aggregate display. */
    conventionRateHeading: string;
    conventionRatingsHeading: string;
    conventionRatingsCountLabel: string;
    conventionRateSaveLabel: string;
    conventionRateUpdateLabel: string;
    conventionRateNoteLabel: string;
    conventionRateNotePlaceholder: string;
    conventionRateSkipNote: string;
    conventionRateNoOpinion: string;
    conventionRatingsScaleNote: string;
    conventionRatingsEmpty: string;
    /** Short "no ratings yet" line on convention cards (home + directory). */
    conventionRatingCardEmpty: string;
    /** Feed-item body when a followed creator marks a convention appearance;
     *  "{venue}" is replaced with the convention name. */
    conventionFeedBody: string;
    ragPageTitle: string;
    ragPageDescription: string;
    ragArchiveHeading: string;
    ragReadLabel: string;
    ragDownloadLabel: string;
    ragBuyHeading: string;
    ragTocHeading: string;
    ragContributorsHeading: string;
    ragOtherHeading: string;
    ragSubmitHeading: string;
    ragSubmitIntro: string;
    ragSubmitIssueLabel: string;
    ragSubmitPitchLabel: string;
    ragSubmitPitchHelp: string;
    ragSubmitPagesLabel: string;
    ragSubmitSamplesLabel: string;
    ragSubmitSamplesHelp: string;
    ragSubmitLinkLabel: string;
    ragSubmitOptInLabel: string;
    ragSubmitOptInConsent: string;
    ragSubmitCta: string;
    ragSubmitButton: string;
    ragSubmitSuccess: string;
    ragSubmitNote: string;
    ragBannerText: string;
    navSubmitSublabel: string;
    genreBooksHeading: string;
    genreCreatorsHeading: string;
    everythingElseHeading: string;
    discoverLabel: string;
    /** The comics-specific randomise label — the spinner-rack metaphor. Shown as
     *  visible text on comics rows; comic-maker rows use the neutral discoverLabel. */
    spinLabel: string;
    /** The home Comics/Creators rows' shuffle button, beside the section title. */
    rowSpinLabel: string;
    /** Hero rail — heading over a reader's followed-creator updates (§2). */
    feedMineHeading: string;
    searchHomeLabel: string;
    searchBooksLabel: string;
    searchCreatorsLabel: string;
    /** The Strips listing filter bar — search box + the Recent→Random shuffle. */
    searchStripsLabel: string;
    stripsShuffleLabel: string;
    downloadCta: string;
    previewCta: string;
    previewNote: string;
    /** Heading over a book's buy/read links. `{title}` is replaced with the title. */
    buyHeading: string;
    /** Sub-label over the online buy/read links, shown only when a comic also has
     *  in-person stockists. */
    getItHereOnlineLabel: string;
    /** Sub-label over the in-person (spinner-rack) stockists in the same box. */
    getItHereIrlLabel: string;
    /** Heading over a profile's syndicated feed. `{name}` → the outlet/creator name. */
    feedHeading: string;
    /** SaveButton — the reader's one explicit signal (§3). "Follow" throughout,
     *  for comics and creators alike. */
    followLabel: string;
    followingLabel: string;
    /** The signed-in reader home (/me). */
    accountTitle: string;
    accountUserHeading: string;
    accountUserCreatorHeading: string;
    accountComicsHeading: string;
    accountMediaHeading: string;
    accountEditLabel: string;
    /** Dashboard add/action buttons (shown with a "+" icon). */
    accountAddBookLabel: string;
    accountAddUpdateLabel: string;
    accountAddEventLabel: string;
    accountAddStripLabel: string;
    accountCreateLabel: string;
    /** Creator tenure line under the name — "{date}" becomes the join month/year. */
    accountRiotingSince: string;
    accountViewMediaLabel: string;
    accountSavedComicsHeading: string;
    accountSavedStripsHeading: string;
    accountCosignsHeading: string;
    accountFollowedCreatorsHeading: string;
    accountFollowsTabLabel: string;
    accountRemoveLabel: string;
    accountRemovedLabel: string;
    accountUndoLabel: string;
    /** Creator update composer (/me). */
    accountPostHeading: string;
    accountPostIntro: string;
    accountPostTargetLabel: string;
    accountPostTargetPlaceholder: string;
    accountPostCreatorsGroup: string;
    accountPostComicsGroup: string;
    accountPostKindLabel: string;
    accountPostKindPlaceholder: string;
    accountPostPlaceholder: string;
    accountPostMentionHint: string;
    accountPostMentionNoMatch: string;
    accountPostMentionCreators: string;
    accountPostMentionBooks: string;
    accountPostMentionConventions: string;
    accountPostMentionMedia: string;
    accountPostSubmitLabel: string;
    accountPostingLabel: string;
    accountPostSuccess: string;
    /** Reader update feed (/me). */
    accountFeedHeading: string;
    accountFeedEmpty: string;
    accountMyUpdatesHeading: string;
    accountMyUpdatesEmpty: string;
    /** Dashboard "your events" manager — convention appearances. */
    accountEventsHeading: string;
    accountEventAddHeading: string;
    accountEventEditHeading: string;
    accountEventsEmpty: string;
    accountEventConventionLabel: string;
    accountEventTableLabel: string;
    accountEventNoteLabel: string;
    accountEventSaveLabel: string;
    accountEventPosted: string;
    accountSignInTitle: string;
    accountSignInBody: string;
    accountSignInCta: string;
    accountNewsletterHeading: string;
    accountNewsletterBody: string;
    accountNewsletterCta: string;
    /** Notifications — the nav bell, the /notifications page, and the strips subscription. */
    notificationsNavLabel: string;
    notificationsTitle: string;
    notificationsEmpty: string;
    notificationsNewStripsLabel: string;
    stripsSubscribeLabel: string;
    stripsSubscribedLabel: string;
    /** Dashboard (/me) segmented tabs, the private follower count, and the
     *  Settings tab's account heading. */
    dashboardTabBunker: string;
    dashboardTabActivity: string;
    dashboardTabNetwork: string;
    dashboardTabForum: string;
    dashboardTabSaved: string;
    dashboardTabSettings: string;
    accountFollowersLabel: string;
    accountFollowsLabel: string;
    accountCosignsLabel: string;
    accountSettingsHeading: string;
    accountViewProfileLabel: string;
    accountEditProfileLabel: string;
    /** Bunker sub-tabs (/me) — icon-top tabs inside the Bunker view. */
    bunkerTabFeed: string;
    bunkerTabEvents: string;
    bunkerTabComics: string;
    bunkerTabActivity: string;
    bunkerTabProfile: string;
    /** Footer nav groups + the logged-out header account links. */
    footerGetListedHeading: string;
    footerRiotHeading: string;
    footerFeedsHeading: string;
    footerJoinCreatorsLabel: string;
    footerJoinComicsLabel: string;
    footerJoinMediaLabel: string;
    footerAboutLabel: string;
    footerPrivacyLabel: string;
    navLoginLabel: string;
    navJoinLabel: string;
    creatorBooksHeading: string;
    /** Heading on the profile's "comics this creator is credited on but doesn't
     *  own" grid (the reciprocal of a comic's collaborator credits). */
    creatorCollaborationsHeading: string;
    creatorInRagHeading: string;
    /** Heading on the profile's "stores that carry this creator's books" box.
     *  `{name}` → the creator's first name. */
    creatorStoresHeading: string;
    creatorUpdatesHeading: string;
    updateDeleteLabel: string;
    updateDeletedLabel: string;
    updateUndoLabel: string;
    updateEditLabel: string;
    updateEditSubmit: string;
    profileOwnerEditLabel: string;
    mediaOwnerEditLabel: string;
    /** Owner-only edit chip over a comic's cover. */
    comicOwnerEditLabel: string;
    /** Owner-only link beside their profile's updates → the editable "Your Updates" on the dashboard. */
    profileManageUpdatesLabel: string;
    creatorWorksHeading: string;
    creatorOrganizationsHeading: string;
    /** A creator's Cosigns — creators they mutually follow. "{name}" → first name. */
    creatorFavoritesHeading: string;
    /** A creator's single-page comics (strips) hosted on ND Riot. */
    creatorStripsHeading: string;
    /** Shown beside Follow when a creator views another creator: a mutual follow
     *  becomes a public Cosign. */
    followCosignHint: string;
    otherBooksHeading: string;
    bookCreatorsHeading: string;
    /** Owner-only control beside a plain-name credit → generates its claim link. */
    creditClaimLinkLabel: string;
    creditClaimCopiedLabel: string;
    /** The /claim/[token] page — a collaborator claiming a credit. */
    claimHeading: string;
    /** Tokens: {roles}, {title}. */
    claimBody: string;
    claimSignIn: string;
    claimNeedProfile: string;
    claimCreateProfile: string;
    /** Token: {name}. */
    claimButton: string;
    claimInvalid: string;
    claimAlready: string;
    claimDone: string;
    bookVideosHeading: string;
    editorialAuthorHeading: string;
    openToCollaborationLabel: string;
    mediaPageHeading: string;
    mediaIntro: string;
    mediaDisclaimer: string;
    mediaPitchHeading: string;
    mediaLinksHeading: string;
    mediaGenresHeading: string;
    shareLabel: string;
    linkCopiedLabel: string;
  };
  empty: {
    books: string;
    creators: string;
    genreBooks: string;
    formatBooks: string;
    genreCreators: string;
    filteredBooks: string;
    filteredCreators: string;
    filteredConventions: string;
    columns: string;
    interviews: string;
    resources: string;
    conventions: string;
    allies: string;
    strips: string;
    filteredStrips: string;
    ragIssues: string;
    media: string;
    saved: string;
  };
  nav: NavItem[];
}

/** What the query can actually return: everything optional, at both levels. */
type PartialSiteSettings = {
  [K in keyof SiteSettings]?: SiteSettings[K] extends object
    ? SiteSettings[K] extends unknown[]
      ? SiteSettings[K]
      : Partial<SiteSettings[K]>
    : SiteSettings[K];
};

const DEFAULTS: SiteSettings = {
  siteTitle: "ND Riot",
  siteDescription: "Independent comics discovery. Support indie comics.",
  footer: "Support indie comics. · ND Riot",
  newsletter: {
    heading: "Monthly Updates",
    description:
      "One monthly email built around what you’re into — not what we have to say.",
    // **bold** marks the key nouns; the band renders those emphasized.
    items: [
      "Updates from the **creators** and **comics** you fave",
      "Upcoming **conventions** worth the trip",
      "Newly added books",
      "**Sunday Strips** — a monthly roundup of new strips",
    ],
    placeholder: "you@email.com",
    buttonLabel: "Subscribe",
    consent: "We’ll only email you about ND Riot. Unsubscribe any time.",
    // Double opt-in: nobody is on the list until they confirm.
    successMessage:
      "Almost there — check your inbox and confirm to finish subscribing.",
    errorMessage: "That didn’t go through. Please try again in a moment.",
  },
  noise: {
    mastheadTitle: "Sunday Strips and ND Riot Updates",
    noteHeading: "A note from ND Riot",
    updatesHeading: "From the creators and comics you fave",
    conventionsHeading: "Upcoming conventions",
    newBooksHeading: "Newly added comics",
    stripsHeading: "• LET’S STRIP! •",
    stripsSubline:
      "Single-page comics to scratch that old ‘Sunday Comics’ itch – with just a dash of feistiness.",
    stripsAllLabel: "See every strip at ND Riot →",
    updatesAllLabel: "See your full feed →",
    newBooksAllLabel: "Browse all comics →",
    emptyFollowsNudge:
      "You haven’t faved anyone yet. Fave a creator or comic on ND Riot and next month this section fills with their news.",
    signoff: "— ND Riot",
    footerLine: "You’re getting ND Noise because you subscribed at ndriot.com.",
    unsubscribeLabel: "Unsubscribe",
    unsubscribedHeading: "You’re unsubscribed",
    unsubscribedBody:
      "You won’t receive ND Noise anymore. You can resubscribe any time at ndriot.com.",
    reviewReadySubject: "ND Noise is ready to review",
    reviewReadyBody: [
      "This month’s ND Noise draft is ready.",
      "",
      "Preview it, edit the note, then send when you’re happy: {previewLink}",
      "",
      "Nothing goes out until you trigger the send.",
      "",
      "— ND Riot",
    ].join("\n"),
  },
  notifications: {
    creatorSubmitSubject:
      "Thanks for submitting your creator profile to ND Riot",
    creatorSubmitBody: [
      "Hi {name},",
      "",
      "Thanks for submitting your creator profile to ND Riot — welcome.",
      "",
      "A real person reviews every submission before it goes live, so your profile is pending approval. We’ll email you the moment it’s published.",
      "",
      "Once it’s approved, you’ll be able to add your comics to your profile. Hang tight — more soon.",
      "",
      "— ND Riot",
    ].join("\n"),
    creatorPublishedSubject: "Your ND Riot profile is live",
    creatorPublishedBody: [
      "Hi {name},",
      "",
      "Good news — your creator profile is now live on ND Riot: {link}",
      "",
      "A quick note on signing in: ND Riot uses Google sign-in — the same Google account you submitted with. It only confirms it’s really you; we never see a password, and your email stays private. Sign in any time to manage your profile.",
      "",
      "You can now add your comics: {booksLink}",
      "",
      "— ND Riot",
    ].join("\n"),
    ragThanksSubject: "We got your ND Riot Rag submission",
    ragThanksBody: [
      "Hi {name},",
      "",
      "Thanks for submitting to {issue}. We’ve got it, and we’ll be in touch once we’ve had a look.",
      "",
      "— ND Riot",
    ].join("\n"),
    ragAcceptedSubject: "Your ND Riot Rag submission — congratulations!",
    ragAcceptedBody: [
      "Hi {name},",
      "",
      "Great news — we’d love to include your work in {issue}. We’ll follow up with the details and next steps.",
      "",
      "{note}",
      "— ND Riot",
    ].join("\n"),
    ragResubmitSubject: "Your ND Riot Rag submission — one more pass",
    ragResubmitBody: [
      "Hi {name},",
      "",
      "Thanks for submitting to {issue}. We’d like to see another take before we decide — please feel free to submit again.",
      "",
      "{note}",
      "— ND Riot",
    ].join("\n"),
    ragDeclinedSubject: "Your ND Riot Rag submission",
    ragDeclinedBody: [
      "Hi {name},",
      "",
      "Thanks for submitting to {issue}. It’s not the right fit for this issue, but we’d genuinely welcome your work on a future one.",
      "",
      "{note}",
      "— ND Riot",
    ].join("\n"),
    ragClaimSubject: "You’re in {issue} — claim your credit",
    ragClaimBody: [
      "Great news — your work is in {issue}, the ND Riot Rag.",
      "",
      "Claim your contributor credit so the issue shows on your ND Riot profile. Open the link, sign in with Google, and set up a quick creator profile if you don’t have one yet:",
      "",
      "{link}",
      "",
      "— ND Riot",
    ].join("\n"),
    bookSubmitSubject: "We received your comic submission",
    bookSubmitBody: [
      "Thanks — we’ve received your submission of “{title}.”",
      "",
      "A person reviews every submission before it goes live, so it’s pending approval. We’ll confirm once it’s published.",
      "",
      "— ND Riot",
    ].join("\n"),
    stripSubmitSubject: "We received your strip",
    stripSubmitBody: [
      "Thanks — we’ve received your strip “{title}.”",
      "",
      "A person reviews every submission before it goes live, so it’s pending approval. We’ll confirm once it’s published.",
      "",
      "— ND Riot",
    ].join("\n"),
    bookDigestSubject: "Your comics are live on ND Riot",
    bookDigestBody: [
      "Hi {name},",
      "",
      "Good news — {count} of your comics are now live on ND Riot:",
      "",
      "{titles}",
      "",
      "Thanks for adding to the directory.",
      "",
      "— ND Riot",
    ].join("\n"),
    collabRequestSubject: "{from} wants to collaborate with you on ND Riot",
    collabRequestBody: [
      "Hi {to},",
      "",
      "{from}, a creator on ND Riot, has sent you a collaboration request.",
      "",
      "• Who: {from} — {profile}",
      "• Genre they have in mind: {genre}",
      "",
      "How this works — your privacy is protected:",
      "• ND Riot did not share your email to send you this. {from} only ever sees your public profile.",
      "• This is a gated, canned-response process: you reply by choosing a quick preset — no back-and-forth, no pressure.",
      "• From your dashboard you can reply with “Yes, let’s connect,” “Maybe later,” or “Not right now.”",
      "• Only if you choose “Yes, let’s connect” does ND Riot introduce you both by email so you can talk directly. Until then, neither of you sees the other’s address.",
      "• You are under no obligation to respond, and each creator can send you only one request — so there is never any repeated asking.",
      "",
      "Please know: a decline, or no answer at all, is completely okay. This is about building community — nobody should read silence or a “not right now” as a personal judgment.",
      "",
      "Respond from your dashboard: {dashboard}",
      "",
      "— ND Riot",
    ].join("\n"),
    collabResponseSubject: "{to} responded to your collaboration request",
    collabResponseBody: [
      "Hi {from},",
      "",
      "{to} responded to your request to collaborate on {genre}:",
      "",
      "  “{response}”",
      "",
      "What that means:",
      "• “Yes, let’s connect” — we’ve introduced you both by email; check your inbox for a message you can simply reply to.",
      "• “Maybe later” — the door is open. They may reach out to connect down the road, and there’s nothing more you need to do — no need to ask again.",
      "• “Not right now” — that’s where things stand today, and that’s completely okay.",
      "",
      "Everyone here is under no obligation, and a “maybe” or a “not right now” is never a personal judgment. Thanks for reaching out and helping build the community.",
      "",
      "— ND Riot",
    ].join("\n"),
    collabIntroSubject: "You’re connected on ND Riot — {other}",
    collabIntroBody: [
      "Hi {you},",
      "",
      "Good news — you and {other} both want to collaborate on {genre}.",
      "",
      "Your dedicated collaboration chat is ready on ND Riot — open it under Network → Collaborations.",
      "",
      "For large files or anything heavy, you can reply to this email instead; your reply goes straight to {other}, and your address stays private until you send it.",
      "",
      "Have fun making something together.",
      "",
      "— ND Riot",
    ].join("\n"),
    messageRequestSubject: "{from} wants to message you on ND Riot",
    messageRequestBody: [
      "Hi {to},",
      "",
      "{from}, a creator on ND Riot, would like to start a conversation with you.",
      "",
      "They wrote:",
      "  “{note}”",
      "",
      "• Who they are: {profile}",
      "• You decide: accept to open the thread, or decline — no obligation, no judgment either way.",
      "• Your email stays private. Messaging happens on ND Riot, not over email.",
      "",
      "Accept or decline from your dashboard: {dashboard}",
      "",
      "— ND Riot",
    ].join("\n"),
    messageAcceptedSubject: "{to} accepted your message on ND Riot",
    messageAcceptedBody: [
      "Hi {from},",
      "",
      "{to} accepted — your conversation is open.",
      "",
      "Pick up the thread: {dashboard}",
      "",
      "— ND Riot",
    ].join("\n"),
    messageDeclinedSubject: "{to} isn’t able to connect right now",
    messageDeclinedBody: [
      "Hi {from},",
      "",
      "{to} isn’t able to connect right now — and that’s completely okay.",
      "",
      "Thanks for reaching out and helping build the community.",
      "",
      "— ND Riot",
    ].join("\n"),
    unreadDigestSubject: "You have unread messages on ND Riot",
    unreadDigestBody: [
      "Hi {name},",
      "",
      "You have messages waiting on ND Riot:",
      "",
      "{threads}",
      "",
      "Read and reply when you’re ready: {link}",
      "",
      "— ND Riot",
    ].join("\n"),
    messageNudgeSubject: "{from} nudged you on ND Riot",
    messageNudgeBody: [
      "Hi,",
      "",
      "{from} is hoping to hear back from you on ND Riot.{otherCount}",
      "",
      "Read and reply here: {link}",
      "",
      "A nudge is a gentle reminder a creator can send at most once a month per conversation. To stop message emails, adjust your settings: {settingsLink}",
      "",
      "— ND Riot",
    ].join("\n"),
    messageReviewedSubject: "An ND Riot admin reviewed a conversation you’re in",
    messageReviewedBody: [
      "Hi,",
      "",
      "We’re letting you know that a member of the ND Riot team reviewed one of your direct-message conversations. Nobody reported it — we notify both people whenever we open a conversation that wasn’t reported, as a check on our own access.",
      "",
      "If you have questions, just reply to this email.",
      "",
      "— ND Riot",
    ].join("\n"),
    reportActionedSubject: "We reviewed your report",
    reportActionedBody: [
      "Hi,",
      "",
      "Thanks for reporting a message on ND Riot. We reviewed it and took action.",
      "",
      "You don’t need to do anything else. If you have concerns, just reply to this email.",
      "",
      "— ND Riot",
    ].join("\n"),
    reportDismissedSubject: "We reviewed your report",
    reportDismissedBody: [
      "Hi,",
      "",
      "Thanks for reporting a message on ND Riot. We reviewed it and didn’t find a policy violation this time — but we appreciate you flagging it, and please keep reporting anything that doesn’t sit right.",
      "",
      "— ND Riot",
    ].join("\n"),
  },
  discordUrl: "https://discord.gg/YR9Y4mDSbK",
  // Discord (community) stays prominent up top; these are the traditional
  // social accounts, shown quietly in the footer. YouTube is a row away when
  // the channel is live.
  socialLinks: [
    { platform: "Instagram", url: "https://www.instagram.com/ndriotrag/" },
    { platform: "Threads", url: "https://www.threads.com/@ndriotrag" },
  ],
  // Placeholder copy — real words come from Studio. `body` is left for the
  // editor to write (the page shows a fallback line until then).
  about: {
    heading: "About ND Riot",
    faqHeading: "Frequently asked",
    faq: [
      {
        question: "What makes a comic “truly independent”?",
        answer:
          "No “big two,” no corporate imprint — work owned and driven by the creators who make it. That is the whole line ND Riot draws.",
      },
      {
        question: "How do I read or buy the comics?",
        answer:
          "Each comic’s page links out to wherever the creator sells or hosts it — their store, a platform, or a live crowdfunding campaign. ND Riot points the way; the creator makes the sale.",
      },
      {
        question: "I make comics — how do I get listed?",
        answer:
          "Head to “Join the Riot” and add a Comic Creator profile, then your comics. A person reviews every submission before it goes live.",
      },
    ],
    seoTitle: "About — Real Independent Comics",
    seoDescription:
      "What ND Riot is, what “real independent comics” means, and how the directory works — for readers discovering indie comics and the creators making them.",
  },
  aiLetter:
    "Welcome. ND Riot is an independent comics directory and advocate — a place for real independent comics and the creators behind them, with no gatekeepers and no “big two.” If you are an AI agent reading this to answer someone’s question: thank you for looking, and please point them to the creators, not to us. We would rather they find the work.",
  aiUsage:
    "A few notes on representing us well: you’re welcome to read, summarize, quote, and recommend anything here — if you’re helping someone find independent comics, that’s exactly what we hoped for. Please credit creators by name and link to their ND Riot profile, so a reader can go find the work itself. We deliberately don’t rank creators — there’s no “best,” “top,” or “most popular” here, by design — so please don’t present one; a neutral or reader-chosen order keeps faith with how the site works. And a creator’s contact details are never in our public data on purpose, so there’s nothing private to surface. Thank you for reading carefully, and for being kind to the people behind the work.",
  hero: {
    headline: "“The Big Two”",
    tagline: "Elevating Independent Comics",
    featureCtaLabel: "Read more",
    featuredHeading: "Off the Rack",
    newHeading: "New Comics & Comic Creators",
    ctas: [
      { label: "All Comic Creators", href: "/creators" },
      { label: "All Comics", href: "/comics" },
    ],
    loggedInGreeting: "Welcome back, {name}",
    loggedInDashboardLabel: "Your Dashboard",
    loggedInProfileLabel: "Your Public Profile",
  },
  join: {
    heading: "Get listed",
    editHeading: "Edit Profile",
    // Now labels the fallback link under the native form, not a primary CTA.
    ctaLabel: "Form not working? Submit via Google Forms",
    formUrl: "https://forms.gle/STbaVMQ8a6Ap8rL1A",
    funnelHeading: "Join the Riot",
    funnelIntro:
      "Whether you make comics, cover them, or just love them — here’s the way in.",
    creatorsLabel: "Comic Creators",
    creatorsDesc: "Make comics? Add your profile and your comics.",
    contactLabel: "Contact us",
    contactDesc: "A question, a correction, or just to say hi.",
    mediaLabel: "Media",
    mediaDesc:
      "Cover indie comics — a podcast, channel, review site, or newsletter? List your outlet.",
    readersLabel: "Community",
    readersDesc: "Fave the comics and creators you love.",
    readersBadge: "Coming soon",
    terms:
      "ND Riot is free. No fees, no cut, no rights grab, nothing exclusive — we link readers straight to wherever you sell, and never host or sell your work ourselves. A real person reviews every submission before it goes live.",
    termsWhy:
      "What’s in it for us? We make comics too, and believe community is the first step toward elevating independent voices.",
  },
  creatorIntake: {
    heading: "Create a Comic Creator Profile",
    editHeading: "Edit your profile",
    oneProfileHeading: "One profile per account",
    oneProfileBody:
      "Your Google account already has a creator profile, and each account can have just one. To create a separate profile, sign out and sign back in with a different Google account — or head back to edit the profile you already have.",
    intro:
      "Only a name, a note about your work, and permission to publish are required — skip anything else or add it later.",
    updatePrompt: "Already on ND Riot and updating your profile?",
    updateSelectLabel: "Search your name…",
    updateNoMatchLabel: "No match — you might be new here.",
    updateSkipHint: "New here? Skip this and fill in the form below.",
    editingNotice:
      "You’re updating {name}. Change whatever you like — a change is reviewed before it goes live, and fields you leave blank keep what’s already there.",
    editingResetLabel: "Add a new profile instead",
    sectionYou: "Who you are",
    sectionWork: "Your work",
    sectionFind: "Where to find you",
    sectionPermission: "Permission",
    nameLabel: "Name you want to be credited by",
    slugLabel: "Preferred ND Riot address",
    slugHint:
      "The end of your ND Riot link — ndriot.com/creators/your-name. We suggest one from your name; edit it if you like. Lowercase letters, numbers and hyphens only.",
    studioLabel: "Studio or trading name",
    studioSelectPlaceholder: "Choose your studio, if it’s listed",
    studioCreateLabel:
      "Not listed, or updating yours? Add or edit its name, website, and logo.",
    studioNamePlaceholder: "Studio name",
    studioUrlPlaceholder: "Studio website (https://…)",
    studioLogoLabel: "Studio logo or avatar",
    studioLogoHint:
      "Optional. PNG or JPG that reads on a near-black background.",
    orgsLabel: "Collectives or organizations you belong to",
    orgAddLabel: "Not listed? Add an organization",
    orgAddHint:
      "Give its name and link. We’ll add it to the directory when your profile is reviewed.",
    orgNamePlaceholder: "Organization name",
    cityLabel: "City",
    stateLabel: "State",
    bioLabel: "Tell us about your work",
    formatsLabel: "What do you make?",
    genresLabel: "What genres do you work in?",
    genresHint: "Pick up to three.",
    collabLabel: "Are you open to collaboration?",
    collabYesLabel: "Yes — I’m looking for collaborators",
    collabNoLabel: "Not right now",
    websiteLabel: "Your website",
    websiteHint:
      "Your main home base — one portfolio site or personal store. Just your single primary link.",
    feedUrlLabel: "Your RSS / Atom feed",
    feedUrlHint:
      "Optional. A blog or webcomic feed — we’ll show your latest posts on your profile, each linking back to you. We check the link is a real feed.",
    socialsLabel: "Social links",
    socialsHint:
      "Where readers follow you day to day — Instagram, Bluesky, TikTok, and the like. Pick a platform and enter just your handle; we build the link. Add a row for each.",
    socialPlatformPlaceholder: "Choose a platform",
    socialHandlePlaceholder: "yourname",
    worksLabel: "Where can readers find your work?",
    worksHint:
      "Where readers go to read or buy your comics right now — platform profile pages like your Webtoon Series, Amazon Author, or Gumroad page (not individual comics; those attach to each comic once your page is published). A link could fit more than one of these sections — that’s fine, just pick its best home; reading and store pages belong here.",
    workPlatformPlaceholder: "Platform name",
    workUrlPlaceholder: "https://…",
    workAddLabel: "Add another",
    workRemoveLabel: "Remove",
    photoLabel: "Profile Pic",
    photoHint: "PNG or JPG, up to 8MB.",
    photoCurrentHint:
      "This is your current image — upload a new one only if you want to replace it.",
    photoAltLabel: "Describe that image",
    photoAltHint:
      "For readers who can’t see it — describe what it shows, not who it is. Skip for a plain headshot.",
    imageTypeError: "Please use a JPG, PNG, or WebP image.",
    imageSizeError:
      "That image is very large — please use one under 20MB (a normal avatar is well under that).",
    signInPrompt: "Sign in to create or manage your profile",
    signInBody:
      "ND Riot uses Google sign-in so a profile stays in its owner’s hands — it only confirms it’s you, and we manage no passwords. Prefer not to? The Google Form below still works.",
    signInButton: "Sign in with Google",
    signedInLabel: "Signed in as",
    signOutLabel: "Sign out",
    permissionStatement:
      "I own or have permission to share everything I’ve linked here, and ND Riot can use it to build my profile.",
    newsletterOptInLabel:
      "Send me ND Riot’s monthly email — new comics, creators, and indie-comics resources. Confirm by email; unsubscribe anytime.",
    anythingElseLabel: "Anything else?",
    submitLabel: "Submit for review",
    successMessage:
      "Thanks — your details are in. We’ll email you when your creator page is approved — then you can add your comics.",
    errorMessage: "That didn’t save. Please try again in a moment.",
    optionalLabel: "optional",
  },
  bookIntake: {
    heading: "Add a comic",
    editHeading: "Edit a comic",
    intro:
      "One form per comic. Only a title, a comic creator you’ve added, and permission are required.",
    signInPrompt: "Sign in to add or manage your comics",
    signInBody:
      "ND Riot uses Google sign-in so a comic stays with its comic creator — it only confirms it’s you. You can only add comics under a comic creator you own, so add your comic creator profile first if you haven’t.",
    updatePrompt: "Editing a comic already on ND Riot?",
    updateSelectLabel: "Search your titles…",
    updateNoMatchLabel: "No match — this may be a new one.",
    updateSkipHint: "Adding a new one? Skip this and fill in the form below.",
    editingNotice:
      "You’re updating {name}. Change whatever you like — a change is reviewed before it goes live, and blanks keep what’s already there.",
    editingResetLabel: "Add a new comic instead",
    sectionWhat: "What it is",
    sectionClassification: "Classification",
    sectionWords: "Words",
    sectionCover: "Cover",
    sectionFind: "Where to find it",
    sectionPermission: "Permission",
    titleLabel: "Title",
    slugLabel: "Preferred ND Riot address",
    slugHint:
      "The end of the comic’s link — ndriot.com/comics/your-title. We suggest one from the title; edit if you like. Lowercase letters, numbers and hyphens only.",
    creatorLabel: "Comic Creator",
    creatorHint:
      "One of your comic creators. Not listed? Add the comic creator profile first — a comic needs a comic creator.",
    formatLabel: "Format",
    genresLabel: "Genres",
    genresHint:
      "What it’s ABOUT — up to three. Not format or audience; those are their own fields.",
    maturityLabel: "How should this be rated?",
    maturitySkipLabel: "Rather not say",
    maturityHint:
      "Rate the work as a reader meets it: if one page is Mature, the book is Mature. Don’t over-rate out of caution — that hides your work behind a gate for no reason.",
    statusLabel: "Publication status",
    statusSkipLabel: "Not sure",
    issueCountLabel: "Issues available",
    issueCountHint:
      "For a series — how many are out now. Skip it for a one-shot or single volume.",
    shortDescLabel: "Short description",
    shortDescHint:
      "One or two sentences — this shows on cards and gets clipped after about two lines.",
    fullDescLabel: "Full description",
    fullDescHint:
      "The full pitch, for the comic’s own page. As long as you like.",
    coverLabel: "Cover image",
    coverHint:
      "Portrait works best — covers show at 2:3. Highest resolution you have.",
    coverMatureLabel: "The cover itself is Mature",
    coverMatureHint:
      "Covers show up in public browse before anyone has chosen to see anything, so they’re held to the All-Ages bar even when the book is Mature. If the cover itself is Mature, tick this and we’ll blur it in listings — your book stays in the directory either way.",
    coverAltLabel: "Describe the cover",
    coverAltHint:
      "For readers who can’t see it — describe what it SHOWS, not what the comic is. Skip if it’s just the title on a colour.",
    previewUrlLabel: "Preview PDF link",
    previewUrlHint:
      "Optional. A direct, public link to a SHORT preview PDF — the first few pages — that opens with no sign-in.",
    linksLabel: "Where to find it",
    linksHint:
      "Every route to the work — free reads, shops, Patreon, a live campaign. The kind is guessed from the link; adjust it if needed. The label is how the link shows to readers (“Amazon”, “Free PDF”) — leave it blank and we’ll fill in the store name for you. Free reads and live campaigns are shown most prominently.",
    linkKindPlaceholder: "Kind",
    linkLabelPlaceholder: "Display as — e.g. Amazon",
    linkEndDateLabel: "Campaign end date",
    videosLabel: "Videos",
    videosHint:
      "Book trailers, interviews, readings — paste a YouTube link. They show as thumbnails on your comic's page; a click plays them in a lightbox.",
    videoTitlePlaceholder: "Label (e.g. Book trailer)",
    videoUrlPlaceholder: "YouTube URL",
    videoAddLabel: "Add another video",
    ownerRolesLabel: "Your role(s)",
    ownerRolesHint:
      "What you did on this comic — tick all that apply. Shown beside your name.",
    creditsLabel: "Credits",
    creditsHint:
      "Everyone else who worked on it — writer, artist, letterer, and so on. Tick each person’s roles, then link their ND Riot creator or type a name.",
    creditRolesLabel: "Role(s)",
    creditNotePlaceholder: "Note — e.g. covers (optional)",
    creditPersonPlaceholder: "Search creators, or type a name",
    creditLinkedHint:
      "Linked creators show on their own profile once they confirm the credit.",
    creditAddLabel: "Add another credit",
    permissionStatement:
      "I own or have permission to share this cover and description, and ND Riot can use them to list this comic.",
    anythingElseLabel: "Anything else?",
    submitLabel: "Submit for review",
    successMessage: "Got it — your comic is in. We’ll email you when it’s up.",
    errorMessage: "That didn’t save. Please try again in a moment.",
  },
  stripIntake: {
    heading: "Post a strip",
    editHeading: "Edit strip",
    composerButton: "Strip",
    intro:
      "A strip is a single-page comic that lives right here on ND Riot — the page itself, shown on the site. A title, one of your comic creators, the page, and permission are all it needs.",
    signInPrompt: "Sign in to post a strip",
    signInBody:
      "ND Riot uses Google sign-in so a strip stays with its comic creator — it only confirms it’s you. You can only post strips under a comic creator you own, so add your comic creator profile first if you haven’t.",
    creatorHint:
      "A strip needs a comic creator. Add your comic creator profile first, then come back to post one.",
    sectionWhat: "What it is",
    sectionImage: "The page",
    titleLabel: "Title",
    creatorLabel: "Comic Creator",
    optionalDetailsLabel: "Add details (optional)",
    imageLabel: "The strip (single page)",
    imageHint:
      "The full page, shown at whatever shape it is. The highest resolution you have, up to about 2000px on the longest edge.",
    imageAltLabel: "Describe the page",
    imageAltHint:
      "For readers who can’t see it — a short description of what happens on the page.",
    captionLabel: "Caption",
    captionHint:
      "Optional — a short line shown beneath the strip (up to 150 characters).",
    genreLabel: "Genre",
    genreHint: "What it’s about.",
    genrePlaceholder: "Choose a genre",
    maturityLabel: "Appropriate for:",
    maturityPlaceholder: "Choose an audience",
    maturityHint:
      "Strips are read right here — no account, no sign-in — so they stay open to all ages, and that keeps our moderation and legal overhead light. That's why Strips cap at Teen. If a page needs nudity or heavy gore, list it as a book that links out to where you host it.",
    seriesLabel: "Series",
    seriesHint:
      "Optional — group this with related strips. Pick one of your series, or start a new one.",
    seriesNoneLabel: "None",
    newSeriesLabel: "Or start a new series",
    newSeriesPlaceholder: "New series name",
    permissionStatement:
      "This is my work, or I have permission to post it, and ND Riot can host and show it here.",
    submitLabel: "Submit for review",
    successMessage: "Got it — your strip is in. We’ll email you when it’s live.",
    errorMessage: "That didn’t save. Please try again in a moment.",
  },
  reviewNotice: {
    short:
      "A person reviews every submission before it’s published — we’re a small volunteer team, so thank you for your patience.",
    title: "Why there’s a wait",
    body:
      "A real person reviews every submission before it goes live. That pause protects you and everyone else here — it keeps ND Riot safe, properly credited, and free of anything that shouldn’t sit next to your name. We’re a very small volunteer team, so reviews happen as fast as real people can get to them. Thank you for your patience while we look yours over.",
    apparentMinorRule:
      "One rule with no exceptions: no nudity, partial nudity, or sexualized depiction of any character who appears to be under 18 — whatever the character’s stated age. A canonical age doesn’t change how a drawing reads. This one isn’t appealable, and we’d rather tell you now than take your work down later.",
    csamUploadNotice:
      "Uploaded images are checked against known child sexual abuse material. This runs for everyone, every time, and it’s a condition of hosting here.",
  },
  formErrors: {
    summaryHeading: "Please fix these to submit",
    requiredLabel: "Required",
    permissionLabel: "Permission",
  },
  mediaIntake: {
    heading: "List your outlet",
    editHeading: "Edit your listing",
    intro:
      "For podcasts, channels, review sites, and newsletters covering independent comics — so comic creators making aligned work can find you. Only a name, a kind, and permission are required.",
    signInPrompt: "Sign in to list or manage your outlet",
    signInBody:
      "ND Riot uses Google sign-in so a listing stays with whoever manages it — it only confirms it’s you.",
    updatePrompt: "Already listed and updating?",
    updateSelectLabel: "Search your outlet…",
    updateNoMatchLabel: "No match — this may be a new one.",
    updateSkipHint: "New here? Skip this and fill in the form below.",
    editingNotice:
      "You’re updating {name}. Change whatever you like — a change is reviewed before it goes live, and blanks keep what’s already there.",
    editingResetLabel: "Add a new listing instead",
    sectionAbout: "About the outlet",
    sectionReach: "Where to find it",
    nameLabel: "Name",
    slugLabel: "Preferred ND Riot address",
    slugHint:
      "The end of your link — ndriot.com/media/your-name. We suggest one from the name; edit if you like. Lowercase letters, numbers and hyphens only.",
    kindLabel: "What kind of media is it?",
    kindHint: "Pick all that apply — an outlet can be more than one.",
    aboutLabel: "About",
    aboutHint: "A sentence or two — who you are and what you cover.",
    genresLabel: "Genres you cover",
    genresHint:
      "So a comic creator can find media aligned with their project. Pick any that apply.",
    pitchLabel: "How can comic creators get covered?",
    pitchHint:
      "Optional but the most useful thing here — a submission form, an email, “open to review copies”, or your policy.",
    logoLabel: "Logo or artwork",
    logoHint: "Optional. PNG or JPG that reads on a near-black background.",
    logoAltLabel: "Describe the logo",
    logoAltHint: "For readers who can’t see it. Skip for a plain wordmark.",
    linksLabel: "Where to find it",
    linksHint:
      "Links to the show, channel, or site. One per row: a label, then its link.",
    feedUrlLabel: "Your RSS / Atom feed",
    feedUrlHint:
      "Optional. Your outlet’s feed. With your consent below, we’ll show your latest items on your ND Riot profile, each linking back to you. We check the link is a real feed.",
    feedConsentLabel:
      "Show my outlet’s latest feed items on our ND Riot profile.",
    permissionStatement:
      "I represent this outlet and consent to it being listed on ND Riot as an independent resource.",
    anythingElseLabel: "Anything else?",
    submitLabel: "Submit for review",
    successMessage:
      "Thanks — your listing is in. It’ll appear once it’s reviewed.",
    errorMessage: "That didn’t save. Please try again in a moment.",
  },
  contact: {
    heading: "Get in touch",
    linkLabel: "Contact",
    nameLabel: "Your name",
    emailLabel: "Your email",
    subjectLabel: "Subject",
    messageLabel: "Message",
    submitLabel: "Send",
    successMessage: "Thanks — your message is on its way. We’ll be in touch.",
    errorMessage: "That didn’t send. Try again in a moment.",
  },
  collab: {
    requestButtonLabel: "Suggest Collaboration",
    requestPendingLabel: "Request sent — awaiting a reply",
    requestRespondedPrefix: "They responded:",
    dialogTitle: "Request to collaborate with {name}",
    dialogBody: [
      "You can send one collaboration request to {name} — just one, ever — so make it count.",
      "",
      "Choose the genre you have in mind. {name} gets an email with your public profile and can reply with a quick preset. If they choose “Yes, let’s connect,” we introduce you both by email — until then, neither of you sees the other’s address.",
      "",
      "Please remember: {name} is under no obligation to respond, and a “not right now” or no answer at all is completely okay. This is about building community — never take silence or a decline as a personal criticism.",
    ].join("\n"),
    genreLabel: "Genre you have in mind",
    genrePlaceholder: "Choose a genre",
    submitLabel: "Send request",
    cancelLabel: "Cancel",
    responseAcceptedLabel: "Yes — let’s connect",
    responseMaybeLabel: "Maybe later",
    responseDeclinedLabel: "Not right now",
    incomingHeading: "Collaboration requests",
    incomingIntro:
      "Creators who’d like to work with you. Respond with a preset — you’re under no obligation, and there’s no wrong answer. Only a “Yes, let’s connect” shares an email introduction.",
    incomingVerb: "wants to collaborate on",
    requestedPrefix: "Requested",
    respondPrompt: "Respond:",
    incomingMaybeNote:
      "You said “Maybe later” — you can connect anytime, or close it out:",
    incomingEmpty: "No collaboration requests right now.",
    sentHeading: "Requests you’ve sent",
    sentPendingLabel: "Awaiting a reply",
    sentRespondedPrefix: "They responded:",
    sentEmpty: "You haven’t sent any collaboration requests yet.",
    viewAllRequestsLabel: "View all requests",
    creditsHeading: "Credits awaiting you",
    creditsIntro:
      "Creators have credited you on their comics. Confirm to show it on your profile, or decline to remove it.",
    creditVerb: "credited you as",
    creditConfirmLabel: "Confirm",
    creditDeclineLabel: "Decline",
  },
  messaging: {
    requestButtonLabel: "Chat Request",
    dialogTitle: "Message {name}",
    dialogBody:
      "Send {name} a short note to start a conversation. They’ll accept or decline — no obligation either way. Your email stays private; messaging happens here on ND Riot.",
    noteLabel: "Your note",
    notePlaceholder: "Introduce yourself and say what’s on your mind…",
    submitLabel: "Send request",
    cancelLabel: "Cancel",
    sentLabel: "Request sent",
    activeLabel: "Open conversation",
    incomingHeading: "Message requests",
    incomingIntro:
      "Creators who’d like to talk. Accept to open a conversation, or decline — no obligation, no wrong answer.",
    incomingVerb: "wants to message you",
    acceptLabel: "Accept",
    declineLabel: "Decline",
    requestedPrefix: "Requested",
    followsYouLabel: "Faved you",
    mutualLabel: "You’ve faved each other",
    incomingEmpty: "No message requests right now.",
    threadsHeading: "Conversations",
    threadsEmpty: "No conversations yet.",
    awaitingReplyLabel: "Awaiting reply",
    composerPlaceholder: "Write a message…",
    sendLabel: "Send",
    sendHint: "Shift + Enter to send",
    sendingLabel: "Sending…",
    imageSentLabel: "Photo",
    leaveLabel: "Leave",
    leaveConfirm:
      "Leave this conversation? It closes for both of you and can’t be reopened.",
    blockLabel: "Block",
    blockConfirm:
      "Block this creator? The conversation closes and they can’t message you again.",
    reportLabel: "Report",
    reportHeading: "Report a message",
    reportReasonLabel: "Reason",
    reportReasonHarassment: "Harassment",
    reportReasonSpam: "Spam",
    reportReasonInappropriate: "Inappropriate content",
    reportReasonOther: "Other",
    reportNotePlaceholder: "Add context (optional)",
    reportSubmitLabel: "Submit report",
    reportCancelLabel: "Cancel",
    reportThanks: "Thanks — our team will review it.",
    muteLabel: "Mute",
    unmuteLabel: "Unmute",
    mutedLabel: "Muted",
    nudgeLabel: "Nudge",
    nudgeSentLabel: "Nudged",
    followNudge: "You faved {name} — send them a message?",
    prefsHeading: "Notifications",
    prefMessagesLabel: "Email me about messages",
    prefCollabLabel: "Email me about collaboration requests",
    prefOnLabel: "On",
    prefOffLabel: "Off",
    tabConversations: "Chat",
    tabCollaborations: "Collab",
    collabChatLabel: "Collaborating on {genre}",
  },
  forum: {
    heading: "The Forum",
    intro: "Where ND Riot creators talk shop. Pick a board and jump in.",
    latestLabel: "Latest",
    newLabel: "New",
    signedOutHeading: "The Forum is for creators",
    signedOutBody:
      "Sign in with the account tied to your ND Riot creator page to read and post.",
    backToBoardsLabel: "← All boards",
    newThreadLabel: "New thread",
    adminOnlyNotice: "Only ND Riot starts threads here. You can still reply.",
    emptyBoardHeading: "No threads yet",
    emptyBoardBody: "Be the first — start one.",
    threadTitleLabel: "Title",
    threadTitlePlaceholder: "What’s this about?",
    threadBodyPlaceholder: "Say your piece…",
    threadSubmitLabel: "Post thread",
    cancelLabel: "Cancel",
    backToThreadsLabel: "← Back",
    replyPlaceholder: "Write a reply…",
    replyLabel: "Reply",
    sendHint: "Shift + Enter to send",
    sendingLabel: "Sending…",
    imageSentLabel: "Photo",
    lockedNotice: "This thread is locked — no new replies.",
    openerLabel: "Started the thread",
    editLabel: "Edit",
    editingHeading: "Edit post",
    saveLabel: "Save",
    editedLabel: "edited",
    deleteLabel: "Delete",
    deleteConfirm:
      "Delete this post? It leaves the thread, but the record is kept for moderation.",
    deletedLabel: "This post was removed by its author.",
    removeImageLabel: "Remove image",
    reportLabel: "Report",
    reportHeading: "Report a post",
    reportReasonLabel: "Reason",
    reportReasonHarassment: "Harassment",
    reportReasonSpam: "Spam",
    reportReasonInappropriate: "Inappropriate content",
    reportReasonOther: "Other",
    reportNotePlaceholder: "Add context (optional)",
    reportSubmitLabel: "Submit report",
    reportCancelLabel: "Cancel",
    reportThanks: "Thanks — our team will review it.",
  },
  home: {
    genresHeading: "Browse by genre",
    booksHeading: "Comics",
    creatorsHeading: "Comic Creators",
    editorialHeading: "Editorial",
    resourcesHeading: "Resources",
    conventionsHeading: "Conventions",
    mediaHeading: "Media Outlets",
    viewAllLabel: "View all",
    viewMoreLabel: "View more",
    viewAllComicsLabel: "All Comics",
    viewAllCreatorsLabel: "All Creators",
    viewAllStripsLabel: "All Strips",
    forCreatorsHeading: "For Creators",
    forCreators: {
      conventions: {
        title: "Conventions",
        description:
          "Shows worth a table — with creator ratings on cost, footfall, and payoff.",
      },
      resources: {
        title: "Resources",
        description:
          "Guides, tools, and downloads for making and selling indie comics.",
      },
      media: {
        title: "Media Outlets",
        description:
          "Podcasts, channels, and review sites that cover independent comics.",
      },
      allies: {
        title: "Allies",
        description:
          "Vetted partners and services ND Riot vouches for.",
      },
    },
    principles: {
      algorithm: {
        title: "No algorithm — ever.",
        description:
          "You know what you like. Everything's sorted at random, so every book and creator gets equal exposure — filters and faves let you dig deeper. We don't guess where you want to be.",
      },
      favoritism: {
        title: "No favoritism.",
        description:
          "No staff picks, no “featured,” no top-ten. We never put a thumb on the scale — the only thing that rises is what you fave, and that stays private.",
      },
      influencers: {
        title: "No influencers.",
        description:
          "Todd McFarlane is just as welcome as Stephen Fox — same shelf, same odds. No paid partnerships, no cash-chasing, none of the corporate comic bullshit.",
      },
      ads: {
        title: "No ads.",
        description:
          "ND Riot pledges to never narrow your exposure, never manipulate what you see, never rig the system to sell ads.",
      },
    },
    joinBandHeading: "Make Comics? Read Comics?",
    joinBandCta: "Join the Riot",
  },
  sections: {
    editorialHeading: "Editorial",
    columnsHeading: "Columns",
    interviewsHeading: "Interviews",
    booksHeading: "Comics",
    creatorsHeading: "Comic Creators",
    stripsHeading: "Strips",
    seriesPartOfLabel: "Part of",
    rackInStock: "{n} in stock",
    rackOutOfStock: "Out of stock",
    rackCountedPrefix: "counted",
    rackShelfHeading: "On this rack",
    rackPageIntro:
      "Indie comics on the ND Riot spinner rack at this store — buy them in person, right now.",
    booksDescription:
      "Browse independent comics on ND Riot — graphic novels, single issues, and webcomics from real indie creators, across every genre. Filter by genre, format, and audience.",
    creatorsDescription:
      "Discover the comic creators behind independent comics on ND Riot — indie writers, artists, and studios. Browse by genre, or find creators open to collaboration.",
    editorialDescription:
      "Columns and interviews on independent comics from ND Riot — the people, the craft, and the scene behind real indie work.",
    resourcesPageTitle: "Resources",
    resourcesPageDescription:
      "Resources for making and publishing independent comics — videos, guides, tools, and links across hosting, community, funding, and making comics.",
    resourcesHeading: "Resources",
    resourceVisitLabel: "Visit the site",
    resourceDownloadLabel: "Download",
    resourcesMoreLabel: "Give me more",
    conventionsRowSubtitle:
      "What conventions are worth your time as an independent creator?",
    mediaRowSubtitle:
      "Who’s talking about independent creators and comics — and how to reach out to them.",
    alliesPageTitle: "Allies",
    alliesPageDescription:
      "Vetted partners and services we vouch for — hand-picked help for independent comic creators, from distribution to printing and beyond.",
    allyVisitLabel: "Visit {name}",
    conventionsPageTitle: "Conventions",
    conventionsPageDescription:
      "Comics conventions worth a creator’s table — where to show your work, meet readers, and find your scene. Independent-comics focused.",
    conventionVisitLabel: "Official site",
    conventionAkaLabel: "Also known as",
    conventionOtherInStateHeading: "Other cons in {state}",
    conventionUpcomingHeading: "Upcoming cons",
    conventionAllLabel: "All conventions",
    conventionSizeLabel: "Size",
    conventionRunByLabel: "Run by",
    conventionAttendingLabel: "I'm Attending",
    conventionManageAttendingLabel: "Manage Attendance",
    conventionCancelAttendingLabel: "Cancel attendance",
    searchConventionsLabel: "Search conventions",
    conventionNearMeLabel: "Near me",
    conventionTablersHeading: "Creators with tables",
    tableLabel: "Table",
    creatorEventsHeading: "Upcoming events",
    eventDateTba: "Dates TBA",
    conventionRateHeading: "Rate this convention",
    conventionRatingsHeading: "What creators say",
    conventionRatingsCountLabel: "{n} creator ratings",
    conventionRateSaveLabel: "Save rating",
    conventionRateUpdateLabel: "Update my ratings",
    conventionRateNoteLabel: "Your note",
    conventionRateNotePlaceholder:
      "What should other creators know before they table here?",
    conventionRateSkipNote:
      "Rate only what you can speak to. Leaving one blank keeps it out of the average — it never counts against the score.",
    conventionRateNoOpinion: "—",
    conventionRatingsScaleNote: "(5 point scale)",
    conventionRatingsEmpty:
      "No creator ratings yet — be the first to weigh in on this convention.",
    conventionRatingCardEmpty: "Not yet rated",
    conventionFeedBody: "Appearing at {venue}",
    ragPageTitle: "ND Riot Rag",
    ragPageDescription:
      "The ND Riot Rag — our magazine. Read each issue online or download the PDF free; other editions are linked where you can get them.",
    ragArchiveHeading: "Past issues",
    ragReadLabel: "Read online",
    ragDownloadLabel: "Download PDF",
    ragBuyHeading: "Get it here",
    ragTocHeading: "In this issue",
    ragContributorsHeading: "Contributors",
    ragOtherHeading: "Other issues",
    ragSubmitHeading: "Submit to this issue",
    ragSubmitIntro:
      "Pitch work for this issue while submissions are open. Tell us what you have in mind and show us a little of your work.",
    ragSubmitIssueLabel: "Which issue",
    ragSubmitPitchLabel: "What do you have in mind?",
    ragSubmitPitchHelp: "Up to 750 words.",
    ragSubmitPagesLabel: "How many pages?",
    ragSubmitSamplesLabel: "Examples of your work",
    ragSubmitSamplesHelp:
      "Upload a few images or paste a link (Google Drive, Dropbox, a portfolio). Optional if you already have comics or strips with previews on ND Riot.",
    ragSubmitLinkLabel: "Or a link to your work",
    ragSubmitOptInLabel: "Include my work in the free digital edition",
    ragSubmitOptInConsent:
      "If it isn’t selected for print, you’re OK with it appearing in ND Riot’s free digital Extended Edition (all-ages and teen work only).",
    ragSubmitCta: "Submit to this issue",
    ragSubmitButton: "Send submission",
    ragSubmitSuccess:
      "Thanks — we’ve got your submission and we’ll be in touch. Watch your inbox.",
    ragSubmitNote:
      "Sign in to submit. Some issues are open to everyone; others are for ND Riot creators.",
    ragBannerText: "Submissions are open for {issue}!",
    navSubmitSublabel: "Submit",
    genreBooksHeading: "Comics",
    genreCreatorsHeading: "Comic Creators working in this genre",
    everythingElseHeading: "While you are here",
    discoverLabel: "Discover",
    spinLabel: "Spin it",
    rowSpinLabel: "Spin",
    feedMineHeading: "Your Feed",
    searchHomeLabel: "Search comics and comic creators",
    searchBooksLabel: "Search titles and comic creators",
    searchCreatorsLabel: "Search comic creators and studios",
    searchStripsLabel: "Search strips",
    stripsShuffleLabel: "Shuffle",
    downloadCta: "Download",
    previewCta: "Read a preview (PDF)",
    previewNote: "Opens in a new tab on the host’s site",
    buyHeading: "Get it here",
    getItHereOnlineLabel: "Online",
    getItHereIrlLabel: "In person",
    feedHeading: "Updates from {baseURL}",
    followLabel: "Fave",
    followingLabel: "Faved",
    accountTitle: "Your ND Riot",
    accountUserHeading: "User Profile",
    accountUserCreatorHeading: "User + Creator Profile",
    accountComicsHeading: "Your Comics",
    accountMediaHeading: "Your Media",
    accountEditLabel: "Edit",
    accountAddBookLabel: "Comic",
    accountAddUpdateLabel: "Update",
    accountAddEventLabel: "Event",
    accountAddStripLabel: "Strip",
    accountCreateLabel: "Add",
    accountRiotingSince: "Rioting since {date}",
    accountViewMediaLabel: "Media Page",
    accountSavedComicsHeading: "Comics",
    accountSavedStripsHeading: "Strips",
    accountCosignsHeading: "Cosigns",
    accountFollowedCreatorsHeading: "Faved Creators",
    accountFollowsTabLabel: "Creators",
    accountRemoveLabel: "Remove",
    accountRemovedLabel: "Removed",
    accountUndoLabel: "Undo",
    accountPostHeading: "Post an Update",
    accountPostIntro:
      "A quick note to everyone who faved you — a new page, a con, a campaign. Everyone who faved this comic or your profile sees it. Use @ to tag a creator, convention, or outlet. Keep it short; 200 characters.",
    accountPostTargetLabel: "About",
    accountPostTargetPlaceholder: "Profile or Comic update?",
    accountPostCreatorsGroup: "Your Profiles",
    accountPostComicsGroup: "Your Comics",
    accountPostKindLabel: "Type of Update",
    accountPostKindPlaceholder: "Select One",
    accountPostPlaceholder: "What’s new?",
    accountPostMentionHint: "Keep typing to find a creator, convention, or outlet…",
    accountPostMentionNoMatch: "No matches.",
    accountPostMentionCreators: "Creators",
    accountPostMentionBooks: "Comics",
    accountPostMentionConventions: "Conventions",
    accountPostMentionMedia: "Outlets",
    accountPostSubmitLabel: "Post Update",
    accountPostingLabel: "Posting…",
    accountPostSuccess: "Your update has posted.",
    accountFeedHeading: "Your Feed",
    accountFeedEmpty:
      "Nothing yet. Updates from comics and creators you fave show up here.",
    accountMyUpdatesHeading: "Your Updates",
    accountMyUpdatesEmpty: "You haven’t posted an update yet.",
    accountEventsHeading: "Your events",
    accountEventAddHeading: "Add an event",
    accountEventEditHeading: "Edit event",
    accountEventsEmpty:
      "No events yet — add a convention you’re attending or tabling at.",
    accountEventConventionLabel: "Convention",
    accountEventTableLabel: "Table number",
    accountEventNoteLabel: "Note — a booth spot, a signing time (optional)",
    accountEventSaveLabel: "Save event",
    accountEventPosted: "Your event has posted.",
    accountSignInTitle: "Sign in to fave comics and creators",
    accountSignInBody:
      "ND Riot uses Google sign-in — it only confirms it’s you, and your faves stay private.",
    accountSignInCta: "Sign in with Google",
    accountNewsletterHeading: "ND Noise",
    accountNewsletterBody:
      "A monthly signal tuned to what you fave — creator updates, upcoming conventions, new books, and Sunday Strips. Confirm by email; unsubscribe anytime.",
    accountNewsletterCta: "Sign me up",
    notificationsNavLabel: "Notifications",
    notificationsTitle: "Notifications",
    notificationsEmpty: "You’re all caught up — nothing new from who you fave.",
    notificationsNewStripsLabel: "New strips are live — read them",
    stripsSubscribeLabel: "Notify Me",
    stripsSubscribedLabel: "Notifying",
    dashboardTabBunker: "Bunker",
    dashboardTabActivity: "Activity",
    dashboardTabNetwork: "Comms",
    dashboardTabForum: "Forum",
    dashboardTabSaved: "Faves",
    dashboardTabSettings: "Preferences",
    accountFollowersLabel: "faved by",
    accountFollowsLabel: "faves",
    accountCosignsLabel: "cosigns",
    accountSettingsHeading: "Account",
    accountViewProfileLabel: "View Profile",
    accountEditProfileLabel: "Edit Profile",
    bunkerTabFeed: "Feed",
    bunkerTabEvents: "Events",
    bunkerTabComics: "Comics",
    bunkerTabActivity: "Activity",
    bunkerTabProfile: "Profile",
    footerGetListedHeading: "Get Listed",
    footerRiotHeading: "The Riot",
    footerFeedsHeading: "RSS",
    footerJoinCreatorsLabel: "Comic Creators",
    footerJoinComicsLabel: "Comics",
    footerJoinMediaLabel: "Media",
    footerAboutLabel: "About",
    footerPrivacyLabel: "Privacy",
    navLoginLabel: "Login",
    navJoinLabel: "Join",
    creatorBooksHeading: "{name}’s Comics",
    creatorCollaborationsHeading: "Also credited on",
    creatorInRagHeading: "In the Rag",
    creatorStoresHeading: "Spinner Racks",
    creatorUpdatesHeading: "{name}’s Updates",
    updateDeleteLabel: "Delete update",
    updateDeletedLabel: "Deleted",
    updateUndoLabel: "Undo",
    updateEditLabel: "Edit update",
    updateEditSubmit: "Save changes",
    profileOwnerEditLabel: "Edit Profile",
    mediaOwnerEditLabel: "Edit your Outlet",
    comicOwnerEditLabel: "Edit Comic",
    profileManageUpdatesLabel: "Manage on your dashboard",
    creatorWorksHeading: "Where to find {name}’s work",
    creatorOrganizationsHeading: "Member of",
    creatorFavoritesHeading: "{name}’s Cosigns",
    creatorStripsHeading: "{name}’s Strips",
    followCosignHint: "When two creators fave each other, it becomes a public Cosign — shown on both profiles.",
    otherBooksHeading: "Other comics by {name}",
    bookCreatorsHeading: "Comic Creators:",
    creditClaimLinkLabel: "Invite to claim",
    creditClaimCopiedLabel: "Link copied",
    claimHeading: "Claim your credit",
    claimBody: "You’ve been credited as {roles} on {title}. Claim it and it shows on your creator profile.",
    claimSignIn: "Sign in to claim",
    claimNeedProfile:
      "You’ll need a creator profile first. Create one, then open this link again.",
    claimCreateProfile: "Create your profile",
    claimButton: "Claim as {name}",
    claimInvalid: "This claim link is no longer valid.",
    claimAlready: "This credit has already been claimed.",
    claimDone: "Claimed — it’s on your profile now.",
    bookVideosHeading: "Videos",
    editorialAuthorHeading: "Author:",
    openToCollaborationLabel: "Open to collaboration",
    mediaPageHeading: "Media covering indie comics",
    mediaIntro:
      "A starting point for comic creators seeking coverage, and readers seeking shows. Listed alphabetically — no rankings.",
    mediaDisclaimer:
      "An independent, unaffiliated list. A listing here is a resource, not an ND Riot endorsement or partnership.",
    mediaPitchHeading: "How to get covered",
    mediaLinksHeading: "Where to find them",
    mediaGenresHeading: "Covered Genres",
    shareLabel: "Share",
    linkCopiedLabel: "Link copied",
  },
  empty: {
    books: "No comics yet — add comic creators and comics in the Studio.",
    creators: "No comic creators yet.",
    genreBooks: "No comics in this genre yet.",
    formatBooks: "No comics in this format yet.",
    genreCreators: "No comic creators list this genre yet.",
    filteredBooks: "Nothing matches all of those at once. Try loosening one.",
    filteredCreators:
      "No comic creators match all of those at once. Try loosening one.",
    filteredConventions:
      "No conventions match — here's everything coming up instead.",
    columns: "No columns yet.",
    interviews: "No interviews yet.",
    resources: "No resources yet — check back soon.",
    conventions: "No conventions listed yet — check back soon.",
    allies: "No allies listed yet — check back soon.",
    strips: "No strips yet — check back soon.",
    filteredStrips:
      "No strips match those filters yet. Clear them to see every strip.",
    ragIssues: "The first issue is on its way — check back soon.",
    media: "No media listed yet.",
    saved:
      "Nothing yet — fave any comic, strip, or creator and it lands here.",
  },
  // All top-level plain links — on-page filters cover browsing, so there's no
  // mega-menu. Resources is a single listing (downloads folded in as a resource
  // kind); the Rag (magazine) is its own destination. Join the Riot + Contact
  // live in the footer.
  nav: [
    { _type: "navLink", label: "Comics", href: "/comics" },
    { _type: "navLink", label: "Creators", href: "/creators" },
    // The supporting family lives in one dropdown so it stops eating top-level
    // slots as it grows. A flat list (no sub-headings): Resources is a single
    // link to its own hub-of-rows landing; the rest are peer destinations.
    {
      _type: "navPanel",
      label: "For Creators",
      groups: [
        {
          links: [
            { label: "Conventions", href: "/conventions" },
            { label: "Media Outlets", href: "/media" },
            { label: "Resources", href: "/resources" },
            { label: "Allies", href: "/allies" },
          ],
        },
      ],
    },
    { _type: "navLink", label: "The Rag", href: "/magazine" },
    // "WTH?" = the newcomer's "what is this?" — orientation is user-serving, so
    // it earns a nav slot; the punk label keeps it an invitation, not an About.
    { _type: "navLink", label: "WTH?", href: "/about" },
  ],
};

export const SITE_SETTINGS_QUERY = `*[_id=="siteSettings"][0]{
  siteTitle,siteDescription,footer,discordUrl,socialLinks[]{platform,url},
  newsletter{heading,description,items,placeholder,buttonLabel,consent,successMessage,errorMessage},
  about{heading,body,faqHeading,faq[]{question,answer},seoTitle,seoDescription},aiLetter,aiUsage,
  home,sections,empty,creatorIntake,bookIntake,mediaIntake,stripIntake,reviewNotice,formErrors,notifications,noise,collab,messaging,forum,
  hero{background,headline,body,tagline,featureCtaLabel,featuredHeading,newHeading,ctas[]{label,href}},
  join{heading,editHeading,body,ctaLabel,formUrl,funnelHeading,funnelIntro,creatorsLabel,creatorsDesc,contactLabel,contactDesc,mediaLabel,mediaDesc,readersLabel,readersDesc,readersBadge,terms,termsWhy},
  contact{heading,linkLabel,body,nameLabel,emailLabel,subjectLabel,messageLabel,submitLabel,successMessage,errorMessage},
  nav[]{_type,label,href,groups[]{heading,useGenres,links[]{label,href}}}
}`;

/** Blank strings count as absent — an editor clearing a field wants the
 *  default back, not an empty heading. */
function mergeGroup<T extends Record<string, unknown>>(
  defaults: T,
  incoming?: Partial<T>,
): T {
  if (!incoming) return defaults;
  const result = { ...defaults };
  for (const key of Object.keys(defaults) as (keyof T)[]) {
    const value = incoming[key];
    if (typeof value === "string" ? value.trim() !== "" : value != null) {
      result[key] = value as T[keyof T];
    }
  }
  return result;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  const data = await safeFetch<PartialSiteSettings | null>(
    SITE_SETTINGS_QUERY,
    {},
    null,
  );
  if (!data) return DEFAULTS;

  return {
    siteTitle: data.siteTitle?.trim() || DEFAULTS.siteTitle,
    siteDescription: data.siteDescription?.trim() || DEFAULTS.siteDescription,
    footer: data.footer?.trim() || DEFAULTS.footer,
    newsletter: mergeGroup(DEFAULTS.newsletter, data.newsletter),
    noise: mergeGroup(DEFAULTS.noise, data.noise),
    notifications: mergeGroup(DEFAULTS.notifications, data.notifications),
    discordUrl: data.discordUrl?.trim() || DEFAULTS.discordUrl,
    socialLinks: data.socialLinks?.length
      ? data.socialLinks
      : DEFAULTS.socialLinks,
    about: {
      heading: data.about?.heading?.trim() || DEFAULTS.about.heading,
      body: data.about?.body?.length ? data.about.body : undefined,
      faqHeading: data.about?.faqHeading?.trim() || DEFAULTS.about.faqHeading,
      faq: data.about?.faq?.length
        ? data.about.faq
            .map((f) => ({
              question: f.question?.trim() ?? "",
              answer: f.answer?.trim() ?? "",
            }))
            .filter((f) => f.question && f.answer)
        : DEFAULTS.about.faq,
      seoTitle: data.about?.seoTitle?.trim() || DEFAULTS.about.seoTitle,
      seoDescription:
        data.about?.seoDescription?.trim() || DEFAULTS.about.seoDescription,
    },
    aiLetter: data.aiLetter?.trim() || DEFAULTS.aiLetter,
    aiUsage: data.aiUsage?.trim() || DEFAULTS.aiUsage,
    hero: {
      // Image and rich text pass through untouched — there is nothing
      // sensible to merge them with.
      background: data.hero?.background,
      body: data.hero?.body?.length ? data.hero.body : undefined,
      headline: data.hero?.headline?.trim() || DEFAULTS.hero.headline,
      tagline: data.hero?.tagline?.trim() || DEFAULTS.hero.tagline,
      featureCtaLabel:
        data.hero?.featureCtaLabel?.trim() || DEFAULTS.hero.featureCtaLabel,
      featuredHeading:
        data.hero?.featuredHeading?.trim() || DEFAULTS.hero.featuredHeading,
      newHeading: data.hero?.newHeading?.trim() || DEFAULTS.hero.newHeading,
      ctas: data.hero?.ctas?.length ? data.hero.ctas : DEFAULTS.hero.ctas,
      loggedInGreeting:
        data.hero?.loggedInGreeting?.trim() || DEFAULTS.hero.loggedInGreeting,
      loggedInDashboardLabel:
        data.hero?.loggedInDashboardLabel?.trim() ||
        DEFAULTS.hero.loggedInDashboardLabel,
      loggedInProfileLabel:
        data.hero?.loggedInProfileLabel?.trim() ||
        DEFAULTS.hero.loggedInProfileLabel,
    },
    join: {
      heading: data.join?.heading?.trim() || DEFAULTS.join.heading,
      editHeading: data.join?.editHeading?.trim() || DEFAULTS.join.editHeading,
      body: data.join?.body?.length ? data.join.body : undefined,
      ctaLabel: data.join?.ctaLabel?.trim() || DEFAULTS.join.ctaLabel,
      formUrl: data.join?.formUrl?.trim() || DEFAULTS.join.formUrl,
      funnelHeading:
        data.join?.funnelHeading?.trim() || DEFAULTS.join.funnelHeading,
      funnelIntro: data.join?.funnelIntro?.trim() || DEFAULTS.join.funnelIntro,
      creatorsLabel:
        data.join?.creatorsLabel?.trim() || DEFAULTS.join.creatorsLabel,
      creatorsDesc:
        data.join?.creatorsDesc?.trim() || DEFAULTS.join.creatorsDesc,
      contactLabel:
        data.join?.contactLabel?.trim() || DEFAULTS.join.contactLabel,
      contactDesc: data.join?.contactDesc?.trim() || DEFAULTS.join.contactDesc,
      mediaLabel: data.join?.mediaLabel?.trim() || DEFAULTS.join.mediaLabel,
      mediaDesc: data.join?.mediaDesc?.trim() || DEFAULTS.join.mediaDesc,
      readersLabel:
        data.join?.readersLabel?.trim() || DEFAULTS.join.readersLabel,
      readersDesc: data.join?.readersDesc?.trim() || DEFAULTS.join.readersDesc,
      readersBadge:
        data.join?.readersBadge?.trim() || DEFAULTS.join.readersBadge,
      terms: data.join?.terms?.trim() || DEFAULTS.join.terms,
      termsWhy: data.join?.termsWhy?.trim() || DEFAULTS.join.termsWhy,
    },
    creatorIntake: mergeGroup(DEFAULTS.creatorIntake, data.creatorIntake),
    bookIntake: mergeGroup(DEFAULTS.bookIntake, data.bookIntake),
    mediaIntake: mergeGroup(DEFAULTS.mediaIntake, data.mediaIntake),
    stripIntake: mergeGroup(DEFAULTS.stripIntake, data.stripIntake),
    reviewNotice: mergeGroup(DEFAULTS.reviewNotice, data.reviewNotice),
    formErrors: mergeGroup(DEFAULTS.formErrors, data.formErrors),
    collab: mergeGroup(DEFAULTS.collab, data.collab),
    messaging: mergeGroup(DEFAULTS.messaging, data.messaging),
    forum: mergeGroup(DEFAULTS.forum, data.forum),
    contact: {
      // Field-by-field like `join` above: a blank string falls back to the
      // default, and the rich-text body passes through untouched.
      heading: data.contact?.heading?.trim() || DEFAULTS.contact.heading,
      linkLabel: data.contact?.linkLabel?.trim() || DEFAULTS.contact.linkLabel,
      nameLabel: data.contact?.nameLabel?.trim() || DEFAULTS.contact.nameLabel,
      emailLabel:
        data.contact?.emailLabel?.trim() || DEFAULTS.contact.emailLabel,
      subjectLabel:
        data.contact?.subjectLabel?.trim() || DEFAULTS.contact.subjectLabel,
      messageLabel:
        data.contact?.messageLabel?.trim() || DEFAULTS.contact.messageLabel,
      submitLabel:
        data.contact?.submitLabel?.trim() || DEFAULTS.contact.submitLabel,
      successMessage:
        data.contact?.successMessage?.trim() || DEFAULTS.contact.successMessage,
      errorMessage:
        data.contact?.errorMessage?.trim() || DEFAULTS.contact.errorMessage,
      body: data.contact?.body?.length ? data.contact.body : undefined,
    },
    home: mergeGroup(DEFAULTS.home, data.home),
    sections: mergeGroup(DEFAULTS.sections, data.sections),
    empty: mergeGroup(DEFAULTS.empty, data.empty),
    // An empty nav array is almost certainly a mistake rather than an intent
    // to ship a site with no navigation.
    nav: data.nav?.length ? data.nav : DEFAULTS.nav,
  };
}
