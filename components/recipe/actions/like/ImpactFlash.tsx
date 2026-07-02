"use client";

import { motion, AnimatePresence } from "framer-motion";

type Props = {
  active: boolean;
};

export default function ImpactFlash({
  active,
}: Props) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          initial={{
            opacity: 0,
            scale: 0.3,
          }}
          animate={{
            opacity: [0, 0.45, 0],
            scale: [0.3, 1.6, 2],
          }}
          exit={{
            opacity: 0,
          }}
          transition={{
            duration: 0.22,
            ease: "easeOut",
          }}
          className="
            pointer-events-none

            absolute
            inset-0

            rounded-full

            bg-white/40
            blur-sm
          "
        />
      )}
    </AnimatePresence>
  );
}