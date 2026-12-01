'use server'

import { auth } from '@/auth'
import { isAdminEmail } from '@/lib/admin'
import { sendEmail } from '@/lib/notify-email'

/**
 * Admin support email — a gated tool for reaching any account directly over a
 * technical issue. It does NOT touch the creator-only messaging identity model:
 * the recipient is an email the admin already has (someone who wrote in), so it
 * works for readers and creators alike, and email is the right channel when the
 * app itself may be the thing that's broken.
 *
 * The body is admin-authored per send (not reader-facing site copy, so §2's CMS
 * rule doesn't apply) — only the short trust signature is a fixed default.
 * Replies route to the team via `sendEmail`'s default reply-to, never to a
 * personal address.
 */
type Result = { ok: true } | { ok: false; error: string }

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
// Admin-tool default (not site copy): tells the recipient the mail is genuine.
const SIGNATURE = '\n\n— The ND Riot team\nndriot.com'

export async function sendSupportEmail(input: {
  to: string
  subject: string
  body: string
}): Promise<Result> {
  const session = await auth()
  if (!isAdminEmail(session?.user?.email)) return { ok: false, error: 'Not authorized.' }

  const to = input.to.trim().toLowerCase()
  const subject = input.subject.trim()
  const body = input.body.trim()
  if (!EMAIL_RE.test(to)) return { ok: false, error: 'Enter a valid email address.' }
  if (!subject) return { ok: false, error: 'Enter a subject.' }
  if (!body) return { ok: false, error: 'Enter a message.' }

  const sent = await sendEmail({
    to,
    subject,
    text: `${body}${SIGNATURE}`,
    // replyTo omitted → defaults to the team inbox, so replies come back to us.
  })
  if (!sent) return { ok: false, error: 'Email failed to send — check the logs and try again.' }
  return { ok: true }
}
