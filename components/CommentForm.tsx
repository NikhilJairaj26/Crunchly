"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function CommentForm({
  recipeId,
}: {
  recipeId: number;
}) {
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const router = useRouter();

  async function submitComment(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (!content.trim()) {
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        `/api/recipes/${recipeId}/comments`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            content,
          }),
        }
      );

      if (!response.ok) {
        throw new Error("Failed");
      }

      setContent("");

      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={submitComment}
      className="mb-8"
    >
      <textarea
        value={content}
        onChange={(e) =>
          setContent(e.target.value)
        }
        placeholder="Write a comment..."
        className="border rounded w-full p-3"
      />

      <button
        type="submit"
        disabled={loading}
        className="border px-4 py-2 mt-2"
      >
        {loading
          ? "Posting..."
          : "Post Comment"}
      </button>
    </form>
  );
}