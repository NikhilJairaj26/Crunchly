"use client";

import { motion } from "framer-motion";

import { lidVariants, steamVariants } from "./createAnimations";

type Props = {
  active: boolean;
};

export default function PotIcon({ active }: Props) {
  return (
    <div className="relative flex h-[18px] w-[22px] shrink-0 items-end justify-center">
      {/* Steam — rises directly out of the pot, inside the button's own space */}
      <div className="pointer-events-none absolute -top-2 flex gap-[3px]">
        {[0, 1].map((i) => (
          <motion.span
            key={i}
            custom={i}
            variants={steamVariants}
            initial="hidden"
            animate={active ? "visible" : "hidden"}
            className="block h-[6px] w-[3px] rounded-full bg-stone-400/80 blur-[0.5px]"
          />
        ))}
      </div>

      {/* Pot */}
      <svg width="22" height="18" viewBox="0 0 22 18" fill="none">
        {/* Body */}
        <path
          d="M3 8h16l-1.3 7a2 2 0 0 1-2 1.7H6.3a2 2 0 0 1-2-1.7L3 8Z"
          fill="currentColor"
          className="text-amber-700"
        />

        {/* Handles */}
        <rect x="0.3" y="7" width="3" height="1.8" rx="0.9" fill="currentColor" className="text-amber-800" />
        <rect x="18.7" y="7" width="3" height="1.8" rx="0.9" fill="currentColor" className="text-amber-800" />

        {/* Lid — animates independently of the body */}
        <motion.g
          variants={lidVariants}
          initial="closed"
          animate={active ? "open" : "closed"}
          style={{ originX: 0.5, originY: 1 }}
        >
          <ellipse cx="11" cy="7" rx="8" ry="1.6" fill="currentColor" className="text-amber-600" />
          <rect x="9.7" y="3.2" width="2.6" height="2" rx="0.6" fill="currentColor" className="text-amber-600" />
          <circle cx="11" cy="2.7" r="1" fill="currentColor" className="text-amber-600" />
        </motion.g>
      </svg>
    </div>
  );
}