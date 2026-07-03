"use client";

import { useEffect, useState } from "react";

import CommentList from "./CommentList";
import CommentForm from "./CommentForm";

import { Comment } from "./types";

type Props = {
  recipeId: number;
  opening: boolean;
  closing: boolean;
};

export default function CommentsPanel({
  recipeId,
  opening: _opening,
  closing: _closing,
}: Props) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadComments() {
      setLoading(true);

      try {
        const response = await fetch(
          `/api/recipes/${recipeId}/comments`
        );

        if (!response.ok) {
          throw new Error(
            "Failed to load comments"
          );
        }

        const data: Comment[] =
          await response.json();

        if (!cancelled) {
          setComments(data);
        }
      } catch (error) {
        console.error(error);
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadComments();

    return () => {
      cancelled = true;
    };
  }, [recipeId]);

  function handlePosted(comment: Comment) {
    setComments((prev) => [
      comment,
      ...prev,
    ]);
  }

  return (
    <div
      className="
        flex
        flex-col
        gap-4
      "
    >
      <CommentForm
        recipeId={recipeId}
        onPosted={handlePosted}
      />

      <CommentList
        comments={comments}
        loading={loading}
      />
    </div>
  );
}