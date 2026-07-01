"use client";

import Link from "next/link";
import { motion, Variants } from "framer-motion";

type Props = {
  href?: string;
  label: string;
  icon: React.ReactNode;
  iconVariants: Variants;
  danger?: boolean;
  onClick?: () => void;
};

export default function KitchenMenuItem({
  href,
  label,
  icon,
  iconVariants,
  danger = false,
  onClick,
}: Props) {
  const content = (
    <motion.div
      initial="rest"
      whileHover="hover"
      whileTap="tap"
      animate="rest"
      className="
        group
        flex
        items-center
        gap-4
        px-6
        py-4
        cursor-pointer
        transition-colors
        duration-200
        hover:bg-amber-50
      "
    >
      <motion.div
        variants={iconVariants}
        transition={{
          duration: 0.28,
          ease: "easeOut",
        }}
        className={
          danger
            ? "text-red-500"
            : "text-amber-700"
        }
      >
        {icon}
      </motion.div>

      <span
        className={`font-medium ${
          danger
            ? "text-red-600"
            : "text-stone-700"
        }`}
      >
        {label}
      </span>
    </motion.div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return (
    <button
      onClick={onClick}
      className="w-full text-left"
    >
      {content}
    </button>
  );
}