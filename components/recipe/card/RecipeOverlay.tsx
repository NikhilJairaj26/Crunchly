import { motion } from "framer-motion";

import { overlayVariants } from "../motion/recipeAnimations";

export default function RecipeOverlay() {
  return (
    <motion.div
      variants={overlayVariants}
      className="
        absolute
        inset-0

        bg-gradient-to-t

        from-black/40

        via-transparent

        to-transparent
      "
    />
  );
}