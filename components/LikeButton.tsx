"use client";

import { useState } from "react";

type Props = {
  recipeId: number;
  likesCount: number;
  likedByCurrentUser: boolean;
};

export default function LikeButton({
  recipeId,
  likesCount,
  likedByCurrentUser,
}: Props) {
  const [count, setCount] = useState(likesCount);
  const [liked, setLiked] = useState(likedByCurrentUser);
  const [loading, setLoading] = useState(false);

  async function toggleLike() {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch(
        `/api/recipes/${recipeId}/like`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      if (data.liked) {
        setLiked(true);
        setCount((prev) => prev + 1);
      } else {
        setLiked(false);
        setCount((prev) => prev - 1);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggleLike}
      className="mt-2 border rounded px-3 py-2"
    >
      {liked ? "❤️ Liked" : "🤍 Like"} ({count})
    </button>
  );
}