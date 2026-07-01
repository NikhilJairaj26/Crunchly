"use client";

import { useState, useId } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const LOGO_TEXT = "CrunchLy";

// Deterministic pseudo-random per letter, so each candle flickers
// a little differently but consistently across renders.
function seedFor(i: number) {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
}

function Flame({ seed, gradientId }: { seed: number; gradientId: string }) {
  return (
    <motion.svg
      width="9"
      height="13"
      viewBox="0 0 9 13"
      initial={{ opacity: 0, scale: 0.4, y: 2 }}
      animate={{
        opacity: [0.85, 1, 0.75, 1, 0.9],
        scaleY: [1, 1.18, 0.92, 1.22, 1],
        scaleX: [0.95, 1.08, 0.88, 1.1, 0.95],
        rotate: [-2, 2, -3, 1.5, -1],
        y: [0, -0.6, 0.3, -0.8, 0],
      }}
      exit={{ opacity: 0, scale: 0.3, transition: { duration: 0.25 } }}
      transition={{
        duration: 0.5 + seed * 0.35,
        repeat: Infinity,
        ease: "easeInOut",
      }}
      className="pointer-events-none absolute -top-[13px] left-1/2 -translate-x-1/2"
      style={{ transformOrigin: "50% 100%" }}
    >
      <defs>
        <radialGradient id={gradientId} cx="50%" cy="80%" r="70%">
          <stop offset="0%" stopColor="#FFF7D6" />
          <stop offset="35%" stopColor="#FDE68A" />
          <stop offset="70%" stopColor="#F97316" />
          <stop offset="100%" stopColor="#C2410C" />
        </radialGradient>
      </defs>
      <path
        d="M4.5 0C4.5 2.6 2 3.6 2 6.6a2.5 3 0 0 0 5 0c0-1.7-1.2-2.2-1.2-3.8C5.4 4.2 4.6 4 4.6 5.1C4.6 3.6 4.5 3.2 4.5 0Z"
        fill={`url(#${gradientId})`}
      />
    </motion.svg>
  );
}

function Glow({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible && (
        <motion.span
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{
            opacity: [0.35, 0.55, 0.3, 0.5, 0.35],
            scale: [1, 1.12, 0.95, 1.08, 1],
          }}
          exit={{ opacity: 0, scale: 0.6, transition: { duration: 0.3 } }}
          transition={{ duration: 1.1, repeat: Infinity, ease: "easeInOut" }}
          className="pointer-events-none absolute -top-3 left-1/2 h-5 w-5 -translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(253,186,116,0.9) 0%, rgba(249,115,22,0.35) 45%, transparent 75%)",
            filter: "blur(2px)",
          }}
        />
      )}
    </AnimatePresence>
  );
}

function Letter({
  letter,
  lit,
  seed,
}: {
  letter: string;
  lit: boolean;
  seed: number;
}) {
  const gradientId = useId();

  return (
    <span className="relative inline-block">
      <Glow visible={lit} />

      <AnimatePresence>
        {lit && <Flame seed={seed} gradientId={gradientId} />}
      </AnimatePresence>

      {/* The letter itself — "wax" base color, warms into a glow
          near the base where the flame sits when lit */}
      <motion.span
        initial={false}
        animate={
          lit
            ? {
                color: "#7C2D12",
                textShadow: [
                  "0 1px 0px #FDBA74, 0 -1px 3px rgba(249,115,22,0.7)",
                  "0 1px 0px #FDE68A, 0 -1px 5px rgba(249,115,22,0.9)",
                  "0 1px 0px #FDBA74, 0 -1px 3px rgba(249,115,22,0.6)",
                  "0 1px 0px #FDE68A, 0 -1px 5px rgba(249,115,22,0.9)",
                ],
              }
            : {
                color: "#B45309",
                textShadow: "0 0px 0px rgba(249,115,22,0)",
              }
        }
        transition={
          lit
            ? { duration: 1 + seed * 0.4, repeat: Infinity, ease: "easeInOut" }
            : { duration: 0.6, ease: "easeOut" }
        }
        className="relative inline-block"
        style={{
          // Gradient brightest at the base (near the flame), fading upward
          backgroundImage: lit
            ? "linear-gradient(to top, #FDE68A 0%, #F97316 35%, #7C2D12 85%)"
            : undefined,
          WebkitBackgroundClip: lit ? "text" : undefined,
          backgroundClip: lit ? "text" : undefined,
          WebkitTextFillColor: lit ? "transparent" : undefined,
        }}
      >
        {letter}
      </motion.span>

      {/* Wick — tiny dark stub under the flame, only visible when lit */}
      <AnimatePresence>
        {lit && (
          <motion.span
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            transition={{ duration: 0.2 }}
            className="absolute -top-[3px] left-1/2 h-[3px] w-[1.5px] -translate-x-1/2 bg-stone-800"
            style={{ transformOrigin: "bottom" }}
          />
        )}
      </AnimatePresence>
    </span>
  );
}

export default function Logo() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <Link
      href="/dashboard"
      onMouseLeave={() => setHoveredIndex(null)}
      className="relative inline-flex select-none items-baseline text-3xl font-bold"
    >
      {LOGO_TEXT.split("").map((letter, i) => (
        <span key={i} onMouseEnter={() => setHoveredIndex(i)}>
          <Letter
            letter={letter}
            lit={hoveredIndex === i}
            seed={seedFor(i)}
          />
        </span>
      ))}
    </Link>
  );
}