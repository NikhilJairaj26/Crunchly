"use client";

import { useState } from "react";

type Props = {
  recipeId: number;
  likesCount: number;
  likedByCurrentUser: boolean;
};

export default function useLike({
  recipeId,
  likesCount,
  likedByCurrentUser,
}: Props) {
  const [liked, setLiked] =
    useState(likedByCurrentUser);

  const [count, setCount] =
    useState(likesCount);

  const [loading, setLoading] =
    useState(false);

  const [impact, setImpact] =
    useState(false);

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
        setCount((c) => c + 1);

        setImpact(true);

        setTimeout(() => {
          setImpact(false);
        }, 700);
      } else {
        setLiked(false);
        setCount((c) => c - 1);
      }
    } finally {
      setLoading(false);
    }
  }

  return {
    liked,
    count,
    loading,
    impact,
    toggleLike,
  };
}