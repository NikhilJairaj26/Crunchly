"use client";

import { signOut } from "next-auth/react";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  ChefHat,
  BookMarked,
  CookingPot,
  DoorOpen,
} from "lucide-react";

import KitchenMenuItem from "./KitchenMenuItem";

import {
  chefHatVariants,
  recipeBookVariants,
  potVariants,
  doorVariants,
} from "./menuAnimations";

type Props = {
  open: boolean;
  username: string;
};

export default function KitchenMenu({
  open,
  username,
}: Props) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{
            opacity: 0,
            scaleY: 0,
          }}
          animate={{
            opacity: 1,
            scaleY: 1,
          }}
          exit={{
            opacity: 0,
            scaleY: 0,
          }}
          transition={{
            duration: 0.45,
          }}
          className="
            absolute
            right-0
            top-12
            z-50
            origin-top
            w-[380px]
          "
        >
          {/* paper feed */}

          <div
            className="
              h-4
              w-[2px]
              bg-stone-300
              mx-auto
            "
          />

          {/* receipt */}

          <div
            className="
              bg-stone-50
              border
              border-stone-300
              shadow-2xl
              rounded-b-lg
              overflow-hidden
              font-mono
            "
          >
            {/* header */}

            <div
              className="
                border-b
                border-dashed
                px-6
                py-5
                text-center
              "
            >
              <p className="text-xs text-gray-400">
                CRUNCHLY KITCHEN
              </p>

              <h3 className="text-lg font-bold">
                KITCHEN PASS
              </h3>

              <p className="text-xs text-gray-500">
                chef workspace
              </p>
            </div>

            {/* menu */}

            <motion.div
              initial="hidden"
              animate="show"
              variants={{
                hidden: {},
                show: {
                  transition: {
                    staggerChildren: 0.06,
                  },
                },
              }}
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <KitchenMenuItem
                  href={`/users/${username}`}
                  label="My Kitchen"
                  icon={<ChefHat size={18} />}
                  iconVariants={chefHatVariants}
                />
              </motion.div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <KitchenMenuItem
                  href="/saved"
                  label="Saved Recipes"
                  icon={<BookMarked size={18} />}
                  iconVariants={recipeBookVariants}
                />
              </motion.div>

              <motion.div
                variants={{
                  hidden: { opacity: 0, y: 12 },
                  show: { opacity: 1, y: 0 },
                }}
              >
                <KitchenMenuItem
                  href="/profile/edit"
                  label="Kitchen Settings"
                  icon={<CookingPot size={18} />}
                  iconVariants={potVariants}
                />
              </motion.div>
            </motion.div>

            {/* footer */}

            <div className="border-t border-dashed">
              <KitchenMenuItem
                label="Leave Kitchen"
                icon={<DoorOpen size={18} />}
                iconVariants={doorVariants}
                danger
                onClick={() => signOut()}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}