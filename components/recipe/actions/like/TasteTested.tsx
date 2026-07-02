"use client";

import { AnimatePresence, motion } from "framer-motion";

type Props = {
  show: boolean;
};

export default function TasteTested({
  show,
}: Props) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{
            opacity: 0,
            y: 8,
            scale: 0.96,
          }}
          animate={{
            opacity: 1,
            y: -12,
            scale: 1,
          }}
          exit={{
            opacity: 0,
            y: -24,
            scale: 0.96,
          }}
          transition={{
            duration: 0.35,
            ease: "easeOut",
          }}
          className="
            pointer-events-none

            absolute
            -top-8
            left-1/2

            -translate-x-1/2

            whitespace-nowrap

            rounded-full

            border
            border-amber-200/70

            bg-white/90
            backdrop-blur-md

            px-3
            py-1

            shadow-sm
          "
        >
          <span
            className="
              text-[10px]
              font-semibold
              uppercase
              tracking-[0.22em]

              text-amber-700
            "
          >
            Taste Tested
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}