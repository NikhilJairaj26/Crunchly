"use client";

import { useEffect, useState } from "react";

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

  const [showMessage, setShowMessage] =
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

      if (!response.ok) {
        throw new Error("Failed to update like");
      }

      const data = await response.json();

      if (data.liked) {
        setLiked(true);
        setCount((c) => c + 1);

        setImpact(true);
        setShowMessage(true);
      } else {
        setLiked(false);
        setCount((c) => Math.max(0, c - 1));
      }
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (!impact) return;

    const timer = setTimeout(() => {
      setImpact(false);
    }, 450);

    return () => clearTimeout(timer);
  }, [impact]);

  useEffect(() => {
    if (!showMessage) return;

    const timer = setTimeout(() => {
      setShowMessage(false);
    }, 900);

    return () => clearTimeout(timer);
  }, [showMessage]);

  return {
    liked,
    count,
    loading,
    impact,
    showMessage,
    toggleLike,
  };
}