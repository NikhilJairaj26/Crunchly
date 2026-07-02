"use client";

import { useRouter } from "next/navigation";

export default function DeleteRecipeButton({
  recipeId,
}: {
  recipeId: number;
}) {
  const router = useRouter();

  async function deleteRecipe() {
    const confirmed = window.confirm(
      "Delete this recipe?"
    );

    if (!confirmed) {
      return;
    }

    const response = await fetch(
      `/api/recipes/${recipeId}`,
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      alert("Failed to delete recipe");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <button
      onClick={deleteRecipe}
      className="border px-3 py-2 rounded"
    >
      Delete Recipe
    </button>
  );
}