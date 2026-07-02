import { Variants } from "framer-motion";

export const cardVariants: Variants = {
  initial: {
    opacity: 0,
    y: 30,
    scale: 0.98,
  },

  animate: {
    opacity: 1,
    y: 0,
    scale: 1,

    transition: {
      duration: 0.45,
      ease: "easeOut",
    },
  },

  hover: {
    y: -10,

    transition: {
      duration: 0.25,
    },
  },
};

export const imageVariants: Variants = {
  hover: {
    scale: 1.06,

    transition: {
      duration: 0.45,
    },
  },
};

export const overlayVariants: Variants = {
  initial: {
    opacity: 0,
  },

  hover: {
    opacity: 1,
  },
};

export const footerVariants: Variants = {
  hover: {
    y: -2,
  },
};