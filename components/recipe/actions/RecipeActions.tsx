"use client";

import Link from "next/link";
import { MessageCircle } from "lucide-react";

import ActionButton from "./ActionButton";
import LikeButton from "./like/LikeButton";
import SaveButton from "./SaveButton";

type Props = {
  recipeId: number;

  slug: string;

  likesCount: number;
  commentsCount: number;
  savesCount: number;

  likedByCurrentUser: boolean;
  savedByCurrentUser: boolean;
};

export default function RecipeActions({
  recipeId,
  slug,
  likesCount,
  commentsCount,
  savesCount,
  likedByCurrentUser,
  savedByCurrentUser,
}: Props) {
  return (
    <section
      className="
        flex
        items-center
        justify-between

        border-y
        border-amber-100

        py-4
      "
    >
      <LikeButton
        recipeId={recipeId}
        likesCount={likesCount}
        likedByCurrentUser={likedByCurrentUser}
      />

      <Link href={`/recipes/${slug}`}>
        <ActionButton
          icon={MessageCircle}
          count={commentsCount}
        />
      </Link>

      <SaveButton
        recipeId={recipeId}
        savesCount={savesCount}
        savedByCurrentUser={savedByCurrentUser}
      />
    </section>
  );
}