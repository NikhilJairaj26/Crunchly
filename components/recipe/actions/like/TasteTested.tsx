"use client";

import { AnimatePresence, motion } from "framer-motion";

import { stampMarkVariants } from "./likeAnimations";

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
          variants={stampMarkVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="
            pointer-events-none

            absolute
            -top-8
            left-1/2

            -translate-x-1/2

            whitespace-nowrap

            rounded-md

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