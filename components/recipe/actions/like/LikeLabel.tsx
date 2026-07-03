"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

type Props = {
  liked: boolean;
};

export default function LikeLabel({
  liked,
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
        Approved
      </span>

      <AnimatePresence
        mode="wait"
        initial={false}
      >
        <motion.span
          key={liked ? "approved" : "approve"}
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          exit={{
            opacity: 0,
            y: -10,
          }}
          transition={{
            duration: 0.18,
          }}
          className="
            col-start-1
            row-start-1

            whitespace-nowrap

            text-sm
            font-medium

            text-kitchen-text
          "
        >
          {liked
            ? "Approved"
            : "Approve"}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}