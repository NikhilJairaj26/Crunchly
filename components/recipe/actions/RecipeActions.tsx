"use client";

import { useEffect, useRef, useState } from "react";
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

  const rowRef = useRef<HTMLElement>(null);

  const [compact, setCompact] =
    useState(false);

  useEffect(() => {
    const el = rowRef.current;

    if (!el) return;

    const observer = new ResizeObserver(
      (entries) => {
        const width =
          entries[0].contentRect.width;

        setCompact(width < 320);
      }
    );

    observer.observe(el);

    return () => observer.disconnect();
  }, []);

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
        ref={rowRef}
        className="
          flex
          items-center

          gap-1.5

          border-y
          border-amber-100

          py-4
        "
      >
        <div className="min-w-0 flex-1">
          <LikeButton
            recipeId={recipeId}
            likesCount={likesCount}
            likedByCurrentUser={likedByCurrentUser}
            compact={compact}
          />
        </div>

        <div className="min-w-0 flex-1">
          <CommentButton
            commentsCount={commentsCount}
            expanded={commentsOpen}
            opening={opening}
            closing={closing}
            onToggle={toggleComments}
            compact={compact}
          />
        </div>

        <div className="min-w-0 flex-1">
          <SaveButton
            recipeId={recipeId}
            savesCount={savesCount}
            savedByCurrentUser={savedByCurrentUser}
          />
        </div>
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