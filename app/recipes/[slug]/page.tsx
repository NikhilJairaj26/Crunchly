import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { notFound } from "next/navigation";

import CommentForm from "@/components/recipe/comments/CommentForm";
import DeleteRecipeButton from "@/components/recipe/actions/DeleteRecipeButton";
import RecipeActions from "@/components/recipe/actions/RecipeActions";

import KitchenCard from "@/components/theme/KitchenCard";
import PageSection from "@/components/theme/PageSection";
import {
  pageTitle,
  sectionTitle,
  body,
} from "@/components/theme/typography";

import Link from "next/link";
import Image from "next/image";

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
    <PageSection className="max-w-5xl">
      <h1 className={`${pageTitle} mb-8`}>
        {recipe.title}
      </h1>

      {recipe.imageUrl && (
        <Image
          src={recipe.imageUrl}
          alt={recipe.title}
          width={1200}
          height={800}
          priority
          className="
            mb-10
            h-[520px]
            w-full
            rounded-[32px]
            border
            border-kitchen-border
            object-cover
            shadow-[var(--kitchen-shadow-lg)]
          "
        />
      )}

      <KitchenCard className="mb-8">
        <h2 className={`${sectionTitle} mb-5`}>
          Description
        </h2>

        <p
          className={`${body} whitespace-pre-wrap leading-8`}
        >
          {recipe.description}
        </p>
      </KitchenCard>

      <KitchenCard className="mb-8 flex items-center justify-between">
        <div>
          <p className="text-sm text-kitchen-text-muted">
            Recipe Author
          </p>

          <Link
            href={`/users/${recipe.user.username}`}
            className="
              font-semibold
              text-kitchen-text
              transition-colors
              hover:text-kitchen-primary
            "
          >
            @{recipe.user.username}
          </Link>
        </div>

        <Link
          href={`/users/${recipe.user.username}`}
          className="
            inline-flex
            items-center
            rounded-full
            bg-kitchen-primary-soft
            px-5
            py-2.5
            text-sm
            font-semibold
            text-kitchen-primary
            transition-all
            hover:bg-kitchen-primary
            hover:text-white
          "
        >
          View Profile
        </Link>
      </KitchenCard>

      <div className="mb-4">
        {session &&
          Number(session.user.id) === recipe.userId && (
            <div className="mt-4">
              <Link
                href={`/recipes/${recipe.slug}/edit`}
                className="mr-2 inline-block rounded border px-3 py-2"
              >
                Edit Recipe
              </Link>

              <DeleteRecipeButton
                recipeId={recipe.id}
              />
            </div>
          )}
      </div>

      <RecipeActions
        recipeId={recipe.id}
        slug={recipe.slug}

        likesCount={recipe.likes.length}
        commentsCount={recipe.comments.length}
        savesCount={recipe.savedBy.length}

        likedByCurrentUser={!!likedByCurrentUser}
        savedByCurrentUser={!!savedByCurrentUser}
      />

      <CommentForm recipeId={recipe.id} />

      <div
        id="comments"
        className="mt-10 rounded-3xl border bg-white p-6"
      >
        <h2 className="mb-4 text-2xl font-bold">
          Comments
        </h2>

        {recipe.comments.length === 0 ? (
          <p className="text-gray-500">
            No comments yet. Be the first to
            comment.
          </p>
        ) : (
          recipe.comments.map((comment) => (
            <div
              key={comment.id}
              className="
                mb-4
                rounded-2xl
                border
                bg-slate-50
                p-4
              "
            >
              <div className="mb-2 flex items-center gap-2">
                <Link
                  href={`/users/${comment.user.username}`}
                  className="
                    font-semibold
                    hover:text-amber-700
                  "
                >
                  @{comment.user.username}
                </Link>

                {comment.user.id ===
                  recipe.user.id && (
                  <span
                    className="
                      rounded-full
                      bg-amber-100
                      px-2
                      py-1
                      text-xs
                      text-amber-700
                    "
                  >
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
    </PageSection>
  );
}