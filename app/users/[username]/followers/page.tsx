import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";

import UserCard from "@/components/user/UserCard";

type Props = {
  params: Promise<{
    username: string;
  }>;
};

export default async function FollowersPage({
  params,
}: Props) {
  const { username } = await params;

  const user = await prisma.user.findUnique({
    where: { username },

    include: {
      followers: {
        include: {
          follower: true,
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
        Followers
      </h1>

      <p className="text-gray-500 mb-8">
        People following @{user.username}
      </p>

      <div className="space-y-4">
        {user.followers.map((follow) => (
          <UserCard
            key={follow.id}
            username={
              follow.follower.username
            }
            bio={follow.follower.bio}
            avatarUrl={
              follow.follower.avatarUrl
            }
          />
        ))}
      </div>
    </div>
  );
}