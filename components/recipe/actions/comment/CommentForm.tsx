"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

import { fadeUpVariants } from "./commentAnimations";
import { Comment } from "./types";

type Props = {
  recipeId: number;
  onPosted: (comment: Comment) => void;
};

const MAX_LENGTH = 500;

export default function CommentForm({
  recipeId,
  onPosted,
}: Props) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(
    null
  );

  async function submitComment(
    e?: React.FormEvent
  ) {
    e?.preventDefault();

    if (!content.trim() || loading) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `/api/recipes/${recipeId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            content,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ??
            "Failed to post comment"
        );
      }

      onPosted(data as Comment);

      setContent("");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to post comment"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <motion.form
      variants={fadeUpVariants}
      initial="hidden"
      animate="visible"
      onSubmit={submitComment}
      className="
        flex
        flex-col
        gap-3

        rounded-2xl

        border
        border-kitchen-border

        bg-white/80
        backdrop-blur-md

        p-4

        shadow-sm
      "
    >
      <textarea
        value={content}
        disabled={loading}
        maxLength={MAX_LENGTH}
        rows={3}
        placeholder="Add your notes on this recipe..."
        onChange={(e) =>
          setContent(e.target.value)
        }
        onKeyDown={(e) => {
          if (
            (e.metaKey || e.ctrlKey) &&
            e.key === "Enter"
          ) {
            void submitComment();
          }
        }}
        className="
          w-full

          resize-none

          rounded-xl

          border
          border-kitchen-border

          bg-white/60

          p-3

          text-sm

          text-kitchen-text

          placeholder:text-kitchen-text-muted

          outline-none

          transition-all
          duration-200

          disabled:opacity-60

          focus:border-kitchen-primary
          focus:ring-2
          focus:ring-kitchen-primary/15
        "
      />

      <div
        className="
          flex
          items-center
          justify-between
        "
      >
        <AnimatePresence mode="wait">
          {error ? (
            <motion.p
              key={error}
              variants={fadeUpVariants}
              initial="hidden"
              animate="visible"
              exit="hidden"
              className="
                text-xs
                text-red-500
              "
            >
              {error}
            </motion.p>
          ) : (
            <span />
          )}
        </AnimatePresence>

        <span
          className="
            text-xs

            text-kitchen-text-muted

            tabular-nums
          "
        >
          {content.length}/{MAX_LENGTH}
        </span>
      </div>

      <div className="flex justify-end">
        <motion.button
          type="submit"
          disabled={
            loading ||
            !content.trim()
          }
          whileHover={{
            scale: 1.02,
          }}
          whileTap={{
            scale: 0.96,
          }}
          transition={{
            duration: 0.15,
            ease: [0.22, 1, 0.36, 1],
          }}
          className="
            rounded-full

            bg-kitchen-primary

            px-4
            py-2

            text-sm
            font-semibold

            text-white

            shadow-sm

            transition-all
            duration-200

            disabled:pointer-events-none
            disabled:opacity-50
          "
        >
          {loading
            ? "Posting..."
            : "Post Comment"}
        </motion.button>
      </div>
    </motion.form>
  );
}