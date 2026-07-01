"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";

import PotIcon from "./PotIcon";
import { buttonPuffVariants } from "./createAnimations";

export default function CreateRecipeButton() {
  const [active, setActive] = useState(false);

  function handleClick() {
    setActive(true);
    setTimeout(() => setActive(false), 700);
  }

  return (
    <Link href="/recipes/new" onClick={handleClick}>
      <motion.div
        variants={buttonPuffVariants}
        initial="rest"
        animate={active ? "active" : "rest"}
        whileHover={
          !active
            ? { backgroundColor: "#FEF3C7" }
            : undefined
        }
        transition={{ duration: 0.2 }}
        className="
          relative
          flex
          items-center
          gap-3
          overflow-visible
          border
          border-dashed
          border-stone-300
          bg-stone-50
          px-4
          py-2.5
          shadow-sm
          font-mono
          text-sm
          uppercase
          tracking-wide
          cursor-pointer
          select-none
        "
      >
        <PotIcon active={active} />

        <span className="text-stone-700">
          {active ? "Firing up..." : "New Recipe"}
        </span>
      </motion.div>
    </Link>
  );
}