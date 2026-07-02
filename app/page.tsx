import Link from "next/link";

import RecipeCard from "@/components/recipe/RecipeCard";
import { prisma } from "@/lib/db/prisma";

export default async function HomePage() {
  const featuredRecipes = await prisma.recipePost.findMany({
    include: {
      user: {
        select: {
          username: true,
          avatarUrl: true,
        },
      },
      likes: true,
      comments: true,
      savedBy: true,
    },
    orderBy: {
      createdAt: "desc",
    },
    take: 6,
  });

  return (
    <main>
      {/* Hero Section */}
      <section className="bg-gradient-to-b from-amber-50 to-white">
        <div className="max-w-7xl mx-auto px-6 py-24 text-center">
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight">
            Discover Amazing
            <span className="text-amber-600"> Recipes</span>
          </h1>

          <p className="mt-6 text-lg text-gray-600 max-w-2xl mx-auto">
            Share recipes, explore new dishes, and connect with food lovers
            around the world.
          </p>

          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <Link
              href="/dashboard"
              className="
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
              Browse Recipes
            </Link>

            <Link
              href="/recipes/new"
              className="
                border
                border-amber-600
                text-amber-700
                hover:bg-amber-50
                px-6
                py-3
                rounded-full
                font-medium
                transition
              "
            >
              Share a Recipe
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Recipes */}
      <section className="max-w-7xl mx-auto px-6 py-16">
        <div className="mb-10">
          <h2 className="text-3xl font-bold">
            Featured Recipes
          </h2>

          <p className="text-gray-500 mt-2">
            Fresh creations from the CrunchLy community.
          </p>
        </div>

        {featuredRecipes.length === 0 ? (
          <div className="text-center py-16">
            <h3 className="text-2xl font-semibold">
              No recipes yet 🍳
            </h3>

            <p className="text-gray-500 mt-2">
              Be the first person to share a recipe.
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
            {featuredRecipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                id={recipe.id}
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
      </section>
    </main>
  );
}