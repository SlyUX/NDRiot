import type { Metadata } from "next";

import { SupportMessageForm } from "@/components/support-message-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Support · ND Riot Admin",
  robots: { index: false },
};

/**
 * Admin support tool — email any account directly about a technical issue.
 * Gated by the /admin layout (isAdminEmail). Deliberately email, not in-app
 * messaging: it reaches readers and creators alike (no creator-profile identity
 * required) and works when the app itself is the problem.
 */
export default function SupportAdminPage() {
  return (
    <>
      <h1 className="text-3xl font-black tracking-tighter uppercase">Support</h1>
      <p className="text-muted-foreground mt-3 max-w-prose text-sm">
        Email an account directly about a technical issue. Works for any
        address — reader or creator — since it doesn&rsquo;t use in-app
        messaging. Replies come back to the team inbox, and a team signature is
        added automatically.
      </p>
      <SupportMessageForm />
    </>
  );
}
