import { prisma } from "@/lib/db/prisma";

type FeedRecipe = {
  id: number;

  title: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;

  createdAt: Date;

  chef: {
    id: number;
    username: string;
    avatarUrl: string | null;
  };

  likesCount: number;
  commentsCount: number;
  savesCount: number;

  likedByMe: boolean;
  savedByMe: boolean;
};

export async function getFeedRecipes(
  currentUserId?: string,
  limit?: number
): Promise<FeedRecipe[]> {
  const recipes = await prisma.recipePost.findMany({
    take: limit,

    include: {
      user: {
        select: {
          id: true,
          username: true,
          avatarUrl: true,
        },
      },

      likes: {
        select: {
          userId: true,
        },
      },

      comments: {
        select: {
          id: true,
        },
      },

      savedBy: {
        select: {
          userId: true,
        },
      },
    },

    orderBy: {
      createdAt: "desc",
    },
  });

  return recipes.map((recipe) => ({
    id: recipe.id,

    title: recipe.title,
    slug: recipe.slug,
    description: recipe.description,
    imageUrl: recipe.imageUrl,

    createdAt: recipe.createdAt,

    chef: {
      id: recipe.user.id,
      username: recipe.user.username,
      avatarUrl: recipe.user.avatarUrl,
    },

    likesCount: recipe.likes.length,
    commentsCount: recipe.comments.length,
    savesCount: recipe.savedBy.length,

    likedByMe: currentUserId
        ? recipe.likes.some(
            (like) =>
            like.userId === Number(currentUserId)
        )
        : false,

    savedByMe: currentUserId
        ? recipe.savedBy.some(
            (save) =>
            save.userId === Number(currentUserId)
        )
        : false,

  }));
}

export type { FeedRecipe };