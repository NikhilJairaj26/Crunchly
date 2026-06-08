import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import { getSession } from "@/lib/session";

import RecipeCard from "@/components/RecipeCard";
import FollowButton from "@/components/FollowButton";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

export default async function UserProfilePage({
  params,
}: Props) {
  const { username } = await params;

  const session = await getSession();

  const user = await prisma.user.findUnique({
    where: {
      username,
    },

    include: {
      recipes: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
              avatarUrl: true,
            },
          },

          comments: true,
          likes: true,
          savedBy: true,
        },

        orderBy: {
          createdAt: "desc",
        },
      },

      followers: true,
      following: true,

      _count: {
        select: {
          recipes: true,
          comments: true,
          likes: true,
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  const isOwnProfile =
    session?.user?.id ===
    String(user.id);

  const isFollowing =
    !!session &&
    user.followers.some(
      (follow) =>
        follow.followerId ===
        Number(session.user.id)
    );

  return (
    <div className="max-w-7xl mx-auto px-6 py-8">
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
              {user.username
                .charAt(0)
                .toUpperCase()}
            </div>
          )}

          <div className="flex-1">

            <div className="flex items-center justify-between mb-2">

              <h1 className="text-4xl font-bold">
                @{user.username}
              </h1>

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

            <p className="text-gray-600 mb-6">
              {user.bio ||
                "No bio added yet."}
            </p>

            {session &&
              !isOwnProfile && (
                <div className="mb-6">
                  <FollowButton
                    username={
                      user.username
                    }
                    isFollowing={
                      isFollowing
                    }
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
                href={`/users/${user.username}/followers`}
                className="
                  bg-slate-50
                  rounded-2xl
                  p-4
                  text-center
                  hover:bg-slate-100
                  transition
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
                href={`/users/${user.username}/following`}
                className="
                  bg-slate-50
                  rounded-2xl
                  p-4
                  text-center
                  hover:bg-slate-100
                  transition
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

      <div className="mb-6">
        <h2 className="text-3xl font-bold">
          Recipes
        </h2>

        <p className="text-gray-500 mt-1">
          Recipes shared by @{user.username}
        </p>
      </div>

      {user.recipes.length === 0 ? (
        <div
          className="
            bg-white
            rounded-3xl
            border
            border-dashed
            p-16
            text-center
          "
        >
          <h3 className="text-2xl font-semibold mb-2">
            No recipes yet
          </h3>

          <p className="text-gray-500">
            This user has not shared
            any recipes.
          </p>
        </div>
      ) : (
        <div
          className="
            grid
            gap-8
            sm:grid-cols-1
            lg:grid-cols-2
            xl:grid-cols-3
          "
        >
          {user.recipes.map(
            (recipe) => (
              <RecipeCard
                key={recipe.id}
                title={
                  recipe.title
                }
                description={
                  recipe.description
                }
                username={
                  recipe.user.username
                }
                slug={recipe.slug}
                imageUrl={
                  recipe.imageUrl
                }
                avatarUrl={
                  recipe.user.avatarUrl
                }
                likesCount={
                  recipe.likes.length
                }
                commentsCount={
                  recipe.comments.length
                }
                savesCount={
                  recipe.savedBy.length
                }
                createdAt={
                  recipe.createdAt
                }
              />
            )
          )}
        </div>
      )}
    </div>
  );
}