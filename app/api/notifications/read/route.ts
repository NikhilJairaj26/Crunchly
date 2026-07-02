import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export async function PATCH() {
  const session = await getSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  await prisma.notification.updateMany({
    where: {
      userId: Number(session.user.id),
      read: false,
    },
    data: {
      read: true,
    },
  });

  return NextResponse.json({
    success: true,
  });
}