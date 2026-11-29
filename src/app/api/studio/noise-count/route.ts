import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { listGroupSubscribers } from "@/lib/mailerlite";

/**
 * ND Noise subscriber count for the Studio Metrics tool.
 *
 * The count needs MailerLite's server API key, so it can't be read from the
 * browser Studio like the Sanity counts. It's gated by the ND Riot admin
 * session (Auth.js): the Studio is served same-origin with the app, so the
 * Metrics tool fetches this with credentials and the admin cookie rides along.
 *
 * This used to verify a Sanity token the Studio forwarded, but a cookie-auth
 * Studio (custom domain + CORS "allow credentials") exposes no token to the
 * browser — so the count always came back blank. Gating on the app's own admin
 * session is what actually works. (Caveat: you must also be signed in to ND
 * Riot in that browser; otherwise the tool shows "—", same as before.)
 */
export const dynamic = "force-dynamic";

export async function GET() {
  const session = await auth();
  if (!isAdminEmail(session?.user?.email)) {
    return Response.json(
      { ok: false, error: "Admin sign-in required." },
      { status: 403 },
    );
  }

  try {
    const subscribers = (await listGroupSubscribers()).length;
    return Response.json({ ok: true, subscribers });
  } catch (cause) {
    console.error("[noise-count] MailerLite lookup failed", cause);
    return Response.json({ ok: true, subscribers: null });
  }
}
