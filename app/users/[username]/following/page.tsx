import { prisma } from "@/lib/db/prisma";
import { notFound } from "next/navigation";

import UserList from "@/components/user/UserList";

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

  const following = user.following.map((follow) => ({
    id: follow.id,
    username: follow.following.username,
    bio: follow.following.bio,
    avatarUrl: follow.following.avatarUrl,
  }));

  return (
    <UserList
      title="Following"
      description={`People followed by @${user.username}`}
      users={following}
      emptyMessage="Not following anyone yet."
    />
  );
}
