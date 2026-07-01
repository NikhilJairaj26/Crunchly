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
        w-16
        h-14
        flex
        items-center
        justify-center
        group
      "
    >
      {/* Shadow */}

      <motion.div
        animate={{
          scale: open ? 1.1 : 1,
          opacity: open ? 0.18 : 0.08,
        }}
        className="
          absolute
          bottom-1
          w-10
          h-2
          rounded-full
          bg-black
          blur-md
        "
      />

      {/* Pass Rail */}

      <motion.div
        animate={{
          y: open ? -1 : 0,
        }}
        className="
          absolute
          top-2
          w-11
          h-1
          rounded-full
          bg-stone-700
        "
      />

      {/* Chef Hat */}

      <motion.div
        animate={{
          y: open ? -5 : 0,
          rotate: open ? -5 : 0,
        }}
        whileHover={{
          y: -3,
        }}
        transition={{
          type: "spring",
          stiffness: 300,
          damping: 16,
        }}
        className="
          absolute
          top-0
        "
      >
        <ChefHat
          size={20}
          className="text-white fill-white stroke-stone-700"
        />
      </motion.div>

      {/* Ticket */}

      <motion.div
        animate={{
          y: open ? 4 : 0,
          rotate: open ? -2 : 0,
        }}
        transition={{
          type: "spring",
          stiffness: 280,
        }}
        className="
          absolute
          top-4
          w-10
          rounded-md
          border
          border-stone-300
          bg-stone-50
          shadow-md
          overflow-hidden
        "
      >
        <div className="px-2 py-2">
          <div className="h-[2px] bg-stone-300 rounded-full mb-1" />
          <div className="h-[2px] bg-stone-300 rounded-full mb-1 w-3/4" />
          <div className="h-[2px] bg-stone-300 rounded-full w-1/2" />
        </div>
      </motion.div>
    </button>
  );
}