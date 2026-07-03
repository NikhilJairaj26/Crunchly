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
          initial={{
            y: 10,
            opacity: 0,
            scale: 0.9,
          }}
          animate={{
            y: 0,
            opacity: 1,
            scale: 1,
          }}
          exit={{
            y: -10,
            opacity: 0,
            scale: 0.9,
          }}
          transition={{
            duration: 0.22,
            ease: "easeOut",
          }}
          className="
            absolute

            text-xs
            font-semibold

            text-kitchen-primary
          "
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </div>
  );
}