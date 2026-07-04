"use client";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

type Props = {
  unread: number;
  open: boolean;
  onClick: () => void;
};

export default function KitchenBell({
  unread,
  open,
  onClick,
}: Props) {
  return (
    <button
      onClick={onClick}
      aria-label="Notifications"
      className="
        relative
        w-14
        h-14
        flex
        items-center
        justify-center
        select-none
      "
    >
      {/* shadow */}

      <motion.div
        animate={{
          scaleX: open ? 0.85 : 1,
          opacity: open ? 0.15 : 0.08,
        }}
        transition={{
          duration: 0.4,
        }}
        className="
          absolute
          bottom-2
          w-8
          h-2
          rounded-full
          bg-black
          blur-sm
        "
      />

      {/* printer */}

      <motion.div
        animate={{
          y: open ? -2 : 0,
          x: open
            ? [0, -1, 1, -1, 0]
            : 0,
        }}
        whileHover={{
          rotate: [0, -3, 3, -1.5, 0],
          y: -2,
          transition: {
            duration: 0.4,
            ease: "easeInOut",
          },
        }}
        transition={{
          duration: 0.45,
        }}
        className="
          relative
          w-10
          h-8

          origin-bottom
        "
      >
        {/* printer body */}

        <div
          className="
            absolute
            inset-0
            rounded-xl
            border
            border-stone-500
            bg-stone-200
            shadow-md
            overflow-hidden
          "
        >
          {/* top */}

          <div
            className="
              absolute
              top-0
              left-0
              right-0
              h-3
              bg-stone-700
            "
          />

          {/* LED */}

          <motion.div
            animate={{
              scale:
                unread > 0
                  ? [1, 1.3, 1]
                  : 1,

              opacity:
                unread > 0
                  ? [1, 0.4, 1]
                  : 1,
            }}
            whileHover={{
              scale: 1.25,
            }}
            transition={{
              duration: 1.4,
              repeat: unread > 0 ? Infinity : undefined,
            }}
            className={`
              absolute
              top-1
              right-1.5
              w-2
              h-2
              rounded-full
              shadow-lg
              ${
                unread > 0
                  ? "bg-green-400 shadow-green-400/80"
                  : "bg-amber-300 shadow-amber-300/60"
              }
            `}
          />

          {/* slot */}

          <div
            className="
              absolute
              bottom-1.5
              left-2
              right-2
              h-1
              rounded-full
              bg-black/20
            "
          />
        </div>

        {/* paper */}

        <motion.div
          animate={{
            height: open ? 16 : 4,
          }}
          transition={{
            duration: 0.45,
            ease: "easeOut",
          }}
          className="
            absolute
            left-2
            right-2
            top-6
            origin-top
            overflow-hidden
            rounded-b-sm
            bg-white
            border-x
            border-b
            border-stone-300
          "
        >
          <div className="pt-1 px-1 space-y-1">
            <div className="h-px bg-stone-300" />
            <div className="h-px bg-stone-300" />
            <div className="h-px bg-stone-300" />
          </div>
        </motion.div>
      </motion.div>

      {/* printer sound */}

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{
              opacity: 0,
              y: 2,
              scale: 0.85,
            }}
            animate={{
              opacity: [0, 1, 1, 0],
              y: [2, -2, -6],
              scale: [0.85, 1, 1],
            }}
            exit={{
              opacity: 0,
            }}
            transition={{
              duration: 0.7,
            }}
            className="
              absolute
              -top-1
              left-1/2
              -translate-x-1/2
              text-[10px]
              font-bold
              tracking-widest
              text-stone-600
              pointer-events-none
            "
          >
            chk!
          </motion.div>
        )}
      </AnimatePresence>

      {/* notification badge */}

      <AnimatePresence>
        {unread > 0 && (
          <motion.div
            initial={{
              scale: 0,
            }}
            animate={{
              scale: 1,
            }}
            exit={{
              scale: 0,
            }}
            transition={{
              type: "spring",
              stiffness: 500,
              damping: 20,
            }}
            className="
              absolute
              -top-1
              -right-1
              min-w-5
              h-5
              px-1
              rounded-full
              bg-red-500
              border-2
              border-white
              text-white
              text-xs
              font-semibold
              flex
              items-center
              justify-center
              shadow-md
            "
          >
            {unread > 99
              ? "99+"
              : unread}
          </motion.div>
        )}
      </AnimatePresence>
    </button>
  );
}