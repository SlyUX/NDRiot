import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { TaxonomyRow } from "@/components/content-card";
import { Button } from "@/components/ui/button";
import type { HeroBook } from "@/lib/types";
import { truncate } from "@/lib/utils";
import { urlFor } from "@/sanity/image";

/**
 * The featured book — on phones it stacks: the full cover on top at its native
 * 2:3 (nothing cropped), title/CTA below (a vertical card). From sm up it's a
 * two-column row — the cover flush left at that same 2:3, title and blurb beside
 * it. The whole panel links to the book.
 *
 * Presentational + client-safe (no server-only deps), so both the server hero
 * and the client SpinnerRack (which swaps it on each spin) can render it.
 */
export function FeatureBook({
  book,
  ctaLabel,
  saveSlot,
}: {
  book: HeroBook;
  ctaLabel: string;
  saveSlot?: ReactNode;
}) {
  const preview =
    truncate(book.descriptionText, 280) ?? truncate(book.shortDescription, 280);
  const href = `/comics/${book.slug}`;

  // Not one big <Link> anymore: Save is a <button> and lives in the text column,
  // which can't sit inside an anchor. So the cover and title link to the book;
  // on phones a stretched overlay link makes the whole card tappable (the Fave
  // button sits above it). `group` keeps the whole-panel hover affordance.
  return (
    <div className="group border-border relative flex h-full flex-col overflow-hidden border bg-black/40 sm:min-h-[26rem] sm:flex-row">
      {/* Phones: full width, flush top; the box is ~10% shorter than 2:3
          (20/27 ≈ 90% of the cover's height), so only the cover's bottom edge
          crops (object-top keeps the head art). sm+: the cover fills the panel
          height at its native 2:3, nothing cropped. */}
      <Link
        href={href}
        aria-label={book.title}
        className="focus-visible:ring-ring bg-muted relative aspect-[20/27] w-full shrink-0 overflow-hidden focus-visible:ring-2 focus-visible:outline-none sm:aspect-[2/3] sm:h-full sm:w-auto"
      >
        {book.cover ? (
          <Image
            src={urlFor(book.cover).width(800).url()}
            alt={book.cover.alt ?? ""}
            fill
            sizes="(max-width: 640px) 100vw, 320px"
            className="object-cover object-top sm:object-center"
            priority
          />
        ) : (
          <div className="h-full w-full" aria-hidden="true" />
        )}
        {book.fundingUrl && (
          <span className="bg-funding pointer-events-none absolute top-2 left-2 z-20 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-black uppercase">
            Now Funding
          </span>
        )}
      </Link>

      {/* Phones only: a stretched link over the whole card so any tap opens the
          book. aria-hidden + tabIndex -1 so it isn't a duplicate stop — the
          cover and title links carry keyboard/assistive access. */}
      <Link
        href={href}
        aria-hidden="true"
        tabIndex={-1}
        className="absolute inset-0 z-10 sm:hidden"
      />

      {/* On phones this block is pinned to the bottom of the cover (absolute, so
          the card height stays the cover's — no black band spilling below) and
          overlays the art under a scrim. From sm up it's the side column.
          pointer-events-none on mobile lets taps fall through to the stretched
          link, except the Fave, which re-enables. */}
      <div className="relative z-20 flex min-w-0 flex-1 flex-col justify-center gap-3 p-4 max-sm:pointer-events-none max-sm:absolute max-sm:inset-x-0 max-sm:bottom-0 max-sm:bg-gradient-to-t max-sm:from-black max-sm:via-black/85 max-sm:to-transparent max-sm:pt-16 sm:p-8">
        {book.creatorName && (
          <p className="text-primary truncate text-xs font-bold tracking-widest uppercase">
            {book.creatorName}
          </p>
        )}
        <Link
          href={href}
          className="focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none"
        >
          <h2 className="text-base leading-tight font-black tracking-tight text-white uppercase group-hover:underline sm:text-2xl lg:text-3xl">
            {book.title}
          </h2>
        </Link>
        {/* Save — on phones it's lifted out of the column to the card's lower-
            right corner, across from the genre; from sm up it sits in the text
            flow under the title (self-start). Re-enables pointer events + lifts
            above the stretched link so it stays tappable. */}
        {saveSlot && (
          <div className="z-30 max-sm:pointer-events-auto max-sm:absolute max-sm:right-4 max-sm:bottom-4 sm:relative sm:self-start">
            {saveSlot}
          </div>
        )}
        {/* Only the top genre on phones, where the column is tight; the full row
            from sm up. */}
        <TaxonomyRow
          genres={book.genres}
          format={book.format}
          className="max-sm:[&>*:nth-child(n+2)]:hidden max-sm:pr-14"
        />
        {/* The blurb is room-permitting: hidden in the tight phone overlay, back
            from sm up. On phones the whole card taps through to the book. */}
        {preview && (
          <p className="hidden text-sm leading-relaxed text-white/85 sm:line-clamp-4 sm:block sm:text-base">
            {preview}
          </p>
        )}
        {/* Primary CTA — the "read it" button. Hidden on phones, where the whole
            overlay card is already tappable; the pink CTA returns from sm up. */}
        <Button
          asChild
          size="sm"
          className="mt-1 hidden self-start font-black tracking-widest uppercase sm:inline-flex"
        >
          <Link href={href}>
            {ctaLabel}
            <ArrowRight
              aria-hidden="true"
              className="size-3.5 transition-transform group-hover:translate-x-0.5 motion-reduce:transform-none"
            />
          </Link>
        </Button>
      </div>
    </div>
  );
}
