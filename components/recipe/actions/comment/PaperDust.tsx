"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

type Props = {
  show: boolean;
};

const particles = [
  { x: -12, y: -10, size: 3, delay: 0 },
  { x: 12, y: -12, size: 3, delay: 0.03 },
  { x: -20, y: -4, size: 4, delay: 0.06 },
  { x: 18, y: -6, size: 3, delay: 0.09 },
  { x: -6, y: -22, size: 2, delay: 0.12 },
  { x: 8, y: -20, size: 2, delay: 0.15 },
];

export default function PaperDust({
  show,
}: Props) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="
            absolute
            inset-0

            pointer-events-none

            flex
            items-center
            justify-center
          "
        >
          {particles.map(
            (particle, index) => (
              <motion.span
                key={index}
                className="
                  absolute

                  rounded-full

                  bg-amber-100
                "
                style={{
                  width: particle.size,
                  height: particle.size,
                }}
                initial={{
                  opacity: 0,
                  scale: 0,
                  x: 0,
                  y: 0,
                }}
                animate={{
                  opacity: [0, 0.8, 0],
                  scale: [0.3, 1, 0.7],
                  x: particle.x,
                  y: particle.y,
                }}
                exit={{
                  opacity: 0,
                }}
                transition={{
                  duration: 0.45,
                  delay: particle.delay,
                  ease: "easeOut",
                }}
              />
            )
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}