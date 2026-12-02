import type { Metadata } from 'next'
import { Suspense } from 'react'

import { ContentCardGrid } from '@/components/content-card-grid'
import { FilterBar } from '@/components/filter-bar'
import { LoadMore } from '@/components/load-more'
import { Section } from '@/components/ui/section'
import { creatorToCard } from '@/lib/card-mappers'
import {
  PAGE_SIZE,
  SHUFFLE_CAP,
  conventionRegionOptions,
  creatorFacets,
  creatorFilters,
  discoverSeed,
  genreOptions,
  hasActiveFilters,
  pageLimit,
  randomSeed,
  seededShuffle,
  type SearchParams,
} from '@/lib/filters'
import { pageMetadata } from '@/lib/page-metadata'
import {
  safeFetch,
  CREATORS_QUERY,
  CREATOR_REGIONS_QUERY,
  FILTERED_CREATORS_QUERY,
  GENRES_WITH_BOOKS_QUERY,
} from '@/lib/queries'
import { auth } from '@/auth'
import { savedItems } from '@/sanity/reader-client'
import { getSiteSettings } from '@/lib/site-settings'
import type { CreatorSummary, Paginated } from '@/lib/types'

export const dynamic = 'force-dynamic'

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings()
  return pageMetadata({
    title: settings.sections.creatorsHeading,
    description: settings.sections.creatorsDescription,
    path: '/creators',
    siteTitle: settings.siteTitle,
  })
}

export default async function CreatorsPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>
}) {
  const params = await searchParams
  const filters = creatorFilters(params)
  const filtering = hasActiveFilters(filters)
  const limit = pageLimit(params)
  // Unfiltered browse is randomly ordered (§3), seeded so Load More is stable;
  // filtering keeps query order so a narrowed set doesn't reshuffle as you page.
  const seed = filtering ? null : (discoverSeed(params, 'sort', 'seed') ?? randomSeed())

  const [result, genresWithBooks, creatorRegions, settings, session] = await Promise.all([
    safeFetch<Paginated<CreatorSummary>>(
      FILTERED_CREATORS_QUERY,
      { ...filters, limit: seed === null ? limit : SHUFFLE_CAP },
      { items: [], total: 0 },
    ),
    safeFetch<string[]>(GENRES_WITH_BOOKS_QUERY, {}, []),
    safeFetch<string[]>(CREATOR_REGIONS_QUERY, {}, []),
    getSiteSettings(),
    auth(),
  ])

  // Card-level Save/Follow (§3: explicit only). Seed each chip from the reader's
  // followed creators; signed out, a tap opens the sign-in modal.
  const email = session?.user?.email ?? null
  const savedIds = email
    ? (await savedItems(email))
        .filter((x) => x.itemType === 'creator')
        .map((x) => x.itemId)
    : []
  const saveConfig = {
    signedIn: Boolean(email),
    savedIds,
    saveLabel: settings.sections.followLabel,
    savedLabel: settings.sections.followingLabel,
    signInCopy: {
      title: settings.sections.accountSignInTitle,
      body: settings.sections.accountSignInBody,
      cta: settings.sections.accountSignInCta,
    },
  }
  const creators = seed === null ? result.items : seededShuffle(result.items, seed).slice(0, limit)

  const fallback =
    filtering && creators.length === 0
      ? await safeFetch<CreatorSummary[]>(CREATORS_QUERY, {}, [])
      : []

  return (
    <div>
      {/* pb-6 + the grid's pt-6 halve the gap so the filters and their results
          read as one group — see the note on the books page. */}
      <Section as="header" padding="md" className="pb-6">
        <h1 className="text-3xl font-black tracking-tighter uppercase md:text-4xl">
          {settings.sections.creatorsHeading}
        </h1>
        <Suspense fallback={null}>
          <FilterBar facets={creatorFacets(genreOptions(genresWithBooks), conventionRegionOptions(creatorRegions))} resultCount={result.total}
            searchLabel={settings.sections.searchCreatorsLabel}
            control="select"
            collapsible
            className="mt-8" />
        </Suspense>
      </Section>

      <ContentCardGrid
        cards={creators.map(creatorToCard)}
        save={saveConfig}
        layout="horizontal"
        columns={4}
        summaryLines={4}
        padding="md"
        className="pt-6"
        footer={
          <LoadMore
            // Carry the seed so paging re-renders the same shuffle, just deeper.
            searchParams={seed === null ? params : { ...params, sort: 'random', seed: String(seed) }}
            shown={creators.length}
            total={result.total}
            pageSize={PAGE_SIZE}
            auto
          />
        }
        emptyMessage={
          filtering ? settings.empty.filteredCreators : settings.empty.creators
        }
        emptyEmphasis={filtering}
      />

      {fallback.length > 0 && (
        <ContentCardGrid
          heading={settings.sections.everythingElseHeading}
          headingSize="sm"
          cards={fallback.slice(0, 8).map(creatorToCard)}
          save={saveConfig}
          layout="horizontal"
          columns={4}
          summaryLines={4}
          padding="md"
          emptyMessage={settings.empty.creators}
        />
      )}
    </div>
  )
}
