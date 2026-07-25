import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";

import { getSession } from "@/lib/auth/session";
import { isLikedByUser, isSavedByUser } from "@/lib/recipes/likeStatus";

import ProfileHeader from "@/components/profile/ProfileHeader";
import ProfileSocialLinks from "@/components/profile/social/ProfileSocialLinks";
import ProfileRecipeSection from "@/components/profile/recipes/ProfileRecipeSection";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

export default async function UserProfilePage({
  params,
}: Props) {
  const { username } = await params;

  const session = await getSession();

  const user = await prisma.user.findUnique({
    where: {
      username,
    },

    include: {
      recipes: {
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
      },

      followers: true,
      following: true,

      _count: {
        select: {
          recipes: true,
          comments: true,
          likes: true,
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  const isOwnProfile =
    session?.user?.id ===
    String(user.id);

  const isFollowing =
    !!session &&
    user.followers.some(
      (follow) =>
        follow.followerId ===
        Number(session.user.id)
    );

  const recipes = user.recipes.map((recipe) => ({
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
    <div className="max-w-7xl mx-auto px-4 py-6">

      <ProfileHeader
        user={user}
        isOwnProfile={isOwnProfile}
        isFollowing={isFollowing}
        sessionUserId={session?.user?.id}
      />

      <ProfileSocialLinks
        website={user.website}
        instagramUrl={
          user.instagramUrl
        }
        youtubeUrl={
          user.youtubeUrl
        }
        tiktokUrl={
          user.tiktokUrl
        }
      />

      <ProfileRecipeSection
        username={
          user.username
        }
        recipes={
          recipes
        }
      />

    </div>
  );
}
