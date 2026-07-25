import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { isLikedByUser, isSavedByUser } from "@/lib/recipes/likeStatus";
import { notFound } from "next/navigation";

import CommentForm from "@/components/recipe/comments/CommentForm";
import DeleteRecipeButton from "@/components/recipe/actions/DeleteRecipeButton";
import RecipeActions from "@/components/recipe/actions/RecipeActions";

import {
    Container,
    Stack,
    PageSection,
    KitchenCard,
    SectionHeader,
    Panel,
} from "@/components/theme";

import {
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

  const likedByCurrentUser = isLikedByUser(
    recipe.likes,
    session?.user?.id
  );

  const savedByCurrentUser = isSavedByUser(
    recipe.savedBy,
    session?.user?.id
  );

  return (
    <Container width="lg" className="py-10">
      <Stack>
        <SectionHeader
          title={recipe.title}
          description={`Created by @${recipe.user.username}`}
        />

        {recipe.imageUrl && (
          <PageSection>
            <Image
              src={recipe.imageUrl}
              alt={recipe.title}
              width={1200}
              height={800}
              priority
              className="
                h-130
                w-full
                rounded-[32px]
                border
                border-kitchen-border
                object-cover
                shadow-(--kitchen-shadow-lg)
              "
            />
          </PageSection>
        )}

        <PageSection>
          <KitchenCard>
            <h2 className={`${sectionTitle} mb-5`}>
              Description
            </h2>

            <p
              className={`${body} whitespace-pre-wrap leading-8`}
            >
              {recipe.description}
            </p>
          </KitchenCard>
        </PageSection>

        <PageSection>
          <KitchenCard className="flex items-center justify-between">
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
        </PageSection>

        {session &&
          Number(session.user.id) === recipe.userId && (
            <PageSection>
              <div className="flex gap-3">
                <Link
                  href={`/recipes/${recipe.slug}/edit`}
                  className="
                    inline-flex
                    items-center
                    rounded-lg
                    border
                    px-4
                    py-2
                  "
                >
                  Edit Recipe
                </Link>

                <DeleteRecipeButton
                  recipeId={recipe.id}
                />
              </div>
            </PageSection>
          )}

        <PageSection>
          <RecipeActions
            recipeId={recipe.id}
            slug={recipe.slug}
            likesCount={recipe.likes.length}
            commentsCount={recipe.comments.length}
            savesCount={recipe.savedBy.length}
            likedByCurrentUser={!!likedByCurrentUser}
            savedByCurrentUser={!!savedByCurrentUser}
          />
        </PageSection>

        <PageSection>
          <CommentForm recipeId={recipe.id} />
        </PageSection>

        <PageSection>
          <Panel id="comments">
            <h2 className="mb-6 text-2xl font-bold">
              Comments
            </h2>

            {recipe.comments.length === 0 ? (
              <p className="text-muted-foreground">
                No comments yet. Be the first to comment.
              </p>
            ) : (
              <div className="space-y-4">
                {recipe.comments.map((comment) => (
                  <div
                    key={comment.id}
                    className="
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

                      {comment.user.id === recipe.user.id && (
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
                ))}
              </div>
            )}
          </Panel>
        </PageSection>
      </Stack>
    </Container>
  );
}