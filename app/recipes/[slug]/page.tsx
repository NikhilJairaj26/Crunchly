import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { notFound } from "next/navigation";

import CommentForm from "@/components/CommentForm";
import LikeButton from "@/components/LikeButton";
import Link from "next/link";
import Image from "next/image";
import DeleteRecipeButton from "@/components/DeleteRecipeButton";
import SaveButton from "@/components/navbar/actions/SaveButton";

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
        savedBy: true,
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
    const savedByCurrentUser =
      session &&
      recipe.savedBy.some(
        (save) =>
          save.userId === Number(session.user.id)
      );     
  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <h1 className="text-5xl font-bold mb-4">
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
        <div className="bg-white border rounded-2xl p-6 mb-6">
          <h2 className="text-xl font-semibold mb-3">
            Description
          </h2>

          <p className="text-gray-700 leading-7">
            {recipe.description}
          </p>
        </div>
        <div className="flex items-center justify-between bg-white border rounded-2xl p-4 mb-6">
          <div>
            <p className="text-sm text-gray-500">
              Recipe Author
            </p>

            <Link
              href={`/users/${recipe.user.username}`}
              className="font-semibold hover:text-amber-700"
            >
              @{recipe.user.username}
            </Link>
          </div>

          <Link
            href={`/users/${recipe.user.username}`}
            className="
              px-4
              py-2
              rounded-full
              bg-amber-100
              text-amber-700
              text-sm
              font-medium
            "
          >
            View Profile
          </Link>
        </div>        


      <div className="mb-4">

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
      <SaveButton
        recipeId={recipe.id}
        savedByCurrentUser={!!savedByCurrentUser}
      />

        <CommentForm recipeId={recipe.id} />

        <div
          id="comments"
          className="mt-10 bg-white border rounded-3xl p-6"
        >
        <h2 className="text-2xl font-bold mb-4">
            Comments
        </h2>

        {recipe.comments.length === 0 ? (
            <p className="text-gray-500">
              No comments yet. Be the first to comment.
            </p>
        ) : (
            recipe.comments.map((comment) => (
            <div
                key={comment.id}
                className="
                  border
                  rounded-2xl
                  p-4
                  mb-4
                  bg-slate-50
                "
            >
            <div className="mb-2 flex items-center gap-2">
              <Link
                href={`/users/${comment.user.username}`}
                className="font-semibold hover:text-amber-700"
              >
                @{comment.user.username}
              </Link>

              {comment.user.id === recipe.user.id && (
                <span className="text-xs bg-amber-100 text-amber-700 px-2 py-1 rounded-full">
                  Author
                </span>
              )}
            </div>

            <p className="text-gray-700">
              {comment.content}
            </p>

            </div>
            ))
        )}
        </div>
    </div>
  );
}