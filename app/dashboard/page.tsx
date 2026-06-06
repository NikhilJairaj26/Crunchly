import RecipeCard from "@/components/RecipeCard";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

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
    <div className="max-w-7xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-10">
        <div>
          <h1 className="text-4xl font-bold">
            Explore Recipes
          </h1>

          <p className="text-gray-500 mt-2">
            Discover recipes from the community
          </p>
        </div>

        <Link
          href="/recipes/new"
          className="
            bg-amber-600
            hover:bg-amber-700
            text-white
            px-5
            py-3
            rounded-full
            font-medium
            transition
          "
        >
          Create Recipe
        </Link>
      </div>

      {recipes.length === 0 ? (
        <div className="text-center py-20">
          <h2 className="text-2xl font-semibold">
            No recipes yet
          </h2>

          <p className="text-gray-500 mt-2">
            Be the first to share one.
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
      )}
    </div>
  );
}