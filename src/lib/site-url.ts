/**
 * The site's canonical origin, for absolute URLs.
 *
 * Sitemaps, robots.txt and Open Graph tags all require absolute URLs — a
 * relative path in an OG tag simply does not resolve when a social platform
 * fetches it from its own servers.
 *
 * Vercel exposes the deployment URL, but preview deployments get a different
 * one each time, and a sitemap that points at a preview is worse than none.
 * So the production domain is the default and the env var is the override,
 * not the reverse.
 */
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, '') ?? 'https://ndriot.com'

/** Joins a path onto the origin without doubling or dropping the slash. */
export function absoluteUrl(path: string): string {
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`
}

/**
 * A clickable deep link to a document in the production Studio, for the
 * review-queue notification emails.
 *
 * Uses Sanity's structure-independent `intent/edit` route so it resolves no
 * matter how the desk is laid out, under the production workspace's basePath
 * (`/studio/production`). Pass the PUBLISHED id (e.g. `creator-<slug>`): Studio
 * opens the draft when only a draft exists. We send one whole https URL instead
 * of the raw `drafts.<type>-<slug>` id because mail clients auto-link a bare
 * dotted token into a broken partial link (it snapped at `drafts.creator`).
 */
export function studioEditUrl(type: string, id: string): string {
  return absoluteUrl(`/studio/production/intent/edit/id=${id};type=${type}/`)
}
