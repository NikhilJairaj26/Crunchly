"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type Recipe = {
  id: number;
  slug: string;
  title: string;
  description: string | null;
  imageUrl: string |null;
};

type Props =
  | {
      mode: "create";
    }
  | {
      mode: "edit";
      recipe: Recipe;
    };

export default function RecipeEditor(
  props: Props
) {
  const router = useRouter();

  const recipe =
    props.mode === "edit"
      ? props.recipe
      : null;

  const [title, setTitle] = useState(
    recipe?.title ?? ""
  );

  const [description, setDescription] =
    useState(
      recipe?.description ?? ""
    );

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
        recipe?.imageUrl ?? null;

      if (image) {
        const formData =
          new FormData();

        formData.append(
          "file",
          image
        );

        const uploadResponse =
          await fetch(
            "/api/upload",
            {
              method: "POST",
              body: formData,
            }
          );

        const uploadData =
          await uploadResponse.json();

        if (!uploadResponse.ok) {
          alert(
            uploadData.error ??
              "Image upload failed"
          );
          return;
        }

        imageUrl =
          uploadData.imageUrl;
      }

      if (props.mode === "create") {
        const response =
          await fetch(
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
                imageUrl,
              }),
            }
          );

        const data =
          await response.json();

        if (!response.ok) {
          alert(
            data.error ??
              "Failed to create recipe"
          );
          return;
        }

        router.push(
          `/recipes/${data.slug}`
        );
      } else {
        const response =
          await fetch(
            `/api/recipes/${recipe!.id}`,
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
          `/recipes/${recipe!.slug}`
        );

        router.refresh();
      }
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
            e.target.files?.[0] ??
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
          ? props.mode === "create"
            ? "Creating..."
            : "Saving..."
          : props.mode === "create"
          ? "Create Recipe"
          : "Save Changes"}
      </button>
    </form>
  );
}