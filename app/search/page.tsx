import RecipeCard from "@/components/recipe/RecipeCard";

import {
  Container,
  Stack,
  PageSection,
  SectionHeader,
} from "@/components/theme";

import { prisma } from "@/lib/db/prisma";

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
    <Container width="md" className="py-8">
      <Stack>
        <SectionHeader
          title="Search Results"
          description={
            q
              ? `Showing recipes matching "${q}".`
              : "Search for recipes by title or description."
          }
        />

      <PageSection>

      {recipes.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-muted-foreground">
            No matching recipes found.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {recipes.map((recipe) => (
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
        
        </PageSection>
      </Stack>
    </Container>
  );
}