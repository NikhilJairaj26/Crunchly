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

    const body = await req.json();

    const { content } = body;

    if (!content?.trim()) {
      return NextResponse.json(
        { error: "Comment content is required" },
        { status: 400 }
      );
    }

    const recipeId = Number(id);

    const comment = await prisma.comment.create({
      data: {
        content,
        recipeId,
        userId: Number(session.user.id),
      },
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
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
      recipe.userId !== Number(session.user.id)
    ) {
      await prisma.notification.create({
        data: {
          userId: recipe.userId,
          actorId: Number(session.user.id),
          recipeId,
          type: "COMMENT",
        },
      });
    }

    return NextResponse.json(comment, {
      status: 201,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET(
  req: Request,
  { params }: RouteContext
) {
  try {
    const { id } = await params;

    const comments = await prisma.comment.findMany({
      where: {
        recipeId: Number(id),
      },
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
    });

    return NextResponse.json(comments);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}