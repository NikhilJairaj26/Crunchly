import RecipeCard from "@/components/RecipeCard";

async function getRecipes() {
  const res = await fetch(
    "http://localhost:3000/api/recipes",
    {
      cache: "no-store",
    }
  );

  if (!res.ok) {
    throw new Error("Failed to fetch recipes");
  }

  return res.json();
}

export default async function DashboardPage() {
  const recipes = await getRecipes();

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Recipe Feed
      </h1>

      {recipes.map((recipe: any) => (
        <RecipeCard
          key={recipe.id}
          title={recipe.title}
          description={recipe.description}
          username={recipe.user.username}
          slug={recipe.slug}
        />
      ))}
    </div>
  );
}