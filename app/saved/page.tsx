import { redirect } from "next/navigation";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isLikedByUser, isSavedByUser } from "@/lib/recipes/likeStatus";

import {
  Container,
  Stack,
  PageSection,
  SectionHeader,
} from "@/components/theme";

import SavedResults from "@/components/saved/SavedResults";

export default async function SavedRecipesPage() {
  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  const savedRecipes = await prisma.savedRecipe.findMany({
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

  const results = savedRecipes.map((saved) => ({
    id: saved.id,

    recipe: {
      id: saved.recipe.id,

      title: saved.recipe.title,
      description: saved.recipe.description,
      slug: saved.recipe.slug,
      imageUrl: saved.recipe.imageUrl,

      createdAt: saved.recipe.createdAt,

      user: {
        username: saved.recipe.user.username,
        avatarUrl: saved.recipe.user.avatarUrl,
      },

      likesCount: saved.recipe.likes.length,
      commentsCount: saved.recipe.comments.length,
      savesCount: saved.recipe.savedBy.length,

      likedByMe: isLikedByUser(saved.recipe.likes, session.user.id),
      savedByMe: isSavedByUser(saved.recipe.savedBy, session.user.id),
    },
  }));

  return (
    <Container width="lg" className="py-8">
      <Stack>
        <SectionHeader
          title="Saved Recipes"
          description={`${savedRecipes.length} saved recipes`}
        />

        <PageSection>
          <SavedResults savedRecipes={results} />
        </PageSection>
      </Stack>
    </Container>
  );
}
