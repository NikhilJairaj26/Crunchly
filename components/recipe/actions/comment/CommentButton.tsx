"use client";

import { motion } from "framer-motion";

import CommentIcon from "./CommentIcon";

import NotebookShadow from "./NotebookShadow";
import PaperDust from "./PaperDust";

import CommentLabel from "./CommentLabel";
import CommentCounter from "./CommentCounter";

import {
  buttonVariants,
  iconVariants,
} from "./commentAnimations";

type Props = {
  commentsCount: number;
  expanded: boolean;
  opening: boolean;
  closing: boolean;
  onToggle: () => void;
};

export default function CommentButton({
    commentsCount,
    expanded,
    opening,
    closing,
    onToggle,
}: Props) {
    const impact = opening;

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      variants={buttonVariants}
      initial="rest"
      animate="rest"
      whileHover="hover"
      whileTap="tap"
        className="
        relative
        w-full

        group

        flex
        items-center
        justify-center
        gap-2

        overflow-visible

        rounded-2xl

        border
        border-kitchen-border

        bg-white/80
        backdrop-blur-md

        px-3
        py-2.5

        shadow-sm

        transition-colors
        duration-300

        hover:shadow-md
        "
    >
      <NotebookShadow
        active={impact}
        />

        <PaperDust
        show={impact}
        />

        <motion.div
        variants={iconVariants}
        initial="idle"
        animate={expanded ? "open" : "idle"}
        whileHover="hover"
        className="
            flex
            items-center
            justify-center
        "
        >
        <CommentIcon
            className={
            expanded
                ? `
                h-[18px]
                w-[18px]
                text-kitchen-primary
                `
                : `
                h-[18px]
                w-[18px]
                text-zinc-500

                group-hover:text-kitchen-primary
                `
            }
        />
        </motion.div>

        <CommentLabel
        expanded={expanded}
        />

        <CommentCounter
        count={commentsCount}
        />
    </motion.button>
  );
}