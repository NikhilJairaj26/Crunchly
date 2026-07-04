"use client";

import { motion } from "framer-motion";
import { ChefHat } from "lucide-react";

type Props = {
  open: boolean;
  onClick: () => void;
};

export default function ChefButton({
  open,
  onClick,
}: Props) {
  return (
    <button
      onClick={onClick}
      aria-label="Kitchen Menu"
      className="
        relative

        flex
        h-14
        w-14

        items-center
        justify-center

        rounded-full

        transition-colors
        duration-200

        hover:bg-amber-50
      "
    >
      {/* Steam wisps, only while open */}
      {open && (
        <div
          className="
            absolute
            -top-1

            flex
            gap-1.5
          "
        >
            <motion.span
              className="
                block
                h-3
                w-0.5

                rounded-full

                bg-stone-300
              "
              initial={{ opacity: 0, y: 4 }}
              animate={{
                opacity: [0, 1, 0],
                y: -8,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "easeOut",
              }}
            />

            <motion.span
              className="
                block
                h-3
                w-0.5

                rounded-full

                bg-stone-300
              "
              initial={{ opacity: 0, y: 4 }}
              animate={{
                opacity: [0, 1, 0],
                y: -8,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "easeOut",
                delay: 0.3,
              }}
            />

            <motion.span
              className="
                block
                h-3
                w-0.5

                rounded-full

                bg-stone-300
              "
              initial={{ opacity: 0, y: 4 }}
              animate={{
                opacity: [0, 1, 0],
                y: -8,
              }}
              exit={{ opacity: 0 }}
              transition={{
                duration: 1,
                repeat: Infinity,
                ease: "easeOut",
                delay: 0.6,
              }}
            />
          </div>
        )}

      <motion.div
        initial={false}
        animate={
          open
            ? {
                scaleY: [1, 1.22, 1.1],
                scaleX: [1, 0.92, 1],
                rotate: -8,
                y: -2,
              }
            : {
                scaleY: 1,
                scaleX: 1,
                rotate: 0,
                y: 0,
              }
        }
        whileHover={{
          rotate: [0, -10, 8, -4, 0],
          transition: {
            duration: 0.5,
            ease: "easeInOut",
          },
        }}
        transition={{
          duration: 0.35,
          ease: "easeOut",
        }}
      >
        <ChefHat
          size={24}
          className="text-amber-700"
          strokeWidth={2}
        />
      </motion.div>
    </button>
  );
}