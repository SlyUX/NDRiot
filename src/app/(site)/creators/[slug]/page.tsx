import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SquarePen } from "lucide-react";

import { AlternatingSections } from "@/components/alternating-sections";
import BookLinks from "@/components/book-links";
import { ContentCardGrid } from "@/components/content-card-grid";
import { StripGallery } from "@/components/strip-gallery";
import { CreatorEvents } from "@/components/creator-events";
import { FeedPreview } from "@/components/feed-preview";
import { JsonLd } from "@/components/json-ld";
import { OrganizationLink } from "@/components/organization-link";
import PortableTextBody from "@/components/PortableTextBody";
import { ProfileActions } from "@/components/profile-actions";
import { InitialsAvatar } from "@/components/initials-avatar";
import SocialLinks from "@/components/SocialLinks";
import { SocialIcon } from "@/components/social-icon";
import { SectionHeading } from "@/components/section-heading";
import { UpdateFeed } from "@/components/update-feed";
import { ShareBar } from "@/components/share-bar";
import { Badge } from "@/components/ui/badge";
import { externalHref, hostLabel } from "@/lib/utils";
import { Section } from "@/components/ui/section";
import { bookToCard, creatorToCard, ragIssueToCard } from "@/lib/card-mappers";
import { formatPlace } from "@/lib/place";
import { isUpcomingDate } from "@/lib/conventions";
import { pageMetadata } from "@/lib/page-metadata";
import { GENRES } from "@/lib/taxonomy";
import { auth } from "@/auth";
import { isSaved, savedItems } from "@/sanity/reader-client";
import { mutualCosignIds } from "@/sanity/cosign-client";
import { ownsCreator, creatorsOwnedBy } from "@/sanity/ownership-client";
import { sentRequest, type CollabStatus } from "@/sanity/collab-client";
import { getThread } from "@/sanity/message-client";
import { fetchFeed } from "@/lib/feed-parse";
import {
  safeFetch,
  freshFetch,
  CREATOR_RAG_ISSUES_QUERY,
  CREATOR_QUERY,
  CREATOR_UPDATES_QUERY,
  CREATOR_APPEARANCES_QUERY,
  CREATOR_STRIPS_QUERY,
  CREATOR_COLLABORATIONS_QUERY,
  SAVED_CREATORS_QUERY,
} from "@/lib/queries";
import { getSiteSettings } from "@/lib/site-settings";
import { absoluteUrl } from "@/lib/site-url";
import {
  breadcrumbSchema,
  comicMakerSchema,
  jsonLdGraph,
} from "@/lib/structured-data";
import type {
  CreatorAppearance,
  CreatorCollaboration,
  CreatorDetail,
  CreatorSummary,
  RagIssueSummary,
  StripSummary,
  UpdateFeedItem,
} from "@/lib/types";
import { racksForCreator } from "@/sanity/spinner-public-client";
import { urlFor } from "@/sanity/image";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [creator, settings] = await Promise.all([
    safeFetch<CreatorDetail | null>(CREATOR_QUERY, { slug }, null),
    getSiteSettings(),
  ]);
  if (!creator) return {};
  return pageMetadata({
    title: creator.name ?? "Comic Creator",
    description: creator.bioText,
    path: `/creators/${slug}`,
    siteTitle: settings.siteTitle,
  });
}

export default async function CreatorPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [creator, settings, session] = await Promise.all([
    safeFetch<CreatorDetail | null>(CREATOR_QUERY, { slug }, null),
    getSiteSettings(),
    auth(),
  ]);

  // Real 404 rather than a 200 that says "not found" — search engines and
  // monitoring both read the status code, not the copy.
  if (!creator) notFound();

  const email = session?.user?.email;
  // Saved state + whether the viewer owns this profile (for the owner band).
  // The page is already dynamic + authed, so this is free.
  const [saved, isOwner] = email
    ? await Promise.all([
        isSaved(email, creator._id),
        ownsCreator(email, creator._id),
      ])
    : [false, false];

  // Saved strip ids — so this profile's strip gallery carries the same Save
  // chips + reader button as the /comics Strips tab (§3, explicit only).
  const savedStripIds = email
    ? (await savedItems(email))
        .filter((x) => x.itemType === "strip")
        .map((x) => x.itemId)
    : [];
  const stripSave = {
    signedIn: Boolean(email),
    savedIds: savedStripIds,
    saveLabel: settings.sections.followLabel,
    savedLabel: settings.sections.followingLabel,
    signInCopy: {
      title: settings.sections.accountSignInTitle,
      body: settings.sections.accountSignInBody,
      cta: settings.sections.accountSignInCta,
    },
  };

  // A signed-in creator viewing ANOTHER profile: resolve their own creator id.
  // Used to gate the collab request (below) and the follow-becomes-a-Cosign hint
  // — a mutual creator↔creator follow is what a Cosign now is.
  const viewerCreatorId =
    email && !isOwner ? ((await creatorsOwnedBy(email))[0] ?? null) : null;

  // Collab: any existing request (one per creator, ever → a status line once sent).
  let collab: {
    status: CollabStatus | null;
    response: string | null;
  } | null = null;
  if (viewerCreatorId && creator.openToCollaboration) {
    const collabReq = await sentRequest(viewerCreatorId, creator._id);
    collab = {
      status: collabReq?.status ?? null,
      response: collabReq?.response ?? null,
    };
  }

  // Messaging: any existing thread between the viewer and this creator (parallel
  // to collab; general, not gated on openToCollaboration). Drives the Chat
  // Request button's state — request / sent / open conversation / none.
  const messageThread =
    viewerCreatorId && !isOwner
      ? await getThread(viewerCreatorId, creator._id)
      : null;

  // This creator's Cosigns — the creators they mutually follow (each follows the
  // other), derived from the private save store. Public by definition (both
  // opted in), so safe to surface. Resolved to cards, name-ordered (§3).
  const cosignIds = await mutualCosignIds(creator._id);
  const cosignCards = (
    cosignIds.length
      ? await safeFetch<CreatorSummary[]>(
          SAVED_CREATORS_QUERY,
          { ids: cosignIds },
          [],
        )
      : []
  ).map(creatorToCard);

  // Possessive, personal headings on this page — favorites and works — take the
  // creator's first name via the {name} placeholder in their CMS copy.
  const firstName = (creator.name ?? "").split(" ")[0] || (creator.name ?? "");
  const booksHeading = settings.sections.creatorBooksHeading.replace(
    "{name}",
    firstName,
  );
  const favoritesHeading = settings.sections.creatorFavoritesHeading.replace(
    "{name}",
    firstName,
  );
  const stripsHeading = settings.sections.creatorStripsHeading.replace(
    "{name}",
    firstName,
  );
  const feedHeading = settings.sections.feedHeading
    .replace("{name}", firstName)
    .replace("{baseURL}", hostLabel(creator.feedUrl));
  const updatesHeading = settings.sections.creatorUpdatesHeading.replace(
    "{name}",
    firstName,
  );
  const storesHeading = settings.sections.creatorStoresHeading.replace(
    "{name}",
    firstName,
  );

  // Physical stores (spinner racks) carrying any of this creator's books — the
  // "Stores that carry…" box in the sidebar. Each link carries ?creator=<slug>
  // so the shelf floats this creator's books to the top on arrival (§3-explicit).
  const stores = await racksForCreator(creator._id);
  const storeLinks = stores
    .filter((s) => s.slug)
    .map((s) => ({
      href: `/racks/${s.slug}?creator=${slug}`,
      logoUrl: s.logoUrl,
      storeName: s.storeName ?? "",
      state: s.state ?? "",
    }));

  // Their ND Riot updates — posts targeting this creator or one of their comics.
  // Read-only here, for everyone including the owner: posting and editing live on
  // the dashboard's "Your Updates" (one home for that), which the owner reaches
  // via the anchor link beside this feed.
  const creatorUpdates = await safeFetch<UpdateFeedItem[]>(
    CREATOR_UPDATES_QUERY,
    { creatorId: creator._id, limit: 20 },
    [],
  );

  // Their convention appearances (own docs) — for the Events row, upcoming only.
  const appearances = await freshFetch<CreatorAppearance[]>(
    CREATOR_APPEARANCES_QUERY,
    { creatorId: creator._id },
    [],
  );

  // Their strips (single-page comics hosted here), newest first.
  const strips = await safeFetch<StripSummary[]>(
    CREATOR_STRIPS_QUERY,
    { id: creator._id },
    [],
  );

  // Comics they're credited on but don't own (confirmed collaborator credits) —
  // the reciprocal of a comic's Credits. Alphabetical, never ranked (§3).
  const collaborations = await safeFetch<CreatorCollaboration[]>(
    CREATOR_COLLABORATIONS_QUERY,
    { creatorId: creator._id },
    [],
  );

  // Published ND Riot Rag issues they contributed to — the "In the Rag" row.
  const ragIssues = await safeFetch<RagIssueSummary[]>(
    CREATOR_RAG_ISSUES_QUERY,
    { creatorId: creator._id },
    [],
  );

  // Their own feed (blog, webcomic updates), if they gave one and it's live.
  // Cached for half an hour; a dead or moved feed returns null and shows nothing.
  const feed = creator.feedUrl
    ? await fetchFeed(creator.feedUrl, { revalidate: 1800 })
    : null;

  // The left column (photo, socials + website, genre/format chips). If empty, it
  // collapses so the info column fills the row. Owner shortcuts live in the band
  // above, not here, so ownership no longer forces the column open.
  // Any upcoming convention appearance → show the Events row (auto-expires past).
  const hasEvents = appearances.some(
    (appearance) => appearance.venue && isUpcomingDate(appearance.forDate),
  );

  const hasSidebar = Boolean(
    creator.photo ||
    creator.socials?.length ||
    creator.website ||
    storeLinks.length,
  );

  return (
    <div>
      <JsonLd
        data={jsonLdGraph(
          comicMakerSchema({
            name: creator.name ?? "Comic Creator",
            url: absoluteUrl(`/creators/${slug}`),
            photo: creator.photo,
            bio: creator.bioText,
            socials: creator.socials,
          }),
          breadcrumbSchema([
            { name: "Home", path: "/" },
            { name: "Comic Creators", path: "/creators" },
            {
              name: creator.name ?? "Comic Creator",
              path: `/creators/${slug}`,
            },
          ]),
        )}
      />

      {/* The whole page shares the alternating rhythm (§9). The owner's Edit
          affordance now lives in the identity header below (no separate bar) —
          Dashboard is reached from the user-nav island. */}
      <AlternatingSections>
        {/* pb-4, not the full md bottom padding: the bio sits close beneath. */}
        <Section as="header" padding="md" className="pb-4">
          {/* The identity block and the creator's updates split the row 50/50 from
            tablet up (stretch, so the updates column can match this one's
            height); they stack on phones. */}
          <div className="md:flex md:gap-8">
            <div className="md:w-1/2 md:min-w-0">
              {/* items-start so the portrait's top aligns with the creator name,
                rather than its bottom aligning with the last line of info. */}
              <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
                {/* Owners always get this column (even with an empty profile)
                    so the Edit chip below has its avatar to anchor to. */}
                {(hasSidebar || isOwner) && (
                  // Left-aligned on every size (no mobile centering), sized to the
                  // portrait so the contacts and chips stack neatly beneath it.
                  <div className="flex shrink-0 flex-col items-start gap-3 sm:w-40">
                    {/* relative wrapper holds the clipped image AND the Edit
                        overlay; only the image sub-div clips, so the chip's
                        focus ring isn't cut off at the avatar edge. */}
                    <div className="relative h-40 w-40">
                      <div className="h-full w-full overflow-hidden">
                        {creator.photo ? (
                          <Image
                            src={urlFor(creator.photo)
                              .width(320)
                              .height(320)
                              .url()}
                            alt={
                              creator.photo.alt ?? `Portrait of ${creator.name}`
                            }
                            fill
                            sizes="160px"
                            className="object-cover"
                          />
                        ) : (
                          <InitialsAvatar
                            name={creator.name ?? ""}
                            className="text-6xl"
                          />
                        )}
                      </div>
                      {/* Owner-only: Edit profile, hugging the avatar's
                          bottom-left corner. Pink chip, black icon + label (§9),
                          square (content layer). The visible label is the
                          accessible name, so no aria-label. */}
                      {isOwner && (
                        <Link
                          href={`/join/creators?editing=${encodeURIComponent(
                            creator._id,
                          )}`}
                          className="focus-visible:ring-ring bg-primary text-primary-foreground hover:bg-primary/85 absolute bottom-0 left-0 inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-normal shadow-lg ring-1 ring-black/25 transition-colors focus-visible:ring-2 focus-visible:outline-none"
                        >
                          <SquarePen aria-hidden="true" className="size-4" />
                          {settings.sections.profileOwnerEditLabel}
                        </Link>
                      )}
                    </div>
                    {/* Socials + the website, as icons. */}
                    {(creator.socials?.length || creator.website) && (
                      <div className="-ml-2.5 flex flex-wrap items-center gap-1">
                        <SocialLinks socials={creator.socials} />
                        {creator.website && (
                          <a
                            href={externalHref(creator.website)}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Website"
                            title="Website"
                            className="text-muted-foreground hover:text-primary focus-visible:ring-ring flex size-10 items-center justify-center transition-colors focus-visible:ring-2 focus-visible:outline-none"
                          >
                            <SocialIcon platform="Website" />
                          </a>
                        )}
                      </div>
                    )}

                    {/* Physical stores carrying this creator's books — the teal
                      "Get it here"-style box, IRL list only. Replaces the genre
                      badges here; genres stay visible on the book cards below. */}
                    {storeLinks.length > 0 && (
                      <div className="w-full">
                        <BookLinks
                          irl={storeLinks}
                          heading={storesHeading}
                          framed
                        />
                      </div>
                    )}
                  </div>
                )}
                <div>
                  <h1 className="text-4xl font-black tracking-tighter uppercase">
                    {creator.name}
                  </h1>
                  {creator.studio && (
                    <div className="mt-1">
                      {/* Studio shown as text, not its logo: sitting directly beneath
                    the portrait, a logo competes with the photo above it. */}
                      <OrganizationLink
                        organization={creator.studio}
                        size="md"
                        display="text"
                      />
                    </div>
                  )}
                  {formatPlace(creator.place) && (
                    <p className="text-muted-foreground">
                      {formatPlace(creator.place)}
                    </p>
                  )}

                  {/* Deliberately: "here's where to find me"
                then "and I'm open to collaborate" reads as one thought, so the
                reader connects the invitation to the means of reaching out — no
                icon needed. Only for an explicit yes: `false` and "never
                answered" both mean no badge, since claiming availability nobody
                offered is worse than staying quiet. */}
                  {/* Open-to-collaboration signal. A signed-in creator who can act
                      (viewerCreatorId) gets the Suggest Collaboration BUTTON in the
                      actions row below instead — so the passive badge is shown to
                      everyone else (the owner, readers, signed-out) to keep the
                      public signal without doubling up (§2: say it once). */}
                  {creator.openToCollaboration && !viewerCreatorId && (
                    <div className="mt-3">
                      <Badge
                        variant="outline"
                        className="border-primary/60 text-primary px-2.5 py-0.5 text-[10px] tracking-widest uppercase"
                      >
                        {settings.sections.openToCollaborationLabel}
                      </Badge>
                    </div>
                  )}

                  {creator.bio && (
                    <div className="mt-5">
                      <PortableTextBody value={creator.bio} />
                    </div>
                  )}

                  <div className="mt-5 flex flex-col gap-3">
                    {/* Follow + Chat Request on one row; Share wraps onto its own
                        row beneath at every width (not just mobile) — cleaner.
                        No Follow/Chat on your own profile. Between two creators, a
                        mutual follow becomes a Cosign — see the hint below. */}
                    {!isOwner && (
                      <ProfileActions
                        creatorId={creator._id}
                        creatorName={creator.name ?? ""}
                        saved={saved}
                        signedIn={Boolean(email)}
                        viewerIsCreator={Boolean(viewerCreatorId)}
                        followLabel={settings.sections.followLabel}
                        followingLabel={settings.sections.followingLabel}
                        signInCopy={{
                          title: settings.sections.accountSignInTitle,
                          body: settings.sections.accountSignInBody,
                          cta: settings.sections.accountSignInCta,
                        }}
                        messaging={settings.messaging}
                        collab={settings.collab}
                        genres={GENRES}
                        threadStatus={messageThread?.status ?? null}
                        collabOpen={Boolean(creator.openToCollaboration)}
                        collabStatus={collab?.status ?? null}
                        collabResponse={collab?.response ?? null}
                        dashboardHref="/me"
                      />
                    )}
                    <ShareBar
                      title={creator.name ?? ""}
                      url={absoluteUrl(`/creators/${slug}`)}
                      label={settings.sections.shareLabel}
                      copiedLabel={settings.sections.linkCopiedLabel}
                    />
                  </div>
                  {/* Only a signed-in creator viewing another creator sees this:
                      following each other turns the follow into a public Cosign. */}
                  {viewerCreatorId && (
                    <p className="text-muted-foreground mt-2 max-w-prose text-xs">
                      {settings.sections.followCosignHint}
                    </p>
                  )}
                </div>
              </div>
            </div>
            {creatorUpdates.length > 0 && (
              <div className="relative mt-8 md:mt-0 md:w-1/2 md:min-w-0">
                {/* Absolute on md+ so this column doesn't drive the row height —
                  the info block does, and the feed scrolls to match it (same
                  pink scrollbar as My Feed on home). */}
                <div className="punk-scroll md:absolute md:inset-0 md:overflow-y-auto md:pr-2">
                  <UpdateFeed
                    heading={updatesHeading}
                    emptyLabel=""
                    updates={creatorUpdates}
                    // Read-only for everyone; the owner gets a link to manage them
                    // on the dashboard, where posting + editing live.
                    action={
                      isOwner ? (
                        <Link
                          href="/me#your-updates"
                          className="text-primary focus-visible:ring-ring text-xs font-bold tracking-wide uppercase hover:underline focus-visible:ring-2 focus-visible:outline-none"
                        >
                          {settings.sections.profileManageUpdatesLabel}
                        </Link>
                      ) : undefined
                    }
                  />
                </div>
              </div>
            )}
          </div>
        </Section>

        {!!creator.books?.length && (
          <ContentCardGrid
            heading={booksHeading}
            headingSize="sm"
            cards={creator.books.map(bookToCard)}
            columns={5}
            padding="md"
            emptyMessage={settings.empty.books}
          />
        )}

        {collaborations.length > 0 && (
          <ContentCardGrid
            heading={settings.sections.creatorCollaborationsHeading}
            headingSize="sm"
            cards={collaborations.map((collab) => ({
              ...bookToCard(collab),
              // Credit the role(s) they played, not the owner's name (§3: a
              // factual credit, never a ranking signal).
              eyebrow: collab.roles?.filter(Boolean).join(", ") || undefined,
            }))}
            columns={5}
            padding="md"
            emptyMessage=""
          />
        )}

        {ragIssues.length > 0 && (
          <ContentCardGrid
            heading={settings.sections.creatorInRagHeading}
            headingSize="sm"
            cards={ragIssues.map(ragIssueToCard)}
            columns={5}
            padding="md"
            emptyMessage=""
          />
        )}

        {hasEvents && (
          <Section padding="md">
            <CreatorEvents
              appearances={appearances}
              heading={settings.sections.creatorEventsHeading}
              tableLabel={settings.sections.tableLabel}
              tbaLabel={settings.sections.eventDateTba}
            />
          </Section>
        )}

        {feed && (
          <Section padding="md">
            <FeedPreview heading={feedHeading} entries={feed.entries} />
          </Section>
        )}

        {!!creator.organizations?.length && (
          <Section padding="md">
            <SectionHeading size="sm">
              {settings.sections.creatorOrganizationsHeading}
            </SectionHeading>
            <ul className="flex flex-wrap items-center gap-4">
              {creator.organizations.map((org) => (
                <li key={org._id}>
                  <OrganizationLink organization={org} display="badge" />
                </li>
              ))}
            </ul>
          </Section>
        )}

        {strips.length > 0 && (
          <StripGallery
            strips={strips}
            save={stripSave}
            partOfLabel={settings.sections.seriesPartOfLabel}
            heading={stripsHeading}
            headingSize="sm"
            columns={4}
            padding="md"
            emptyMessage=""
          />
        )}

        {cosignCards.length > 0 && (
          <ContentCardGrid
            heading={favoritesHeading}
            headingSize="sm"
            cards={cosignCards}
            layout="horizontal"
            columns={4}
            summaryLines={4}
            padding="md"
            emptyMessage=""
          />
        )}
      </AlternatingSections>
    </div>
  );
}
