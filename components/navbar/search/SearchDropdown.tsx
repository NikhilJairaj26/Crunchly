"use client";

import { AnimatePresence, motion } from "framer-motion";

import SearchSection from "./SearchSection";
import SearchRow from "./SearchRow";

import type { SearchResponse } from "./searchTypes";

type Props = {
  open: boolean;
  loading: boolean;
  query: string;
  results: SearchResponse;
  onSelect?: () => void;
};

export default function SearchDropdown({
  open,
  loading,
  query,
  results,
  onSelect,
}: Props) {
  const hasResults =
    results.recipes.length > 0 ||
    results.users.length > 0;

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
            duration: 0.35,
          }}
          className="
            absolute
            left-0
            right-0
            top-[calc(100%+12px)]
            z-50
            origin-top
          "
        >
          {/* Paper Feed */}

          <div
            className="
              mx-auto
              h-4
              w-[2px]
              bg-stone-300
            "
          />

          {/* Receipt */}

          <div
            className="
              max-h-[70vh]
              overflow-y-auto
              overflow-hidden
              rounded-b-lg
              border
              border-stone-300
              bg-stone-50
              shadow-2xl
              font-mono
            "
          >
            {/* Header */}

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
                LOOKUP TICKET
              </h3>

              <p className="text-xs text-gray-500">
                {query || "Start typing..."}
              </p>
            </div>

            {/* Body */}

            {loading ? (
              <div className="p-8 text-center text-sm text-gray-500">
                Looking through the pantry...
              </div>
            ) : !hasResults ? (
              <div className="p-8 text-center text-sm text-gray-500">
                No matching recipes or chefs.
              </div>
            ) : (
              <div>
                {results.recipes.length > 0 && (
                  <SearchSection title="Recipes">
                    {results.recipes.map((recipe) => (
                      <SearchRow
                        key={`recipe-${recipe.id}`}
                        href={`/recipes/${recipe.slug}`}
                        type="recipe"
                        title={recipe.title}
                        subtitle={`by @${recipe.user.username}`}
                        imageUrl={recipe.imageUrl}
                        onClick={onSelect}
                      />
                    ))}
                  </SearchSection>
                )}

                {results.users.length > 0 && (
                  <SearchSection title="Chefs">
                    {results.users.map((user) => (
                      <SearchRow
                        key={`user-${user.id}`}
                        href={`/users/${user.username}`}
                        type="user"
                        title={`@${user.username}`}
                        avatarUrl={user.avatarUrl}
                        onClick={onSelect}
                      />
                    ))}
                  </SearchSection>
                )}
              </div>
            )}

            {/* Footer */}

            <div
              className="
                border-t
                border-dashed
                px-4
                py-3
                text-center
                text-xs
                uppercase
                tracking-[0.2em]
                text-gray-500
              "
            >
              Press Enter to view all
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}