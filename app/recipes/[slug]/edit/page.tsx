import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";
import { notFound, redirect } from "next/navigation";

import EditRecipeForm from "@/components/EditRecipeForm";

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

      <EditRecipeForm recipe={recipe} />
    </div>
  );
}