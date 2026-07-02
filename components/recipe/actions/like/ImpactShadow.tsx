"use client";

import { motion } from "framer-motion";

type Props = {
  active: boolean;
};

export default function ImpactShadow({
  active,
}: Props) {
  return (
    <motion.div
      animate={
        active
          ? {
              scaleX: [1.25, 0.75, 1],
              scaleY: [1, 0.55, 1],
              opacity: [0.15, 0.35, 0.15],
            }
          : {
              scaleX: 1,
              scaleY: 1,
              opacity: 0.15,
            }
      }
      transition={{
        duration: 0.45,
        times: [0, 0.4, 1],
      }}
      className="
        absolute

        bottom-1
        left-1/2

        h-2
        w-8

        -translate-x-1/2

        rounded-full

        bg-black/20

        blur-[4px]

        pointer-events-none
      "
    />
  );
}