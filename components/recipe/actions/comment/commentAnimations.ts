import { Variants } from "framer-motion";

/* ------------------------------------------------ */
/* Button */
/* ------------------------------------------------ */

export const buttonVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
  },

  hover: {
    y: -2,
    scale: 1.02,

    transition: {
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1],
    },
  },

  tap: {
    y: 1,
    scale: 0.96,

    transition: {
      duration: 0.1,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

/* ------------------------------------------------ */
/* Icon */
/* ------------------------------------------------ */

export const iconVariants: Variants = {
  idle: {
    rotate: 4,
    y: 0,
    scale: 1,
  },

  hover: {
    rotate: 8,
    y: -2,
    scale: 1.05,

    transition: {
      rotate: {
        duration: 0.2,
      },

      y: {
        duration: 0.2,
      },

      scale: {
        duration: 0.35,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  },

  tap: {
    rotate: -3,
    y: 1,
    scale: 0.92,

    transition: {
      duration: 0.1,
    },
  },

  open: {
    rotate: [4, -3, 0],
    y: [2, 0, 0],
    scale: [0.9, 1.12, 1],

    transition: {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

/* ------------------------------------------------ */
/* Counter */
/* ------------------------------------------------ */

export const countVariants: Variants = {
  initial: {
    opacity: 0,
    y: 8,
    scale: 0.92,
  },

  animate: {
    opacity: 1,
    y: 0,
    scale: 1,

    transition: {
      duration: 0.22,
      ease: [0.22, 1, 0.36, 1],
    },
  },

  exit: {
    opacity: 0,
    y: -8,
    scale: 0.92,

    transition: {
      duration: 0.16,
      ease: [0.4, 0, 1, 1],
    },
  },
};

/* ------------------------------------------------ */
/* Panel */
/* ------------------------------------------------ */

export const panelVariants: Variants = {
  collapsed: {
    opacity: 0,
    height: 0,
    y: -8,
  },

  expanded: {
    opacity: 1,
    height: "auto",
    y: 0,

    transition: {
      duration: 0.34,
      ease: [0.22, 1, 0.36, 1],

      when: "beforeChildren",
      staggerChildren: 0.06,
    },
  },
};

/* ------------------------------------------------ */
/* Shared child animation */
/* ------------------------------------------------ */

export const fadeUpVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 10,
  },

  visible: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.25,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};