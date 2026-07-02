"use client";

import { motion } from "framer-motion";

import DashboardPanel from "../dashboard/shared/DashboardPanel";

import { cardVariants } from "./motion/recipeAnimations";

import RecipeContent from "./card/RecipeContent";
import RecipeDescription from "./card/RecipeDescription";
import RecipeFooter from "./card/RecipeFooter";
import RecipeHeader from "./card/RecipeHeader";
import RecipeCover from "./cover/RecipeCover";
import RecipeTitle from "./card/RecipeTitle";

import RecipeActions from "./actions/RecipeActions";

type Props = {
  id: number;

  title: string;
  description: string | null;

  username: string;
  avatarUrl?: string | null;

  slug: string;
  imageUrl?: string | null;

  likesCount: number;
  commentsCount: number;
  savesCount: number;

  likedByMe?: boolean;
  savedByMe?: boolean;

  createdAt: Date;
};

export default function RecipeCard({
  id,

  title,
  description,

  username,
  avatarUrl,

  slug,
  imageUrl,

  likesCount,
  commentsCount,
  savesCount,

  likedByMe = false,
  savedByMe = false,

  createdAt,
}: Props) {
  return (
    <motion.article
      variants={cardVariants}
      initial="initial"
      animate="animate"
      whileHover="hover"
      className="h-full"
    >
      <DashboardPanel
        className="
          flex
          h-full
          flex-col

          overflow-hidden

          p-0
        "
      >
        <RecipeCover
          imageUrl={imageUrl}
          slug={slug}
          title={title}
        />

        <RecipeContent>
          <RecipeHeader
            username={username}
            avatarUrl={avatarUrl}
            createdAt={createdAt}
          />

          <RecipeTitle
            title={title}
            slug={slug}
          />

          <RecipeDescription
            description={description}
          />

          <div className="mt-auto">
            <RecipeActions
              recipeId={id}
              slug={slug}

              likesCount={likesCount}
              commentsCount={commentsCount}
              savesCount={savesCount}

              likedByCurrentUser={likedByMe}
              savedByCurrentUser={savedByMe}
            />

            <RecipeFooter
              slug={slug}
            />
          </div>
        </RecipeContent>
      </DashboardPanel>
    </motion.article>
  );
}