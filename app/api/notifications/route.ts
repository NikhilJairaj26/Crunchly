import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export async function GET() {
  const session = await getSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  const notifications =
    await prisma.notification.findMany({
      where: {
        userId: Number(session.user.id),
      },
      include: {
        actor: {
          select: {
            username: true,
            avatarUrl: true,
          },
        },
        recipe: {
          select: {
            title: true,
            slug: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

  return NextResponse.json(
    notifications
  );
}