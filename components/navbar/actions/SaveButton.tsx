"use client";

import { useState } from "react";

type Props = {
  recipeId: number;
  savedByCurrentUser: boolean;
};

export default function SaveButton({
  recipeId,
  savedByCurrentUser,
}: Props) {
  const [saved, setSaved] = useState(
    savedByCurrentUser
  );

  async function toggleSave() {
    try {
      const response = await fetch(
        `/api/recipes/${recipeId}/save`,
        {
          method: "POST",
        }
      );

      const data = await response.json();

      setSaved(data.saved);
    } catch (error) {
      console.error(error);
    }
  }

  return (
    <button
      onClick={toggleSave}
      className="border rounded px-3 py-2"
    >
      {saved ? "🔖 Saved" : "📌 Save"}
    </button>
  );
}