"use client";

import { motion } from "framer-motion";

type Props = {
  active: boolean;
};

export default function NotebookShadow({
  active,
}: Props) {
  return (
    <motion.div
      animate={
        active
          ? {
              scaleX: [1.1, 0.82, 1],
              scaleY: [1, 0.75, 1],
              opacity: [0.12, 0.28, 0.12],
            }
          : {
              scaleX: 1,
              scaleY: 1,
              opacity: 0.12,
            }
      }
      transition={{
        duration: 0.4,
        times: [0, 0.4, 1],
      }}
      className="
        pointer-events-none

        absolute
        bottom-1
        left-1/2

        h-2
        w-8

        -translate-x-1/2

        rounded-full

        bg-black/20

        blur-[4px]
      "
    />
  );
}