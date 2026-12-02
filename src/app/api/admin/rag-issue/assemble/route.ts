import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin";
import { fillTokens, sendEmail } from "@/lib/notify-email";
import { ragIssueLabel } from "@/lib/rag";
import { getSiteSettings } from "@/lib/site-settings";
import { absoluteUrl } from "@/lib/site-url";
import { getOrCreateClaim } from "@/sanity/credit-claim-client";
import { getAcceptedSubmissionsForIssue } from "@/sanity/rag-submission-client";
import { getWriteClient } from "@/sanity/write-client";

/**
 * Admin-only "assemble contributors" for a Rag issue — the Studio action on a
 * ragIssue posts here. It reads every ACCEPTED submission for the issue (from the
 * private dataset) and adds each as a contributor on the issue (public dataset):
 *  - a submitter who's already an ND Riot creator → a linked `creator` ref;
 *  - a community member → a plain `customName` plus a one-time CLAIM LINK emailed
 *    to them, which (once they make a creator profile) relinks the contributor to
 *    them — the issue then shows on their profile.
 *
 * Idempotent: each submission maps to a stable contributor `_key` (`sub-<id>`),
 * so re-running only adds and emails NEW ones. Stephen still hand-adds the cover,
 * editorial, ToC, and curates sections/roles — this only pulls in the people.
 */
export const dynamic = "force-dynamic";

type Contributor = {
  _type: "contributor";
  _key: string;
  creator?: { _type: "reference"; _ref: string };
  customName?: string;
};

export async function POST(request: Request) {
  const session = await auth();
  const adminEmail = session?.user?.email;
  if (!adminEmail) {
    return Response.json(
      {
        ok: false,
        error:
          "Not signed in to the ND Riot app. The Studio login is separate — open ndriot.com, sign in with your admin Google account, then try again.",
      },
      { status: 403 },
    );
  }
  if (!isAdminEmail(adminEmail)) {
    return Response.json(
      { ok: false, error: `Signed in as ${adminEmail}, which isn’t in ADMIN_EMAILS.` },
      { status: 403 },
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ ok: false, error: "Bad request." }, { status: 400 });
  }
  const issueId = String((body as Record<string, unknown>)?.issueId ?? "").replace(
    /^drafts\./,
    "",
  );
  if (!issueId) {
    return Response.json({ ok: false, error: "Missing issue id." }, { status: 400 });
  }

  let prod: ReturnType<typeof getWriteClient>;
  try {
    prod = getWriteClient();
  } catch {
    return Response.json(
      { ok: false, error: "Temporarily unavailable — please try again shortly." },
      { status: 200 },
    );
  }

  const issue = await prod.fetch<{ title: string | null; issueNumber: number | null } | null>(
    `*[_id==$id][0]{title,issueNumber}`,
    { id: issueId },
  );
  if (!issue) {
    return Response.json({ ok: false, error: "Issue not found." }, { status: 200 });
  }

  const accepted = await getAcceptedSubmissionsForIssue(issueId);
  if (accepted.length === 0) {
    return Response.json({
      ok: true,
      added: 0,
      emailed: 0,
      message: "No accepted submissions for this issue yet.",
    });
  }

  // Current contributor keys across the published issue and any open draft, so
  // re-running is idempotent and both stay in sync (a later publish can't drop
  // the pulled-in contributors).
  const ids = [issueId, `drafts.${issueId}`];
  const existing: Record<string, Set<string> | null> = {};
  for (const id of ids) {
    const doc = await prod.fetch<{ contributors?: { _key: string }[] } | null>(
      `*[_id==$id][0]{contributors[]{_key}}`,
      { id },
    );
    existing[id] = doc ? new Set((doc.contributors ?? []).map((c) => c._key)) : null;
  }
  const seenAnywhere = new Set<string>();
  for (const id of ids) existing[id]?.forEach((k) => seenAnywhere.add(k));

  const { notifications } = await getSiteSettings();
  const issueLabel = ragIssueLabel(issue.issueNumber, issue.title);

  const toAppend: Record<string, Contributor[]> = { [ids[0]]: [], [ids[1]]: [] };
  let added = 0;
  let emailed = 0;

  for (const sub of accepted) {
    const key = `sub-${sub._id.replace(/[^A-Za-z0-9]/g, "")}`;
    const isNew = !seenAnywhere.has(key);
    const contributor: Contributor = sub.creatorId
      ? { _type: "contributor", _key: key, creator: { _type: "reference", _ref: sub.creatorId } }
      : { _type: "contributor", _key: key, customName: sub.submitterName || "Contributor" };

    // Ensure the contributor exists in every doc that exists (published + draft).
    for (const id of ids) {
      if (existing[id] && !existing[id]!.has(key)) toAppend[id].push(contributor);
    }

    // Mint + email the claim link once, when the contributor first appears and
    // the submitter isn't already a creator.
    if (isNew) {
      added++;
      if (!sub.creatorId && sub.submitterEmail) {
        const claim = await getOrCreateClaim({
          targetType: "ragIssue",
          bookId: issueId,
          creditKey: key,
          roles: ["Contributor"],
          name: sub.submitterName ?? "",
          inviterId: null,
        });
        if (claim) {
          const sent = await sendEmail({
            to: sub.submitterEmail,
            subject: fillTokens(notifications.ragClaimSubject, { issue: issueLabel }),
            text: fillTokens(notifications.ragClaimBody, {
              issue: issueLabel,
              link: absoluteUrl(`/claim/${claim.token}`),
            }),
            replyTo: "submission@ndriot.com",
          });
          if (sent) emailed++;
        }
      }
    }
  }

  try {
    for (const id of ids) {
      if (!existing[id] || toAppend[id].length === 0) continue;
      await prod
        .patch(id)
        .setIfMissing({ contributors: [] })
        .insert("after", "contributors[-1]", toAppend[id])
        .commit();
    }
  } catch (cause) {
    console.error("[rag-assemble] write failed", cause);
    return Response.json(
      { ok: false, error: "Couldn’t update the issue — please try again." },
      { status: 200 },
    );
  }

  return Response.json({ ok: true, added, emailed, total: accepted.length });
}
