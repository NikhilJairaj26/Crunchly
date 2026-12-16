import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "@phosphor-icons/react/dist/ssr";

import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { UserRow } from "@/components/user/user-row";
import { currentViewer } from "@/lib/session";
import { getProfile, listConnections } from "@/lib/services/users";

type Props = { params: Promise<{ username: string }> };

export const metadata: Metadata = { title: "Followers" };

export default function Page({ params }: Props) {
  return (
    <div className="max-w-xl">
      <Suspense fallback={<Skeleton className="h-72" />}>
        <List params={params} />
      </Suspense>
    </div>
  );
}

async function List({ params }: Props) {
  const { username } = await params;
  const viewer = await currentViewer();
  const profile = await getProfile(username, viewer?.id ?? null);
  if (!profile) notFound();
  const page = await listConnections({ username, kind: "followers", viewerId: viewer?.id ?? null, limit: 50 });

  return (
    <>
      <Link href={`/u/${profile.username}`} className="mb-4 inline-flex items-center gap-2 text-ink-2 hover:text-ink">
        <ArrowLeft size={18} /> {profile.name}
      </Link>
      <h1 className="display mb-8 text-3xl">Followers</h1>
      {page.items.length ? (
        <ul className="flex flex-col gap-5">
          {page.items.map((u) => (
            <li key={u.id}>
              <UserRow user={u} following={u.isFollowing} signedIn={Boolean(viewer)} showFollow={viewer?.id !== u.id} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Nobody yet">They&apos;ll turn up once something smells good.</Empty>
      )}
    </>
  );
}
