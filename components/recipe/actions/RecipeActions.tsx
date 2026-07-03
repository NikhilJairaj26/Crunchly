"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import LikeButton from "./like/LikeButton";
import SaveButton from "./SaveButton";
import CommentButton from "./comment/CommentButton";
import CommentsPanel from "./comment/CommentsPanel";

import { panelVariants } from "./comment/commentAnimations";

type Props = {
  recipeId: number;

  slug: string;

  likesCount: number;
  commentsCount: number;
  savesCount: number;

  likedByCurrentUser: boolean;
  savedByCurrentUser: boolean;
};

export default function RecipeActions({
  recipeId,
  likesCount,
  commentsCount,
  savesCount,
  likedByCurrentUser,
  savedByCurrentUser,
}: Props) {
  const [commentsOpen, setCommentsOpen] =
    useState(false);

  const [opening, setOpening] =
    useState(false);

  const [closing, setClosing] =
    useState(false);

  function toggleComments() {
    if (commentsOpen) {
      setClosing(true);

      setTimeout(() => {
        setCommentsOpen(false);
        setClosing(false);
      }, 220);

      return;
    }

    setCommentsOpen(true);

    setOpening(true);

    setTimeout(() => {
      setOpening(false);
    }, 450);
  }

  return (
    <div>
      <section
        className="
          flex
          items-center
          justify-between

          gap-3

          border-y
          border-amber-100

          py-4
        "
      >
        <LikeButton
          recipeId={recipeId}
          likesCount={likesCount}
          likedByCurrentUser={likedByCurrentUser}
        />

        <CommentButton
          commentsCount={commentsCount}
          expanded={commentsOpen}
          opening={opening}
          closing={closing}
          onToggle={toggleComments}
        />

        <SaveButton
          recipeId={recipeId}
          savesCount={savesCount}
          savedByCurrentUser={savedByCurrentUser}
        />
      </section>

      <AnimatePresence initial={false}>
        {commentsOpen && (
          <motion.div
            variants={panelVariants}
            initial="collapsed"
            animate="expanded"
            exit="collapsed"
            className="overflow-hidden"
          >
            <div className="pt-4">
              <CommentsPanel
                recipeId={recipeId}
                opening={opening}
                closing={closing}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}