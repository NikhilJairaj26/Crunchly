import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { notFound, redirect } from "next/navigation";

import RecipeEditor from "@/components/recipe/editor/RecipeEditor";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function EditRecipePage({
  params,
}: Props) {
  const { slug } = await params;

  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  const recipe =
    await prisma.recipePost.findUnique({
      where: {
        slug,
      },
    });

  if (!recipe) {
    notFound();
  }

  if (
    recipe.userId !==
    Number(session.user.id)
  ) {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Edit Recipe
      </h1>

      <RecipeEditor
        mode="edit"
        recipe={recipe}
      />
    </div>
  );
}