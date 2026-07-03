import { Variants } from "framer-motion";

export const buttonVariants: Variants = {
  rest: {
    y: 0,
    scale: 1,
  },

  hover: {
    y: -2,
    scale: 1.015,

    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },

  tap: {
    scale: 0.97,

    transition: {
      duration: 0.08,
      ease: "easeOut",
    },
  },
};

export const iconVariants: Variants = {
  idle: {
    rotate: -6,
    y: 0,
    scale: 1,
  },

  hover: {
    rotate: -12,
    y: -2,
    scale: [1, 1.07, 1],

    transition: {
      rotate: {
        duration: 0.2,
        ease: "easeOut",
      },
      y: {
        duration: 0.2,
        ease: "easeOut",
      },
      scale: {
        duration: 0.9,
        repeat: Infinity,
        ease: "easeInOut",
      },
    },
  },

  tap: {
    rotate: 6,
    y: 3,
    scale: 0.9,

    transition: {
      duration: 0.08,
      ease: "easeOut",
    },
  },

  liked: {
    rotate: [6, -4, 0],
    y: [3, 0, 0],
    scale: [0.9, 1.18, 1],

    transition: {
      duration: 0.4,
      ease: "easeOut",
    },
  },
};

export const stampMarkVariants: Variants = {
  hidden: {
    opacity: 0,
    scale: 0.8,
    rotate: -10,
    y: 6,
  },

  visible: {
    opacity: 1,
    scale: 1,
    rotate: -4,
    y: -14,

    transition: {
      duration: 0.25,
      ease: "easeOut",
    },
  },

  exit: {
    opacity: 0,
    scale: 0.92,
    rotate: -10,
    y: -26,

    transition: {
      duration: 0.2,
      ease: "easeIn",
    },
  },
};