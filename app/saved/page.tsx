import { redirect } from "next/navigation";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

import RecipeCard from "@/components/recipe/RecipeCard";

export default async function SavedRecipesPage() {
  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  const savedRecipes =
    await prisma.savedRecipe.findMany({
      where: {
        userId: Number(session.user.id),
      },

      include: {
        recipe: {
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
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

  return (
    <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold mb-2">
        Saved Recipes
        </h1>

        <p className="text-gray-500 mb-8">
        {savedRecipes.length} saved recipes
        </p>

      {savedRecipes.length === 0 ? (
        <p>No saved recipes yet.</p>
      ) : (
        <div
        className="
            grid
            gap-8
            sm:grid-cols-1
            lg:grid-cols-2
        "
        >
        {savedRecipes.map((saved) => (
            <RecipeCard
            key={saved.id}
            id={saved.recipe.id}
            title={saved.recipe.title}
            description={saved.recipe.description}
            username={saved.recipe.user.username}
            slug={saved.recipe.slug}
            imageUrl={saved.recipe.imageUrl}

            avatarUrl={saved.recipe.user.avatarUrl}

            likesCount={saved.recipe.likes.length}
            commentsCount={saved.recipe.comments.length}
            savesCount={saved.recipe.savedBy.length}

            createdAt={saved.recipe.createdAt}
            />
        ))}
        </div>
        )
      }
    </div>
  );
}