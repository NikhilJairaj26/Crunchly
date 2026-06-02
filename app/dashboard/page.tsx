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
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-bold">
          Recipe Feed
        </h1>

        <Link
          href="/recipes/new"
          className="border rounded px-4 py-2"
        >
          Create Recipe
        </Link>
      </div>

        {recipes.length === 0 ? (
        <div className="text-center py-12">
            <p>No recipes yet.</p>
        </div>
        ) : (
        recipes.map((recipe) => (
            <RecipeCard
            key={recipe.id}
            title={recipe.title}
            description={recipe.description}
            username={recipe.user.username}
            slug={recipe.slug}
            imageUrl={recipe.imageUrl}
            />
        ))
        )}
    </div>
  );
}