"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";

import LikeIcon from "./LikeIcon";
import FlourBurst from "./FlourBurst";
import TasteTested from "./TasteTested";

import {
  buttonVariants,
  countVariants,
} from "./likeAnimations";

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
  const [liked, setLiked] = useState(
    likedByCurrentUser
  );

  const [count, setCount] = useState(
    likesCount
  );

  const [loading, setLoading] =
    useState(false);

  const [showFlour, setShowFlour] =
    useState(false);

  const [showTaste, setShowTaste] =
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

      if (!response.ok) {
        throw new Error();
      }

      if (data.liked) {
        setLiked(true);
        setCount((c) => c + 1);

        setShowFlour(true);
        setShowTaste(true);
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
    if (!showFlour) return;

    const timer = setTimeout(() => {
      setShowFlour(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [showFlour]);

  useEffect(() => {
    if (!showTaste) return;

    const timer = setTimeout(() => {
      setShowTaste(false);
    }, 800);

    return () => clearTimeout(timer);
  }, [showTaste]);

  return (
    <motion.button
      type="button"
      onClick={toggleLike}
      disabled={loading}
      variants={buttonVariants}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="tap"
      className="
        relative

        flex
        items-center
        gap-3

        overflow-visible

        rounded-2xl

        border

        px-4
        py-3

        transition-colors
        duration-300

        disabled:pointer-events-none

        backdrop-blur-md

        shadow-sm

        hover:shadow-md

        border-kitchen-border

        bg-white/80
      "
    >
      <FlourBurst
        show={showFlour}
      />

      <TasteTested
        show={showTaste}
      />

      <LikeIcon
        liked={liked}
      />

      <span
        className="
          text-sm
          font-medium
          text-kitchen-text
        "
      >
        Like
      </span>

      <motion.span
        key={count}
        variants={countVariants}
        initial="initial"
        animate="animate"
        className="
          ml-1

          rounded-full

          bg-kitchen-primary-soft

          px-2.5
          py-1

          text-xs
          font-semibold

          text-kitchen-primary
        "
      >
        {count}
      </motion.span>
    </motion.button>
  );
}