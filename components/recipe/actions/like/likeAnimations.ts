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
    rotate: 0,
    scale: 1,
  },

  hover: {
    rotate: -8,
    scale: 1.06,

    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },

  liked: {
    rotate: 0,
    scale: [1, 1.18, 1],

    transition: {
      duration: 0.35,
      ease: "easeOut",
    },
  },
};

export const countVariants: Variants = {
  initial: {
    opacity: 0,
    y: 6,
  },

  animate: {
    opacity: 1,
    y: 0,

    transition: {
      duration: 0.2,
      ease: "easeOut",
    },
  },
};

export const flourVariants: Variants = {
  hidden: {
    opacity: 0,
  },

  visible: {
    opacity: 1,

    transition: {
      duration: 0.05,
    },
  },
};

export const labelVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 8,
    scale: 0.96,
  },

  visible: {
    opacity: 1,
    y: -12,
    scale: 1,

    transition: {
      duration: 0.3,
      ease: "easeOut",
    },
  },

  exit: {
    opacity: 0,
    y: -22,
    scale: 0.96,

    transition: {
      duration: 0.2,
      ease: "easeIn",
    },
  },
};