"use client";

import { motion } from "framer-motion";
import { Search } from "lucide-react";

import { searchInputVariants } from "./searchAnimations";

type Props = {
  value: string;
  onChange: (value: string) => void;
  onFocus?: () => void;
};

export default function SearchInput({
  value,
  onChange,
  onFocus,
}: Props) {
  return (
    <motion.div
      variants={searchInputVariants}
      initial="rest"
      whileHover="hover"
      whileFocus="focus"
      animate="rest"
      className="
        flex
        items-center
        gap-3

        border
        border-stone-300
        border-dashed

        bg-stone-50

        px-4
        py-2.5

        shadow-sm

        transition
      "
    >
      <Search
        size={18}
        className="text-stone-500"
      />

      <input
        type="text"
        value={value}
        placeholder="LOOK UP A RECIPE..."
        onChange={(e) =>
          onChange(e.target.value)
        }
        onFocus={onFocus}
        className="
          flex-1

          bg-transparent

          text-sm
          font-mono
          uppercase
          tracking-wide

          placeholder:text-stone-400

          outline-none
        "
      />
    </motion.div>
  );
}