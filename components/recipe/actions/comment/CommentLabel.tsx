"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import { fadeUpVariants } from "./commentAnimations";

type Props = {
  expanded: boolean;
};

export default function CommentLabel({
  expanded,
}: Props) {
  return (
    <div
      className="
        relative

        grid
        h-6

        items-center
      "
    >
      {/* Invisible sizing element */}
      <span
        aria-hidden="true"
        className="
          invisible

          col-start-1
          row-start-1

          whitespace-nowrap

          text-sm
          font-medium
        "
      >
        Kitchen Notes
      </span>

      <AnimatePresence
        mode="wait"
        initial={false}
      >
        <motion.span
          key={expanded ? "open" : "notes"}
          variants={fadeUpVariants}
          initial="hidden"
          animate="visible"
          exit="hidden"
          className="
            col-start-1
            row-start-1

            whitespace-nowrap

            text-sm
            font-medium

            text-kitchen-text
          "
        >
          {expanded
            ? "Open"
            : "Notes"}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}