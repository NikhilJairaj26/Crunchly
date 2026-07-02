"use client";

import { Bookmark } from "lucide-react";
import { useState } from "react";

import ActionButton from "./ActionButton";

type Props = {
  recipeId: number;
  savesCount: number;
  savedByCurrentUser: boolean;
};

export default function SaveButton({
  recipeId,
  savesCount,
  savedByCurrentUser,
}: Props) {
  const [saved, setSaved] =
    useState(savedByCurrentUser);

  const [count, setCount] =
    useState(savesCount);

  const [loading, setLoading] =
    useState(false);

  async function toggleSave() {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch(
        `/api/recipes/${recipeId}/save`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      setSaved(data.saved);

      setCount((current) =>
        data.saved
          ? current + 1
          : current - 1
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <ActionButton
      icon={Bookmark}
      count={count}
      active={saved}
      disabled={loading}
      onClick={toggleSave}
    />
  );
}