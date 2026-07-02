import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";

import UserCard from "@/components/user/UserCard";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

export default async function FollowingPage({
  params,
}: Props) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },

    include: {
      following: {
        include: {
          following: true,
        },
      },
    },
  });

  if (!user) {
    notFound();
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-4xl font-bold mb-2">
        Following
      </h1>

      <p className="text-gray-500 mb-8">
        People followed by @{user.username}
      </p>

      <div className="space-y-4">
        {user.following.map((follow) => (
          <UserCard
            key={follow.id}
            username={
              follow.following.username
            }
            bio={follow.following.bio}
            avatarUrl={
              follow.following.avatarUrl
            }
          />
        ))}
      </div>
    </div>
  );
}