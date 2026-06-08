import Image from "next/image";
import Link from "next/link";

import FollowButton from "@/components/FollowButton";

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
    <div
      className="
        bg-white
        border
        rounded-3xl
        p-6
        mb-8
      "
    >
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
          <h1 className="text-2xl font-bold">
            {user.displayName ||
              user.username}
          </h1>

          <p className="text-gray-500">
            @{user.username}
          </p>
        </div>

        {user.bio && (
          <p className="mt-4 text-gray-600 max-w-xl">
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
                border
                px-5
                py-2.5
                rounded-full
                hover:bg-slate-50
                transition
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
              rounded-xl
              p-2
            "
          >
            <p className="text-xl font-bold">
              {user._count.recipes}
            </p>

            <p className="text-sm text-gray-500">
              Recipes
            </p>
          </div>

          <Link
            href={`/users/${user.username}/followers`}
            className="
              rounded-xl
              p-2
              hover:bg-slate-50
              transition
            "
          >
            <p className="text-xl font-bold">
              {user.followers.length}
            </p>

            <p className="text-sm text-gray-500">
              Followers
            </p>
          </Link>

          <Link
            href={`/users/${user.username}/following`}
            className="
              rounded-xl
              p-2
              hover:bg-slate-50
              transition
            "
          >
            <p className="text-xl font-bold">
              {user.following.length}
            </p>

            <p className="text-sm text-gray-500">
              Following
            </p>
          </Link>
        </div>
      </div>
    </div>
  );
}