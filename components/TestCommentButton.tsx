"use client";

export default function TestCommentButton({
  recipeId,
}: {
  recipeId: number;
}) {
  async function createComment() {
    const response = await fetch(
      `/api/recipes/${recipeId}/comments`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          content: "Looks delicious!",
        }),
      }
    );

    const data = await response.json();

    console.log(data);

    alert(JSON.stringify(data, null, 2));
  }

  return (
    <button
      onClick={createComment}
      className="border px-4 py-2 mt-4"
    >
      Create Test Comment
    </button>
  );
}