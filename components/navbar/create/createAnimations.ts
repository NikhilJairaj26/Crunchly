import { Variants } from "framer-motion";

// Icon wobble on hover (idle state, before click)
export const panVariants: Variants = {
  rest: { rotate: 0, y: 0 },
  hover: {
    rotate: -8,
    y: -1,
    transition: { type: "spring", stiffness: 400, damping: 16 },
  },
};

// The whole button reacts on click — like the steam escaping shook the ticket
export const buttonPuffVariants: Variants = {
  rest: {
    scale: 1,
    backgroundColor: "#FAFAF9", // stone-50
  },
  active: {
    scale: [1, 1.04, 1],
    backgroundColor: ["#FAFAF9", "#FEF3C7", "#FAFAF9"], // stone-50 -> amber-100 -> stone-50
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

// Lid pops open, attached directly to the pot
export const lidVariants: Variants = {
  closed: { y: 0, rotate: 0 },
  open: {
    y: -3,
    rotate: -24,
    transition: { duration: 0.3, ease: "easeOut" },
  },
};

// Steam wisps rising straight out of the pot, staggered
export const steamVariants: Variants = {
  hidden: { opacity: 0, y: 0, scale: 0.5 },
  visible: (i: number) => ({
    opacity: [0, 0.9, 0],
    y: -14,
    scale: 1,
    transition: {
      duration: 0.7,
      delay: 0.1 + i * 0.1,
      ease: "easeOut",
    },
  }),
};