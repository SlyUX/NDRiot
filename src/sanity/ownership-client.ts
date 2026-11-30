import 'server-only'

import { createClient, type SanityClient } from 'next-sanity'

import { apiVersion, projectId } from './env'

/**
 * The ownership map: which verified email may edit which creator document.
 *
 * Lives in a SEPARATE, PRIVATE Sanity dataset (default `ownership`) in the same
 * project — never in the public `production` dataset, because a creator's email
 * is PII and production is world-readable. Same project means the existing
 * write token reaches it; private visibility means only the token can read it.
 *
 * No Studio schema is needed — these are plain data documents written and read
 * over the API, effectively a key-value store keyed by creator id (one owner
 * per creator). Server-only: the token must never reach the browser.
 */

// The private dataset holding the ownership map. Overridable via env, defaulting
// to the provisioned `ndriot_auth` dataset so no extra Vercel var is required.
const OWNERSHIP_DATASET = process.env.SANITY_OWNERSHIP_DATASET ?? 'ndriot_auth'

let cached: SanityClient | null = null

function client(): SanityClient {
  if (cached) return cached
  const token = process.env.SANITY_WRITE_TOKEN ?? process.env.CREATOR_SCRIPT
  if (!token) {
    throw new Error('Missing SANITY_WRITE_TOKEN / CREATOR_SCRIPT — ownership client cannot be created.')
  }
  cached = createClient({
    projectId,
    dataset: OWNERSHIP_DATASET,
    apiVersion,
    useCdn: false,
    token,
  })
  return cached
}

// Google emails are case-insensitive in practice; normalise so a match holds
// regardless of how the address was typed at intake.
const normalizeEmail = (email: string) => email.trim().toLowerCase()

// Ownership is keyed by the PUBLISHED document id. A pending-draft edit can
// reach the gate as `drafts.<id>` (the edit form prepopulates from the draft),
// so strip the prefix before any lookup or it would never match.
const publishedId = (id: string) => id.replace(/^drafts\./, '')

/**
 * Record that `email` owns `creatorId`. One owner per creator (id keyed by the
 * creator), so this is a create-or-replace — set once at creation, or by the
 * admin-approved claim flow. Never called on a plain update.
 */
export async function recordOwnership(email: string, creatorId: string): Promise<void> {
  const owner = normalizeEmail(email)
  if (!owner || !creatorId) return
  await client().createOrReplace({
    _id: `ownership-${creatorId}`,
    _type: 'ownership',
    email: owner,
    creatorId,
  })
}

/**
 * The creator ids this verified email is allowed to edit. Resilient: a missing
 * or unreachable ownership dataset returns none rather than crashing the page
 * that renders the picker (the store isn't provisioned until launch).
 */
export async function creatorsOwnedBy(email: string): Promise<string[]> {
  const owner = normalizeEmail(email)
  if (!owner) return []
  try {
    return (
      (await client().fetch<string[]>(`*[_type=="ownership" && email==$email].creatorId`, {
        email: owner,
      })) ?? []
    )
  } catch (cause) {
    console.error('[ownership] creatorsOwnedBy failed', cause)
    return []
  }
}

/**
 * Whether this verified email owns this creator — the update gate. Fail-CLOSED:
 * any error denies the edit rather than allowing it.
 */
export async function ownsCreator(email: string, creatorId: string): Promise<boolean> {
  const owner = normalizeEmail(email)
  if (!owner || !creatorId) return false
  try {
    const onFile = await client().fetch<string | null>(
      `*[_type=="ownership" && _id==$id][0].email`,
      { id: `ownership-${publishedId(creatorId)}` },
    )
    return onFile === owner
  } catch (cause) {
    console.error('[ownership] ownsCreator failed', cause)
    return false
  }
}

/**
 * The verified email that owns this doc (creator or media), or null. The
 * reverse of the ownership check — used to address a notification to the owner
 * when their doc is published. A book inherits its creator's owner, so callers
 * pass the creator id for a book.
 */
export async function ownerEmailOf(docId: string): Promise<string | null> {
  if (!docId) return null
  try {
    return await client().fetch<string | null>(`*[_id==$id][0].email`, {
      id: `ownership-${publishedId(docId)}`,
    })
  } catch (cause) {
    console.error('[ownership] ownerEmailOf failed', cause)
    return null
  }
}

/**
 * Current owner email for each of these creator ids — `{ [creatorId]: email }`,
 * absent when unclaimed. Batch read for the admin ownership tool. Fail-soft.
 */
export async function ownersOf(creatorIds: string[]): Promise<Record<string, string>> {
  if (creatorIds.length === 0) return {}
  try {
    const rows = await client().fetch<{ creatorId: string; email: string }[]>(
      `*[_type=="ownership" && creatorId in $ids]{creatorId, email}`,
      { ids: creatorIds },
    )
    const out: Record<string, string> = {}
    for (const r of rows ?? []) if (r.creatorId && r.email) out[r.creatorId] = r.email
    return out
  } catch (cause) {
    console.error('[ownership] ownersOf failed', cause)
    return {}
  }
}

/**
 * Every CREATOR owner — `{ email, creatorId }` per claimed creator profile. The
 * one place a plaintext recipient email pairs with a messaging identity, so the
 * unread-message digest cron iterates this. Media owners are excluded (they
 * aren't messaging participants). Fail-soft to none.
 */
export async function allOwners(): Promise<{ email: string; creatorId: string }[]> {
  try {
    const rows = await client().fetch<{ email: string | null; creatorId: string | null }[]>(
      `*[_type=="ownership"]{email, creatorId}`,
    )
    return (rows ?? []).filter(
      (r): r is { email: string; creatorId: string } =>
        Boolean(r.email && r.creatorId?.startsWith('creator-')),
    )
  } catch (cause) {
    console.error('[ownership] allOwners failed', cause)
    return []
  }
}

// The ownership map is keyed by document id, so these generic aliases work for
// any top-level owned type. Books inherit their creator's ownership; media owns
// its own record.
export const ownedDocIds = creatorsOwnedBy
export const ownsDoc = ownsCreator
