"use client";

export default function DashboardPage() {
  async function createRecipe() {
    const response = await fetch("/api/recipes", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: "Butter Chicken",
        description: "Testing recipe creation",
      }),
    });

    const data = await response.json();

    console.log(data);
    alert(JSON.stringify(data, null, 2));
  }

  return (
    <div style={{ padding: "2rem" }}>
      <h1>Dashboard</h1>

      <button onClick={createRecipe}>
        Create Recipe
      </button>
    </div>
  );
}