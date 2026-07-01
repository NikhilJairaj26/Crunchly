import { Variants } from "framer-motion";

/*
|--------------------------------------------------------------------------
| Chef Hat
|--------------------------------------------------------------------------
*/

export const chefHatVariants: Variants = {
  rest: {
    scale: 1,
    y: 0,
    rotate: 0,
  },

  hover: {
    scale: 1.12,
    y: -3,
    rotate: -5,
    transition: {
      type: "spring",
      stiffness: 350,
      damping: 15,
    },
  },

  tap: {
    scale: 0.96,
  },
};

/*
|--------------------------------------------------------------------------
| Recipe Book
|--------------------------------------------------------------------------
|
| No rotateY (causes SVG blur).
|
*/

export const recipeBookVariants: Variants = {
  rest: {
    scale: 1,
    rotate: 0,
    y: 0,
  },

  hover: {
    scale: 1.08,
    rotate: -8,
    y: -2,
    transition: {
      type: "spring",
      stiffness: 320,
      damping: 14,
    },
  },

  tap: {
    scale: 0.96,
  },
};

/*
|--------------------------------------------------------------------------
| Cooking Pot
|--------------------------------------------------------------------------
*/

export const potVariants: Variants = {
  rest: {
    scale: 1,
    rotate: 0,
    y: 0,
  },

  hover: {
    scale: 1.08,
    rotate: -6,
    y: -2,
    transition: {
      type: "spring",
      stiffness: 320,
      damping: 14,
    },
  },

  tap: {
    scale: 0.96,
  },
};

/*
|--------------------------------------------------------------------------
| Door
|--------------------------------------------------------------------------
|
| Again, avoid rotateY.
|
*/

export const doorVariants: Variants = {
  rest: {
    scale: 1,
    rotate: 0,
    x: 0,
  },

  hover: {
    scale: 1.08,
    rotate: 12,
    x: 2,
    transition: {
      type: "spring",
      stiffness: 340,
      damping: 15,
    },
  },

  tap: {
    scale: 0.96,
  },
};