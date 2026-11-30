import type { Metadata } from "next";

import { OwnershipRow } from "@/components/ownership-row";
import { safeFetch, ADMIN_CREATORS_QUERY, ADMIN_MEDIA_QUERY } from "@/lib/queries";
import { ownersOf } from "@/sanity/ownership-client";

type OwnableDoc = { _id: string; name: string; slug: string | null };

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Ownership · ND Riot Admin",
  robots: { index: false },
};

/**
 * Admin ownership tool — reassign which verified email owns a creator profile
 * (and thus every comic under it). Gated by the /admin layout (isAdminEmail).
 */
export default async function OwnershipAdminPage() {
  const [creators, media] = await Promise.all([
    safeFetch<OwnableDoc[]>(ADMIN_CREATORS_QUERY, {}, []),
    safeFetch<OwnableDoc[]>(ADMIN_MEDIA_QUERY, {}, []),
  ]);
  // One batched lookup across both — ownership ids are fully qualified.
  const owners = await ownersOf([
    ...creators.map((c) => c._id),
    ...media.map((m) => m._id),
  ]);

  return (
    <>
      <h1 className="text-3xl font-black tracking-tighter uppercase">Ownership</h1>
      <p className="text-muted-foreground mt-3 max-w-prose text-sm">
        Reassign who owns a creator or media profile. This moves the profile
        (and, for a creator, every comic under it) to the new email — who must
        sign in with that Google account to edit. &ldquo;First to claim&rdquo;
        sets the owner; this is the admin override.
      </p>

      <h2 className="mt-10 text-xs font-black tracking-widest uppercase">
        Creators
      </h2>
      {creators.length === 0 ? (
        <p className="text-muted-foreground mt-4 text-sm">No creators yet.</p>
      ) : (
        <div className="mt-2">
          {creators.map((c) => (
            <OwnershipRow
              key={c._id}
              docId={c._id}
              kind="creator"
              name={c.name}
              slug={c.slug}
              currentOwner={owners[c._id] ?? null}
            />
          ))}
        </div>
      )}

      <h2 className="mt-10 text-xs font-black tracking-widest uppercase">
        Media
      </h2>
      {media.length === 0 ? (
        <p className="text-muted-foreground mt-4 text-sm">No media outlets yet.</p>
      ) : (
        <div className="mt-2">
          {media.map((m) => (
            <OwnershipRow
              key={m._id}
              docId={m._id}
              kind="media"
              name={m.name}
              slug={m.slug}
              currentOwner={owners[m._id] ?? null}
            />
          ))}
        </div>
      )}
    </>
  );
}
