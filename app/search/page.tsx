import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isLikedByUser, isSavedByUser } from "@/lib/recipes/likeStatus";

import {
  Container,
  Stack,
  PageSection,
  SectionHeader,
} from "@/components/theme";

import SearchResults from "@/components/search/SearchResults";

type Props = {
  searchParams: Promise<{
    q?: string;
  }>;
};

export default async function SearchPage({
  searchParams,
}: Props) {
  const { q } = await searchParams;

  const session = await getSession();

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

  const results = recipes.map((recipe) => ({
    id: recipe.id,

    title: recipe.title,
    description: recipe.description,
    slug: recipe.slug,
    imageUrl: recipe.imageUrl,

    createdAt: recipe.createdAt,

    user: {
      username: recipe.user.username,
      avatarUrl: recipe.user.avatarUrl,
    },

    likesCount: recipe.likes.length,
    commentsCount: recipe.comments.length,
    savesCount: recipe.savedBy.length,

    likedByMe: isLikedByUser(recipe.likes, session?.user?.id),
    savedByMe: isSavedByUser(recipe.savedBy, session?.user?.id),
  }));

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
          <SearchResults recipes={results} />
        </PageSection>
      </Stack>
    </Container>
  );
}
