"use client";

import { motion } from "framer-motion";
import { UtensilsCrossed } from "lucide-react";

import { iconVariants } from "./likeAnimations";

type Props = {
  liked: boolean;
};

export default function LikeIcon({
  liked,
}: Props) {
  return (
    <motion.div
      variants={iconVariants}
      initial="idle"
      animate={liked ? "liked" : "idle"}
      whileHover="hover"
      className="
        relative
        flex
        items-center
        justify-center
      "
    >
      <UtensilsCrossed
        size={18}
        strokeWidth={2.3}
        className={
          liked
            ? `
              text-kitchen-primary
              fill-kitchen-primary/15
            `
            : `
              text-kitchen-text-muted
            `
        }
      />
    </motion.div>
  );
}