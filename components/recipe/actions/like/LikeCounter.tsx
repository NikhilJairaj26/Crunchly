"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

type Props = {
  count: number;
};

export default function LikeCounter({
  count,
}: Props) {
  return (
    <div
      className="
        relative

        flex
        h-6
        w-8

        items-center
        justify-center

        overflow-hidden
      "
    >
      <AnimatePresence
        mode="popLayout"
        initial={false}
      >
        <motion.span
          key={count}
          initial={{
            y: 12,
            opacity: 0,
            scale: 0.9,
          }}
          animate={{
            y: 0,
            opacity: 1,
            scale: 1,
          }}
          exit={{
            y: -12,
            opacity: 0,
            scale: 0.9,
          }}
          transition={{
            duration: 0.22,
          }}
          className="
            absolute

            text-sm
            font-bold

            text-kitchen-primary
          "
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}