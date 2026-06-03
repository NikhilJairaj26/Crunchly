import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";

import CommentForm from "@/components/CommentForm";
import LikeButton from "@/components/LikeButton";
import Link from "next/link";
import Image from "next/image";
import DeleteRecipeButton from "@/components/DeleteRecipeButton";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function RecipePage({
  params,
}: Props) {
  const { slug } = await params;

  const session = await getSession();

  const recipe = await prisma.recipePost.findUnique({
    where: {
      slug,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
        },
      },
        comments: {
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
        },
        likes: true,
    },
  });

  if (!recipe) {
    notFound();
  }
    const likedByCurrentUser =
    session &&
    recipe.likes.some(
        (like) =>
        like.userId === Number(session.user.id)
    ); 

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-4">
        {recipe.title}
      </h1>
        {recipe.imageUrl && (
        <Image
            src={recipe.imageUrl}
            alt={recipe.title}
            width={1200}
            height={800}
            className="w-full h-96 object-cover rounded mb-6"
            priority
        />
        )}
      <p className="mb-6">
        {recipe.description}
      </p>

      <div className="mb-4">
        <p className="text-gray-500">
          By{" "}
          <Link
            href={`/users/${recipe.user.username}`}
            className="underline"
          >
            {recipe.user.username}
          </Link>
        </p>

        {session &&
          Number(session.user.id) ===
            recipe.userId && (
            <div className="mt-4">
              <Link
                href={`/recipes/${recipe.slug}/edit`}
                className="border px-3 py-2 rounded mr-2 inline-block"
              >
                Edit Recipe
              </Link>
              <DeleteRecipeButton
                recipeId={recipe.id}
              />
            </div>
          )}
      </div>
      <LikeButton
        recipeId={recipe.id}
        likesCount={recipe.likes.length}
        likedByCurrentUser={!!likedByCurrentUser}
      />

        <CommentForm recipeId={recipe.id} />

        <div className="mt-8">
        <h2 className="text-2xl font-bold mb-4">
            Comments
        </h2>

        {recipe.comments.length === 0 ? (
            <p>No comments yet.</p>
        ) : (
            recipe.comments.map((comment) => (
            <div
                key={comment.id}
                className="border rounded p-3 mb-3"
            >
                <p>{comment.content}</p>

                <p className="text-sm text-gray-500 mt-1">
                By{" "}
                <Link
                    href={`/users/${comment.user.username}`}
                    className="underline"
                >
                    {comment.user.username}
                </Link>
                </p>
            </div>
            ))
        )}
        </div>
    </div>
  );
}