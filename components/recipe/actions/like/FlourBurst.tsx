"use client";

import { motion, AnimatePresence } from "framer-motion";

type Props = {
  show: boolean;
};

const particles = [
  { x: -18, y: -14, size: 5, delay: 0 },
  { x: 18, y: -16, size: 4, delay: 0.02 },
  { x: -10, y: -26, size: 6, delay: 0.04 },
  { x: 8, y: -30, size: 5, delay: 0.06 },
  { x: -26, y: -2, size: 4, delay: 0.08 },
  { x: 26, y: -4, size: 4, delay: 0.1 },
  { x: -6, y: -12, size: 3, delay: 0.12 },
  { x: 10, y: -8, size: 3, delay: 0.14 },
];

export default function FlourBurst({
  show,
}: Props) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          className="
            pointer-events-none
            absolute
            inset-0
            flex
            items-center
            justify-center
          "
          initial="hidden"
          animate="visible"
          exit="hidden"
        >
          {particles.map((particle, index) => (
            <motion.span
              key={index}
              className="
                absolute
                rounded-full
                bg-white
                shadow-sm
              "
              style={{
                width: particle.size,
                height: particle.size,
              }}
              variants={{
                hidden: {
                  opacity: 0,
                  scale: 0,
                  x: 0,
                  y: 0,
                },

                visible: {
                  opacity: [0, 1, 0],
                  scale: [0.2, 1, 0.6],
                  x: particle.x,
                  y: particle.y,

                  transition: {
                    duration: 0.45,
                    delay: particle.delay,
                    ease: "easeOut",
                  },
                },
              }}
            />
          ))}
        </motion.div>
      )}
    </AnimatePresence>
  );
}