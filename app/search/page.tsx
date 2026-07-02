import { prisma } from "@/lib/db/prisma";
import RecipeCard from "@/components/recipe/RecipeCard";

type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({
  searchParams,
}: Props) {
  const { q } = await searchParams;

  const recipes = q
    ? await prisma.recipePost.findMany({
        where: {
          OR: [
            {
              title: {
                contains: q,
              },
            },
            {
              description: {
                contains: q,
              },
            },
          ],
        },
        include: {
        user: {
            select: {
            id: true,
            username: true,
            avatarUrl: true,
            },
        },

        likes: true,
        comments: true,
        savedBy: true,
        },
      })
    : [];

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Search Results
      </h1>

      {q && (
        <p className="mb-6">
          Searching for: <strong>{q}</strong>
        </p>
      )}

      {recipes.length === 0 ? (
        <p>No matching recipes found.</p>
      ) : (
        recipes.map((recipe) => (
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
        ))
      )}
    </div>
  );
}