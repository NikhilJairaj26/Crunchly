import { prisma } from "@/lib/db/prisma";

interface CreateNotificationProps {
  userId: number;
  actorId: number;
  type: "LIKE" | "COMMENT" | "FOLLOW";
  recipeId?: number;
}

export async function createNotification({
  userId,
  actorId,
  type,
  recipeId,
}: CreateNotificationProps) {
  if (userId === actorId) {
    return;
  }

  await prisma.notification.create({
    data: {
      userId,
      actorId,
      type,
      recipeId,
    },
  });
}
