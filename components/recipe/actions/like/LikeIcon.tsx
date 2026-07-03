"use client";

import { motion } from "framer-motion";

import StampIcon from "./StampIcon";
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
      whileTap="tap"
      className="
        relative
        flex
        items-center
        justify-center
      "
    >
      <StampIcon
        className={
          liked
            ? `
              h-5
              w-5
              text-kitchen-primary
            `
            : `
              h-5
              w-5
              text-kitchen-text-muted
            `
        }
      />
    </motion.div>
  );
}