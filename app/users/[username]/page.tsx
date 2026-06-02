import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import RecipeCard from "@/components/RecipeCard";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

export default async function UserProfilePage({
  params,
}: Props) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: {
      username,
    },
    include: {
      recipes: {
        include: {
          user: {
            select: {
              id: true,
              username: true,
            },
          },
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold">
        @{user.username}
      </h1>

      <p className="text-gray-500 mb-6">
        {user.recipes.length} recipes
      </p>

      {user.recipes.map((recipe) => (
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