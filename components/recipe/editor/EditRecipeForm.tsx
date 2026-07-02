"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Recipe = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  imageUrl: string | null;
};

export default function EditRecipeForm({
  recipe,
}: {
  recipe: Recipe;
}) {
  const router = useRouter();

  const [title, setTitle] =
    useState(recipe.title);

  const [description, setDescription] =
    useState(recipe.description || "");

  const [image, setImage] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setLoading(true);

    try {
      let imageUrl =
        recipe.imageUrl;

      if (image) {
        const formData = new FormData();

        formData.append("file", image);

        const uploadResponse =
          await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

        const uploadData =
          await uploadResponse.json();

        imageUrl =
          uploadData.imageUrl;
      }

      const response =
        await fetch(
          `/api/recipes/${recipe.id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              title,
              description,
              imageUrl,
            }),
          }
        );

      if (!response.ok) {
        throw new Error(
          "Failed to update recipe"
        );
      }

      router.push(
        `/recipes/${recipe.slug}`
      );

      router.refresh();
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
        value={title}
        onChange={(e) =>
          setTitle(e.target.value)
        }
        className="border rounded p-3 w-full"
      />

      <textarea
        value={description}
        onChange={(e) =>
          setDescription(
            e.target.value
          )
        }
        className="border rounded p-3 w-full"
        rows={5}
      />

      <input
        type="file"
        accept="image/*"
        onChange={(e) =>
          setImage(
            e.target.files?.[0] ||
              null
          )
        }
      />

      <button
        type="submit"
        disabled={loading}
        className="border px-4 py-2 rounded"
      >
        {loading
          ? "Saving..."
          : "Save Changes"}
      </button>
    </form>
  );
}