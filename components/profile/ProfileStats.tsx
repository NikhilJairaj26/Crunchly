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

    website: string | null;
    instagramUrl: string | null;
    youtubeUrl: string | null;
    tiktokUrl: string | null;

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
        rounded-3xl
        shadow-sm
        border
        border-gray-100
        p-8
        mb-10
      "
    >
      <div className="flex flex-col md:flex-row md:items-center gap-6">

        {user.avatarUrl ? (
          <Image
            src={user.avatarUrl}
            alt={user.username}
            width={140}
            height={140}
            className="
              rounded-full
              object-cover
              border-4
              border-amber-100
            "
          />
        ) : (
          <div
            className="
              w-[140px]
              h-[140px]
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
            {user.username.charAt(0).toUpperCase()}
          </div>
        )}

        <div className="flex-1">

          <div className="flex items-center justify-between mb-2">

            <div>
              <h1 className="text-4xl font-bold">
                {user.displayName || user.username}
              </h1>

              <p className="text-gray-500">
                @{user.username}
              </p>
            </div>

            {isOwnProfile && (
              <Link
                href="/profile/edit"
                className="
                  border
                  px-4
                  py-2
                  rounded-full
                  hover:bg-slate-50
                "
              >
                Edit Profile
              </Link>
            )}
          </div>

          {user.bio && (
            <p className="text-gray-600 mb-4">
              {user.bio}
            </p>
          )}

          {user.location && (
            <p className="text-sm text-gray-500 mb-2">
              📍 {user.location}
            </p>
          )}

          {user.website && (
            <a
              href={user.website}
              target="_blank"
              rel="noopener noreferrer"
              className="
                block
                text-sm
                text-blue-600
                hover:underline
                mb-4
              "
            >
              {user.website}
            </a>
          )}

          {!isOwnProfile && sessionUserId && (
            <div className="mb-6">
              <FollowButton
                username={user.username}
                isFollowing={isFollowing}
              />
            </div>
          )}

          <div
            className="
              grid
              grid-cols-2
              md:grid-cols-5
              gap-4
              max-w-4xl
            "
          >
            <div className="bg-slate-50 rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold">
                {user._count.recipes}
              </p>

              <p className="text-sm text-gray-500">
                Recipes
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold">
                {user._count.comments}
              </p>

              <p className="text-sm text-gray-500">
                Comments
              </p>
            </div>

            <div className="bg-slate-50 rounded-2xl p-4 text-center">
              <p className="text-2xl font-bold">
                {user._count.likes}
              </p>

              <p className="text-sm text-gray-500">
                Likes
              </p>
            </div>

            <Link
              href={`/profile/${user.username}/followers`}
              className="
                bg-slate-50
                rounded-2xl
                p-4
                text-center
                hover:bg-slate-100
              "
            >
              <p className="text-2xl font-bold">
                {user.followers.length}
              </p>

              <p className="text-sm text-gray-500">
                Followers
              </p>
            </Link>

            <Link
              href={`/profile/${user.username}/following`}
              className="
                bg-slate-50
                rounded-2xl
                p-4
                text-center
                hover:bg-slate-100
              "
            >
              <p className="text-2xl font-bold">
                {user.following.length}
              </p>

              <p className="text-sm text-gray-500">
                Following
              </p>
            </Link>
          </div>

        </div>
      </div>
    </div>
  );
}