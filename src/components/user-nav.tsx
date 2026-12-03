"use client";

import Link from "next/link";
import { useLinkStatus } from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  MessagesSquare,
  SlidersHorizontal,
  type LucideIcon,
} from "lucide-react";

import { FlamingHeart } from "@/components/flaming-heart";
import { cn } from "@/lib/utils";

// Faves ("saved") uses the flaming-heart Fave mark, not a lucide glyph — handled
// as a special case in icon() below. "network" is the Comms tab (messages +
// collaborations + forum), so it takes the chat-bubble glyph.
const ICONS: Record<string, LucideIcon> = {
  network: MessagesSquare,
  settings: SlidersHorizontal,
};

export interface UserNavItem {
  id: string;
  label: string;
  /** An explicit destination (e.g. the Rag submit item → /magazine/<slug>).
   *  Without it the item links to the dashboard view /me?view=<id>. */
  href?: string;
  /** Short text shown in the icon slot instead of a glyph (e.g. the Rag issue
   *  number "003" on the Submit item), in a bold condensed style. */
  iconText?: string;
  /** A count shown as a small badge over the icon — pending actions awaiting
   *  the user (incoming message + collaboration requests). 0/undefined hides it. */
  badge?: number;
  /** Extra path prefixes that also mark this item active — e.g. Comms → /forum,
   *  which lives on its own routes outside /me. */
  matchPrefixes?: string[];
}

function renderIcon(id: string, lit: boolean, avatarUrl?: string | null) {
  if (id === "bunker" && avatarUrl) {
    return (
      <span
        className={cn(
          "relative block size-6 shrink-0 overflow-hidden rounded-full",
          lit && "ring-primary ring-2",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={avatarUrl}
          alt=""
          referrerPolicy="no-referrer"
          className="size-full object-cover"
        />
      </span>
    );
  }
  // Faves — the flaming-heart Fave mark. Color is inherited from the tab's
  // span (below): white when idle, --primary when it's lit.
  if (id === "saved") return <FlamingHeart className="size-5" />;
  const Icon = ICONS[id] ?? LayoutDashboard;
  return <Icon aria-hidden="true" className="size-5" />;
}

/**
 * The inner content of a tab — rendered INSIDE its <Link> so useLinkStatus can
 * read that link's pending state. The fix for the "dead tap": on a slow
 * navigation (every /me?view= switch is a force-dynamic, no-CDN round-trip) the
 * tapped tab lit pink the instant it's pressed, instead of only after the route
 * commits. `lit = active || pending` — the committed-active tab stays pink, and
 * the one being navigated to lights immediately with a motion-safe pulse while
 * it loads. useLinkStatus skips the pending phase when a route is already
 * prefetched/instant, so the pulse shows up exactly when there's a wait to cover
 * and stays quiet otherwise (§10: pulse is motion-safe; reduced motion just gets
 * the instant color). aria-current stays tied to the committed route, not `lit`.
 */
function TabInner({
  item,
  active,
  avatarUrl,
}: {
  item: UserNavItem;
  active: boolean;
  avatarUrl?: string | null;
}) {
  const { pending } = useLinkStatus();
  const lit = active || pending;
  // Icon slot: a number (e.g. the Rag issue "003"), the avatar, or a glyph.
  // Fixed height so every tab's text baseline lands at the same y when the row
  // bottom-aligns, regardless of which lead it uses.
  const lead = item.iconText ? (
    <span className="flex h-6 items-center text-lg leading-none font-black tracking-[-0.06em] tabular-nums">
      {item.iconText}
    </span>
  ) : (
    renderIcon(item.id, lit, avatarUrl)
  );
  return (
    <>
      {/* Labels are always white; the only active cue is the icon — white when
          idle, --primary when lit. At most one committed tab is active, and the
          tapped tab also lights while its navigation is pending. Both surfaces
          this nav sits on clear AA for white and the 3:1 glyph floor for pink:
          --app-nav island (white 12.6:1 / pink 3.4:1), --surface-alt desktop
          bar (white 14.7:1 / pink 3.99:1). Pink stays on the glyph, never the
          small label. */}
      <span
        aria-busy={pending || undefined}
        className={cn(
          "relative flex items-center justify-center transition-colors",
          lit ? "text-primary" : "text-foreground group-hover:text-primary",
          pending && "motion-safe:animate-pulse",
        )}
      >
        {lead}
        {item.badge ? (
          <span
            aria-hidden="true"
            className="bg-primary text-primary-foreground absolute -top-1.5 -right-2 flex min-w-3.5 items-center justify-center px-0.5 text-[9px] font-black leading-none tabular-nums"
          >
            {item.badge > 9 ? "9+" : item.badge}
          </span>
        ) : null}
      </span>
      <span className="text-foreground max-w-[7rem] text-center leading-tight">
        {item.label}
      </span>
    </>
  );
}

/**
 * The persistent "user nav" for signed-in readers — links into the dashboard
 * (/me?view=<id>), on every page: a hybrid of mobile app + informational site.
 * Desktop: a boxed, rounded bar tucked beneath the main nav. Mobile: a fixed
 * rounded island. Icon-on-top / text-beneath; the Bunker tab's icon is the
 * reader's avatar. Round corners + avatar are the app layer's visual voice (§9).
 *
 * Active-aware: on /me the current ?view is highlighted in pink; elsewhere
 * nothing is active (you're on the website, not inside a section).
 */
export function UserNav({
  items,
  avatarUrl,
}: {
  items: UserNavItem[];
  avatarUrl?: string | null;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const onMe = pathname === "/me";
  const currentView = onMe ? (searchParams.get("view") ?? "bunker") : null;

  // Every tab uses a single canonical ?view= URL — Bunker included (/me?view=bunker,
  // not a bare /me). The bare /me and /me?view=bunker are the SAME view, and giving
  // Bunker the bare form made the two representations oscillate: the App Router
  // ping-ponged RSC fetches between /me and /me?view=bunker on a Bunker click
  // (visible as a request storm that stalled navigation). One canonical href per
  // view fixes it. Bare /me still renders Bunker (entry via the logo / sign-in),
  // and currentView below treats it as Bunker so the tab still highlights there.
  const hrefFor = (id: string) => `/me?view=${id}`;

  const tab = (item: UserNavItem, variant: "bar" | "island") => {
    const href = item.href ?? hrefFor(item.id);
    // An href item (the Rag submit shortcut) is active on its path or any
    // sub-path; a dashboard item is active when its ?view= is the current one.
    // matchPrefixes adds more active paths (Comms stays lit on /forum*).
    const base = item.href ? item.href.split("?")[0] : null;
    const active =
      (base
        ? pathname === base || pathname.startsWith(`${base}/`)
        : currentView === item.id) ||
      (item.matchPrefixes?.some(
        (p) => pathname === p || pathname.startsWith(`${p}/`),
      ) ??
        false);
    return (
      <Link
        key={item.id}
        href={href}
        aria-current={active ? "page" : undefined}
        aria-label={
          item.badge ? `${item.label}, ${item.badge} awaiting` : undefined
        }
        className={cn(
          "group focus-visible:ring-ring flex flex-col items-center justify-end gap-1 text-[10px] font-bold tracking-wide uppercase transition-colors focus-visible:ring-2 focus-visible:-outline-offset-2 focus-visible:outline-none",
          variant === "bar" ? "px-3 py-2.5" : "px-2 py-2.5 leading-none",
        )}
      >
        <TabInner item={item} active={active} avatarUrl={avatarUrl} />
      </Link>
    );
  };

  return (
    <>
      {/* Desktop: a plain icon-top tab row beneath the main nav (no box/border/
          extra margin). px-6 outer / max-w inner aligns with content. Left-
          aligned and natural width — the tabs sit together at the left gutter
          rather than stretching across the full width. */}
      <div className="bg-surface-alt border-primary hidden border-b px-6 md:block">
        <nav
          aria-label="Your dashboard"
          className="mx-auto flex max-w-[90rem] items-end justify-center gap-1 py-1"
        >
          {items.map((item) => tab(item, "bar"))}
        </nav>
      </div>

      {/* Phones: fixed rounded island, centered at a fixed 360px width (capped to
          the viewport on very narrow screens), floating clear of rounded device corners
          (esp. iOS). --app-nav is an opaque deep magenta (brand pink darkened) so
          the island reads as a pink app-layer surface but stays legible over
          scrolling content — a translucent pink tint failed that. Contrast
          recorded with the token in globals.css. */}
      <nav
        aria-label="Your dashboard"
        className={cn(
          "border-primary/40 bg-app-nav fixed bottom-[17px] left-1/2 z-40 grid w-[360px] max-w-[calc(100vw-1.5rem)] -translate-x-1/2 items-end rounded-full border px-2 shadow-[0_2px_20px_rgba(0,0,0,0.6)] md:hidden",
          items.length >= 6
            ? "grid-cols-6"
            : items.length === 5
              ? "grid-cols-5"
              : items.length === 4
                ? "grid-cols-4"
                : items.length === 3
                  ? "grid-cols-3"
                  : "grid-cols-2",
        )}
      >
        {items.map((item) => tab(item, "island"))}
      </nav>
    </>
  );
}
