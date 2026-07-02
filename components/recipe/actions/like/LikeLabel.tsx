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
        h-6
        overflow-hidden
      "
    >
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
            absolute
            whitespace-nowrap

            font-semibold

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
