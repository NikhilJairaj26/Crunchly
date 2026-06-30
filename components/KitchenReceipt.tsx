"use client";

import Link from "next/link";

import {
  AnimatePresence,
  motion,
} from "framer-motion";

import {
  Donut,
  BookOpen,
  ChefHat,
} from "lucide-react";

type Notification = {
  id: number;
  type: string;
  read: boolean;
  createdAt: string;

  actor: {
    username: string;
    avatarUrl: string | null;
  };

  recipe?: {
    title: string;
    slug: string;
  };
};

type Props = {
  open: boolean;
  notifications: Notification[];
  onClear: () => void;
};

function getMessage(n: Notification) {
  const likes = [
    "took a bite.",
    "asked for seconds.",
    "cleaned the plate.",
    "couldn't resist.",
    "saved room for dessert.",
  ];

  const comments = [
    "seasoned your dish.",
    "left a kitchen note.",
    "added secret spice.",
    "complimented the chef.",
  ];

  const follows = [
    "entered the kitchen.",
    "pulled up a chair.",
    "joined your table.",
    "became a regular.",
  ];

  if (n.type === "LIKE") {
    return likes[n.id % likes.length];
  }

  if (n.type === "COMMENT") {
    return comments[n.id % comments.length];
  }

  return follows[n.id % follows.length];
}

function getHref(n: Notification) {
  if (n.type === "FOLLOW") {
    return `/users/${n.actor.username}`;
  }

  if (n.type === "COMMENT") {
    return `/recipes/${n.recipe?.slug}#comments`;
  }

  return `/recipes/${n.recipe?.slug}`;
}

function timeAgo(date: string) {
  const seconds = Math.floor(
    (Date.now() -
      new Date(date).getTime()) /
      1000
  );

  if (seconds < 60) return "NOW";

  const minutes =
    Math.floor(seconds / 60);

  if (minutes < 60) {
    return `${minutes}M`;
  }

  const hours =
    Math.floor(minutes / 60);

  if (hours < 24) {
    return `${hours}H`;
  }

  const days =
    Math.floor(hours / 24);

  return `${days}D`;
}

export default function KitchenReceipt({
  open,
  notifications,
  onClear,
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
          {/* paper connector */}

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
            {/* top */}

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
                ORDER TICKET
              </h3>

              <p className="text-xs text-gray-500">
                fresh from the kitchen
              </p>
            </div>

            {notifications.length === 0 ? (
              <div className="p-10 text-center text-gray-500">
                No kitchen activity.
              </div>
            ) : (
              notifications.map(
                (n, index) => (
                  <motion.div
                    key={n.id}
                    initial={{
                      opacity: 0,
                      y: 12,
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                    }}
                    transition={{
                      delay:
                        index * 0.06,
                    }}
                  >
                    <Link
                      href={getHref(n)}
                      className="
                        flex
                        gap-3
                        px-5
                        py-4
                        border-b
                        border-dashed
                        hover:bg-amber-50
                        transition
                      "
                    >
                      <div>
                        {n.type ===
                          "LIKE" && (
                          <Donut
                            size={18}
                            className="text-amber-600"
                          />
                        )}

                        {n.type ===
                          "COMMENT" && (
                          <BookOpen
                            size={18}
                            className="text-blue-600"
                          />
                        )}

                        {n.type ===
                          "FOLLOW" && (
                          <ChefHat
                            size={18}
                            className="text-green-600"
                          />
                        )}
                      </div>

                      <div className="flex-1">
                        <Link
                          href={`/users/${n.actor.username}`}
                          className="
                            font-bold
                            hover:text-amber-700
                          "
                        >
                          @{n.actor.username}
                        </Link>

                        <Link
                          href={getHref(n)}
                          className="block"
                        >
                          <p className="text-sm text-gray-700">
                            {getMessage(n)}
                          </p>

                          {n.recipe && (
                            <p className="text-xs text-gray-500 mt-1">
                              {n.recipe.title}
                            </p>
                          )}
                        </Link>
                      </div>

                      <div className="text-xs text-gray-400">
                        {timeAgo(
                          n.createdAt
                        )}
                      </div>
                    </Link>
                  </motion.div>
                )
              )
            )}

            {/* footer */}

            <div className="p-4 text-center">
              <button
                onClick={onClear}
                className="
                  text-xs
                  tracking-[0.2em]
                  uppercase
                  text-gray-500
                  hover:text-red-500
                "
              >
                Tear Receipt
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}