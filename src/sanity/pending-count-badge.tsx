import { useEffect, useState, type ComponentType } from 'react'
import { useClient } from 'sanity'
// Deep imports: the '@sanity/icons' barrel is a CJS bundle Turbopack can't read
// named exports from, but each single-icon module is proper ESM.
import { ClockIcon } from '@sanity/icons/Clock'
import { DocumentIcon } from '@sanity/icons/Document'
import { FolderIcon } from '@sanity/icons/Folder'

/**
 * Live "pending" count badges for the Studio desk (src/sanity/structure.ts).
 *
 * Each badge sits in a list item's icon slot and shows how many documents in
 * that area have unpublished changes — new drafts AND published docs with
 * pending edits — so the approval queue is visible per-folder, not just in the
 * top "Pending review" list.
 *
 * Why a raw-perspective client query (not the structure list's filter): Studio
 * lists run under the `drafts` perspective, which rewrites `drafts.foo` → `foo`,
 * so `_id in path("drafts.**")` matches nothing there. Here we own the client,
 * so we pin it to `perspective: 'raw'` and the draft ids keep their prefix.
 * (Same gotcha the Pending-review list dodges via `_originalId`.)
 *
 * Fail-soft: any query/listen error just falls back to the plain icon — a desk
 * row must never throw. When the count is zero we render the same glyph Studio
 * would show anyway, so an empty area looks unchanged.
 */

const API_VERSION = '2024-10-01'

function badge(icon: ComponentType, types?: string[]): ComponentType {
  // Built once per desk item — queries depend only on `types`, known here.
  const scope = types ? '_type in $types && ' : ''
  const params = types ? { types } : {}
  const countQuery = `count(*[${scope}_id in path("drafts.**")])`
  const listenQuery = `*[${scope}_id in path("drafts.**")]{_id}`

  return function PendingCountBadge() {
    const client = useClient({ apiVersion: API_VERSION })
    const [count, setCount] = useState<number | null>(null)

    useEffect(() => {
      const raw = client.withConfig({ perspective: 'raw' })
      let active = true

      const refetch = () => {
        raw
          .fetch<number>(countQuery, params)
          .then((n) => active && setCount(typeof n === 'number' ? n : 0))
          .catch(() => active && setCount(0))
      }

      refetch()
      const sub = raw
        .listen(listenQuery, params, { visibility: 'query', includeResult: false })
        .subscribe({ next: refetch, error: () => {} })

      return () => {
        active = false
        sub.unsubscribe()
      }
    }, [client])

    const Fallback = icon
    if (!count || count < 1) return <Fallback />

    return (
      <span
        aria-label={`${count} pending`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          minWidth: 17,
          height: 17,
          padding: '0 5px',
          borderRadius: 9,
          background: '#f5a623', // Studio's draft/caution orange — matches the status dots
          color: '#1a1200',
          fontSize: 10,
          fontWeight: 700,
          lineHeight: 1,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {count > 99 ? '99+' : count}
      </span>
    )
  }
}

/** The top "Pending review" item — every draft, across all types. */
export const pendingReviewBadge = (): ComponentType => badge(ClockIcon)

/** A content folder — drafts across the folder's types. */
export const folderBadge = (types: string[]): ComponentType =>
  badge(FolderIcon, types)

/** A single-type top-level item (Comics, Press & Media). */
export const typeBadge = (types: string[]): ComponentType =>
  badge(DocumentIcon, types)
