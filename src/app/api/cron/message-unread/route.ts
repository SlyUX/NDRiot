import { fillTokens, sendEmail } from '@/lib/notify-email'
import { getSiteSettings } from '@/lib/site-settings'
import { absoluteUrl } from '@/lib/site-url'
import { client } from '@/sanity/client'
import { unansweredUnread } from '@/sanity/message-client'
import { allOwners } from '@/sanity/ownership-client'
import { getReaderPrefs, setUnreadNotifiedAt } from '@/sanity/reader-prefs-client'

/**
 * Daily unread-message notification cron (Vercel cron). Under-notify by design:
 * a creator is emailed ONLY once an unread message has sat for 7 days, and then
 * not again for another 7 (a per-recipient cooldown shared with the sender
 * nudge, so nobody gets two unread-style emails in a week). One email lists all
 * their unread threads. Gated on the `emailMessages` opt-out. Fail-soft.
 *
 * Guarded by CRON_SECRET (Vercel sends it as a Bearer token).
 */
export const dynamic = 'force-dynamic'

const WEEK_MS = 7 * 24 * 60 * 60 * 1000
const firstName = (name: string): string => name.trim().split(/\s+/)[0] || name.trim()

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET
  if (secret && request.headers.get('authorization') !== `Bearer ${secret}`) {
    return new Response('Unauthorized', { status: 401 })
  }

  const now = Date.now()
  const owners = await allOwners()
  if (owners.length === 0) return Response.json({ sent: 0, due: 0, owners: 0 })

  const n = (await getSiteSettings()).notifications
  let sent = 0
  let due = 0

  for (const { email, creatorId } of owners) {
    const unread = await unansweredUnread(creatorId)
    if (unread.length === 0) continue

    // Trigger only once the OLDEST unread message is at least 7 days old.
    const oldest = unread.reduce(
      (min, t) => (t.oldestUnreadAt < min ? t.oldestUnreadAt : min),
      unread[0].oldestUnreadAt,
    )
    if (now - new Date(oldest).getTime() < WEEK_MS) continue

    const prefs = await getReaderPrefs(email)
    if (!prefs.emailMessages) continue
    // 7-day recipient cooldown, shared with the nudge (either resets it).
    if (prefs.unreadNotifiedAt && now - new Date(prefs.unreadNotifiedAt).getTime() < WEEK_MS)
      continue

    due += 1
    const creator = await client.fetch<{ name: string | null } | null>(`*[_id==$id][0]{name}`, {
      id: creatorId,
    })
    const ok = await sendEmail({
      to: email,
      subject: n.unreadDigestSubject,
      text: fillTokens(n.unreadDigestBody, {
        name: firstName(creator?.name ?? ''),
        threads: unread.map((t) => `• ${t.otherName}`).join('\n'),
        link: absoluteUrl('/me'),
      }),
    })
    if (ok) {
      sent += 1
      await setUnreadNotifiedAt(email, new Date().toISOString())
    }
  }

  return Response.json({ sent, due, owners: owners.length })
}
