import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(
  req: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const recipeId = Number(id);
    const userId = Number(session.user.id);

    const existingLike =
      await prisma.recipeLike.findUnique({
        where: {
          userId_recipeId: {
            userId,
            recipeId,
          },
        },
      });

    if (existingLike) {
      await prisma.recipeLike.delete({
        where: {
          id: existingLike.id,
        },
      });

      return NextResponse.json({
        liked: false,
      });
    }

    await prisma.recipeLike.create({
      data: {
        userId,
        recipeId,
      },
    });

    const recipe =
      await prisma.recipePost.findUnique({
        where: {
          id: recipeId,
        },
        select: {
          userId: true,
        },
      });

    if (
      recipe &&
      recipe.userId !== userId
    ) {
      await prisma.notification.create({
        data: {
          userId: recipe.userId,
          actorId: userId,
          recipeId,
          type: "LIKE",
        },
      });
    }

    return NextResponse.json({
      liked: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}