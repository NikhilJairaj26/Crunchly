"use client";

import { motion } from "framer-motion";

import LikeIcon from "./LikeIcon";
import LikeLabel from "./LikeLabel";
import LikeCounter from "./LikeCounter";
import ImpactFlash from "./ImpactFlash";
import ImpactShadow from "./ImpactShadow";
import FlourBurst from "./FlourBurst";
import TasteTested from "./TasteTested";
import useLike from "./useLike";

import { buttonVariants } from "./likeAnimations";

type Props = {
  recipeId: number;
  likesCount: number;
  likedByCurrentUser: boolean;
  compact?: boolean;
};

export default function LikeButton({
  recipeId,
  likesCount,
  likedByCurrentUser,
  compact = false,
}: Props) {
  const {
    liked,
    count,
    loading,
    impact,
    showMessage,
    toggleLike,
  } = useLike({
    recipeId,
    likesCount,
    likedByCurrentUser,
  });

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
        w-full
        min-w-0

        flex
        items-center
        justify-center
        gap-1.5

        overflow-visible

        rounded-2xl

        border

        px-2
        py-2.5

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
      <ImpactShadow
        active={impact}
      />

      <ImpactFlash
        active={impact}
      />

      <FlourBurst
        show={impact}
      />

      <TasteTested
        show={showMessage}
      />

      <LikeIcon
        liked={liked}
      />

      {!compact && (
        <LikeLabel
          liked={liked}
        />
      )}

      <LikeCounter
        count={count}
      />
    </motion.button>
  );
}