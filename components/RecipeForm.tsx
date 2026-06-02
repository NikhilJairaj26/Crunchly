"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function RecipeForm() {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [description, setDescription] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setLoading(true);

    try {
      const response = await fetch(
        "/api/recipes",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            title,
            description,
          }),
        }
      );

      const recipe =
        await response.json();

    if (!response.ok) {
        alert(recipe.error || "Failed to create recipe");
        return;
    }
      router.push(
        `/recipes/${recipe.slug}`
      );
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <input
        type="text"
        placeholder="Recipe title"
        value={title}
        onChange={(e) =>
          setTitle(e.target.value)
        }
        className="border rounded p-3 w-full"
      />

      <textarea
        placeholder="Description"
        value={description}
        onChange={(e) =>
          setDescription(e.target.value)
        }
        className="border rounded p-3 w-full"
        rows={5}
      />

      <button
        type="submit"
        disabled={loading}
        className="border px-4 py-2 rounded"
      >
        {loading
          ? "Creating..."
          : "Create Recipe"}
      </button>
    </form>
  );
}