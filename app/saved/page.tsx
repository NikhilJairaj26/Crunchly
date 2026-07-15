import { redirect } from "next/navigation";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

import RecipeCard from "@/components/recipe/RecipeCard";

import {
  Container,
  Stack,
  PageSection,
  SectionHeader,
} from "@/components/theme";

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
    <Container width="lg" className="py-8">
      <Stack>
        <SectionHeader
          title="Saved Recipes"
          description={`${savedRecipes.length} saved recipes`}
        />

        <PageSection>
          {savedRecipes.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-muted-foreground">
                No saved recipes yet.
              </p>
            </div>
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
          )}
        </PageSection>
      </Stack>
    </Container>
  );
}