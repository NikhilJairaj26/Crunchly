import Image from "next/image";
import Link from "next/link";

import FollowButton from "@/components/profile/social/FollowButton";
import KitchenCard from "@/components/theme/KitchenCard";
import {
  pageTitle,
  body,
  muted,
} from "@/components/theme/typography";

type Props = {
  user: {
    id: number;
    username: string;

    avatarUrl: string | null;
    bio: string | null;

    displayName: string | null;
    location: string | null;

    followers: {
      followerId: number;
    }[];

    following: {
      id: number;
    }[];

    _count: {
      recipes: number;
      comments: number;
      likes: number;
    };
  };

  isOwnProfile: boolean;
  isFollowing: boolean;
  sessionUserId?: string;
};

export default function ProfileHeader({
  user,
  isOwnProfile,
  isFollowing,
  sessionUserId,
}: Props) {
  return (
    <KitchenCard className="mb-8">
      <div className="flex flex-col items-center text-center">
        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt={user.username}
            width={120}
            height={120}
            className="
              rounded-full
              object-cover
              border
            "
          />
        ) : (
          <div
            className="
              w-[120px]
              h-[120px]
              rounded-full
              bg-amber-100
              flex
              items-center
              justify-center
              text-4xl
              font-bold
              text-amber-700
            "
          >
            {user.username
              .charAt(0)
              .toUpperCase()}
          </div>
        )}

        <div className="mt-4">
          <h1 className={pageTitle}>
            {user.displayName ||
              user.username}
          </h1>

          <p className={muted}>
            @{user.username}
          </p>
        </div>

        {user.bio && (
          <p className={`${body} mt-4 max-w-xl`}>
            {user.bio}
          </p>
        )}

        {user.location && (
          <p className="mt-3 text-sm text-gray-500">
            📍 {user.location}
          </p>
        )}

        <div className="mt-5">
          {isOwnProfile ? (
            <Link
              href="/profile/edit"
              className="
                inline-flex
                items-center
                justify-center
                rounded-full
                border
                border-kitchen-border
                bg-kitchen-surface
                px-5
                py-2.5
                font-medium
                text-kitchen-text
                transition-all
                hover:bg-kitchen-surface-hover
              "
            >
              Edit Profile
            </Link>
          ) : (
            sessionUserId && (
              <FollowButton
                username={user.username}
                isFollowing={isFollowing}
              />
            )
          )}
        </div>

        <div
          className="
            grid
            grid-cols-3
            gap-4
            w-full
            mt-8
          "
        >
          <div
            className="
            rounded-2xl
            border
            border-kitchen-border
            bg-kitchen-surface-secondary
            p-4
            transition-all
            hover:bg-kitchen-surface-hover
            "
          >
            <p className="text-2xl font-semibold text-kitchen-text">
              {user._count.recipes}
            </p>

            <p className={muted}>
              Recipes
            </p>
          </div>

          <Link
            href={`/users/${user.username}/followers`}
            className="
              rounded-2xl
              border
              border-kitchen-border
              bg-kitchen-surface-secondary
              p-4
              transition-all
              hover:bg-kitchen-surface-hover
              hover:bg-slate-50
              transition
            "
          >
            <p className="text-2xl font-semibold text-kitchen-text">
              {user.followers.length}
            </p>

            <p className={muted}>
              Followers
            </p>
          </Link>

          <Link
            href={`/users/${user.username}/following`}
            className="
              rounded-2xl
              border
              border-kitchen-border
              bg-kitchen-surface-secondary
              p-4
              transition-all
              hover:bg-kitchen-surface-hover
              hover:bg-slate-50
              transition
            "
          >
            <p className="text-2xl font-semibold text-kitchen-text">
              {user.following.length}
            </p>

            <p className={muted}>
              Following
            </p>
          </Link>
        </div>
      </div>
    </KitchenCard>
  );
}