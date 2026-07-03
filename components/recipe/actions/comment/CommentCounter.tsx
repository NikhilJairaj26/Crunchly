"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import { countVariants } from "./commentAnimations";

type Props = {
  count: number;
};

export default function CommentCounter({
  count,
}: Props) {
  return (
    <div
      className="
        relative

        ml-1

        flex
        h-7
        min-w-[2.25rem]

        items-center
        justify-center

        overflow-hidden

        rounded-full

        bg-kitchen-primary-soft

        px-2.5
      "
    >
      <AnimatePresence
        mode="popLayout"
        initial={false}
      >
        <motion.span
          key={count}
          variants={countVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          className="
            absolute

            text-xs
            font-semibold

            tabular-nums

            text-kitchen-primary
          "
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}