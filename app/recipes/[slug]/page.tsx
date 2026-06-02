import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function RecipePage({
  params,
}: Props) {
  const { slug } = await params;

  const recipe = await prisma.recipePost.findUnique({
    where: {
      slug,
    },
    include: {
      user: {
        select: {
          id: true,
          username: true,
        },
      },
    },
  });

  if (!recipe) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-4">
        {recipe.title}
      </h1>

      <p className="mb-6">
        {recipe.description}
      </p>

      <p className="text-gray-500">
        By {recipe.user.username}
      </p>
    </div>
  );
}