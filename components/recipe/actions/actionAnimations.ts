import { Variants } from "framer-motion";

export const buttonVariants: Variants = {
    rest: {
        scale: 1,
        y: 0,
    },

    hover: {
        scale: 1.03,
        y: -2,
    },

    tap: {
        scale: 0.96,
    },
};