import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { LinkSimple, MapPin } from "@phosphor-icons/react/dist/ssr";

import { Avatar } from "@/components/ui/avatar";
import { buttonClass } from "@/components/ui/button";
import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { GridSkeleton, RecipeGrid } from "@/components/recipe/grid";
import { ProfileActions } from "@/components/user/profile-actions";
import { compactCount } from "@/lib/format";
import { currentViewer } from "@/lib/session";
import { listByAuthor } from "@/lib/services/recipes";
import { getProfile } from "@/lib/services/users";
import { WeekStamps } from "@/components/user/week-stamps";
import { gearLabel } from "@/lib/kitchen";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { username } = await params;
  return { title: `@${username}` };
}

export default function ProfilePage({ params }: Props) {
  return (
    <Suspense
      fallback={
        <div className="max-w-6xl">
          <Skeleton className="mb-10 h-32" />
          <GridSkeleton />
        </div>
      }
    >
      <ProfileView params={params} />
    </Suspense>
  );
}

function hostOf(url: string) {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return url;
  }
}

async function ProfileView({ params }: Props) {
  const { username } = await params;
  const viewer = await currentViewer();
  const profile = await getProfile(username, viewer?.id ?? null);
  if (!profile) notFound();

  const recipes = profile.isBlocked ? null : await listByAuthor({ authorId: profile.id, viewerId: viewer?.id ?? null, limit: 18 });

  return (
    <div className="max-w-6xl">
      <header className="mb-12 flex flex-col gap-6 sm:flex-row sm:items-start">
        <Avatar name={profile.name} username={profile.username} image={profile.image} size={112} className="text-4xl" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="display text-[2.5rem] leading-none">{profile.name}</h1>
              <p className="mt-1.5 text-ink-3">
                @{profile.username}
                {profile.followsMe ? <span className="ml-2 rounded-md bg-wash px-2 py-0.5 text-xs font-semibold text-ink-2">Follows you</span> : null}
              </p>
            </div>
            {profile.isMe ? (
              <div className="flex gap-2">
                <Link href="/profile/edit" className={buttonClass("outline")}>
                  Edit profile
                </Link>
                <Link href="/settings" className={buttonClass("ghost")} aria-label="Settings">
                  Settings
                </Link>
              </div>
            ) : (
              <ProfileActions username={profile.username} userId={profile.id} name={profile.name} isFollowing={profile.isFollowing} isBlocked={profile.isBlocked} signedIn={Boolean(viewer)} />
            )}
          </div>

          {profile.bio ? <p className="mt-4 max-w-prose leading-relaxed whitespace-pre-line">{profile.bio}</p> : null}

          {profile.location || profile.website ? (
            <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-ink-2">
              {profile.location ? (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin size={16} aria-hidden /> {profile.location}
                </span>
              ) : null}
              {profile.website ? (
                <a href={profile.website} target="_blank" rel="noopener nofollow ugc" className="inline-flex items-center gap-1.5 font-semibold text-accent-text hover:underline">
                  <LinkSimple size={16} aria-hidden /> {hostOf(profile.website)}
                </a>
              ) : null}
            </div>
          ) : null}

          {profile.kitchenGear.length ? (
            <p className="mt-3 text-sm text-ink-2">
              <span className="font-semibold text-ink">Cooks with</span> {profile.kitchenGear.map(gearLabel).join(", ").toLowerCase()}
            </p>
          ) : null}

          <dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
            <div>
              <dt className="text-sm text-ink-3">Recipes</dt>
              <dd className="display text-2xl tabular">{compactCount(profile.recipeCount)}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-3">Cooked</dt>
              <dd className="display text-2xl tabular">{compactCount(profile.madeCount)}</dd>
            </div>
            <Link href={`/u/${profile.username}/followers`} className="group">
              <dt className="text-sm text-ink-3 group-hover:text-ink">Followers</dt>
              <dd className="display text-2xl tabular">{compactCount(profile.followerCount)}</dd>
            </Link>
            <Link href={`/u/${profile.username}/following`} className="group">
              <dt className="text-sm text-ink-3 group-hover:text-ink">Following</dt>
              <dd className="display text-2xl tabular">{compactCount(profile.followingCount)}</dd>
            </Link>
          </dl>
        </div>
        <div className="post shrink-0 self-start px-4 pt-3.5 pb-3 sm:mt-1" style={{ "--tilt": "1.2deg" } as React.CSSProperties}>
          <p className="mb-2.5 text-sm font-semibold">This week</p>
          <WeekStamps days={profile.cookedDays} name={profile.name} isMe={profile.isMe} />
        </div>
      </header>


      {profile.isBlocked ? (
        <Empty title={`You blocked ${profile.name}`}>Unblock them from the menu to see their recipes.</Empty>
      ) : recipes && recipes.items.length ? (
        <RecipeGrid key={profile.username} initial={recipes} source={`/users/${profile.username}/recipes`} signedIn={Boolean(viewer)} />
      ) : profile.isMe ? (
        <Empty title="Your first recipe goes here" action={<Link href="/new" className={buttonClass("primary")}>Write a recipe</Link>}>
          Start with the thing people always ask you to make.
        </Empty>
      ) : (
        <Empty title="No recipes yet">{profile.name} hasn&apos;t shared anything yet.</Empty>
      )}
    </div>
  );
}
