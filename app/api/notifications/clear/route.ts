import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export async function DELETE() {
  const session = await getSession();

  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Unauthorized" },
      { status: 401 }
    );
  }

  await prisma.notification.deleteMany({
    where: {
      userId: Number(session.user.id),
    },
  });

  return NextResponse.json({
    success: true,
  });
}