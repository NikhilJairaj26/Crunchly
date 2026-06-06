import RecipeForm from "@/app/recipes/RecipeForm";
import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

export default async function NewRecipePage() {
  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Create Recipe
      </h1>

      <RecipeForm />
    </div>
  );
}