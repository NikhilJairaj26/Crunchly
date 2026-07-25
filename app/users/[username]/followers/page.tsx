import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";

import UserList from "@/components/user/UserList";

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

  const followers = user.followers.map((follow) => ({
    id: follow.id,
    username: follow.follower.username,
    bio: follow.follower.bio,
    avatarUrl: follow.follower.avatarUrl,
  }));

  return (
    <UserList
      title="Followers"
      description={`People following @${user.username}`}
      users={followers}
      emptyMessage="No followers yet."
    />
  );
}
