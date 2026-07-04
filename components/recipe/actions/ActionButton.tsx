"use client";

import { motion } from "framer-motion";
import { LucideIcon } from "lucide-react";

type Props = {
  icon: LucideIcon;

  count?: number;

  active?: boolean;

  onClick?: () => void;

  disabled?: boolean;
};

export default function ActionButton({
  icon: Icon,
  count,
  active = false,
  onClick,
  disabled = false,
}: Props) {
  return (
    <motion.button
      whileHover={{
        y: -2,
        scale: 1.03,
      }}
      whileTap={{
        scale: 0.94,
      }}
      transition={{
        duration: 0.2,
      }}
      onClick={onClick}
      disabled={disabled}
      className="
        group

        flex
        items-center
        justify-center
        gap-1.5

        rounded-xl

        px-2
        py-2

        transition-all
        duration-200

        disabled:pointer-events-none
        disabled:opacity-50
      "
    >
      <Icon
        size={18}
        className={`
          transition-colors
          duration-200

          ${
            active
              ? "fill-amber-500 text-amber-500"
              : "text-zinc-500 group-hover:text-amber-500"
          }
        `}
      />

      {count !== undefined && (
        <span
          className="
            text-sm
            font-medium

            text-zinc-500

            group-hover:text-zinc-900
          "
        >
          {count}
        </span>
      )}
    </motion.button>
  );
}