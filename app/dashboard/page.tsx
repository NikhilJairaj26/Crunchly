import Link from "next/link";
import { prisma } from "@/lib/prisma";

import RecipeCard from "@/components/RecipeCard";

export default async function DashboardPage() {
  const recipes = await prisma.recipePost.findMany({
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
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-6 mb-10">
          <div>
            <h1 className="text-4xl font-bold tracking-tight">
              Explore Recipes
            </h1>

            <p className="text-gray-500 mt-2">
              Discover recipes shared by the CrunchLy community.
            </p>
          </div>

          <Link
            href="/recipes/new"
            className="
              inline-flex
              items-center
              justify-center
              bg-amber-600
              hover:bg-amber-700
              text-white
              px-6
              py-3
              rounded-full
              font-medium
              transition
            "
          >
            Create Recipe
          </Link>
        </div>

        {/* Quick Stats */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
          <div className="bg-white rounded-2xl border p-6">
            <p className="text-sm text-gray-500">
              Total Recipes
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {recipes.length}
            </h2>
          </div>

          <div className="bg-white rounded-2xl border p-6">
            <p className="text-sm text-gray-500">
              Community Likes
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {recipes.reduce(
                (sum, recipe) => sum + recipe.likes.length,
                0
              )}
            </h2>
          </div>

          <div className="bg-white rounded-2xl border p-6">
            <p className="text-sm text-gray-500">
              Community Saves
            </p>

            <h2 className="text-3xl font-bold mt-2">
              {recipes.reduce(
                (sum, recipe) => sum + recipe.savedBy.length,
                0
              )}
            </h2>
          </div>
        </div>

        {/* Empty State */}

        {recipes.length === 0 ? (
          <div className="bg-white border rounded-3xl p-20 text-center">
            <h2 className="text-2xl font-semibold">
              No recipes yet
            </h2>

            <p className="text-gray-500 mt-3">
              Be the first person to share a recipe.
            </p>

            <Link
              href="/recipes/new"
              className="
                inline-block
                mt-6
                bg-amber-600
                hover:bg-amber-700
                text-white
                px-6
                py-3
                rounded-full
              "
            >
              Create First Recipe
            </Link>
          </div>
        ) : (
          <>
            {/* Feed */}

            <div
              className="
                grid
                gap-8
                sm:grid-cols-1
                lg:grid-cols-2
                xl:grid-cols-3
              "
            >
              {recipes.map((recipe) => (
                <RecipeCard
                  key={recipe.id}
                  title={recipe.title}
                  description={recipe.description}
                  username={recipe.user.username}
                  slug={recipe.slug}
                  imageUrl={recipe.imageUrl}
                  avatarUrl={recipe.user.avatarUrl}
                  likesCount={recipe.likes.length}
                  commentsCount={recipe.comments.length}
                  savesCount={recipe.savedBy.length}
                  createdAt={recipe.createdAt}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}