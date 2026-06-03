import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import RecipeCard from "@/components/RecipeCard";
import Image from "next/image";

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

        _count: {
        select: {
            recipes: true,
            comments: true,
            likes: true,
        },
        },
    },
    });

  if (!user) {
    notFound();
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <div className="mb-6">
        {user.avatarUrl && (
          <Image
            src={user.avatarUrl}
            alt={user.username}
            width={120}
            height={120}
            className="rounded-full mb-4 object-cover"
          />
        )}

        <h1 className="text-3xl font-bold">
          @{user.username}
        </h1>

        {user.bio && (
          <p className="text-gray-600 mt-2">
            {user.bio}
          </p>
        )}
      </div>

      <div className="text-gray-500 mb-6 space-y-1">
        <p>
            Recipes: {user._count.recipes}
        </p>

        <p>
            Comments: {user._count.comments}
        </p>

        <p>
            Likes Given: {user._count.likes}
        </p>
      </div>

        {user.recipes.length === 0 ? (
        <p>This user has not posted any recipes yet.</p>
        ) : (
        user.recipes.map((recipe) => (
            <RecipeCard
            key={recipe.id}
            title={recipe.title}
            description={recipe.description}
            username={recipe.user.username}
            slug={recipe.slug}
            imageUrl={recipe.imageUrl}
            />
        ))
        )}
    </div>
  );
}