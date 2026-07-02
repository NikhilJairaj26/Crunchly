import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{
    username: string;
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

    const { username } = await params;

    const targetUser =
      await prisma.user.findUnique({
        where: {
          username,
        },
      });

    if (!targetUser) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

    const currentUserId = Number(
      session.user.id
    );

    if (
      currentUserId === targetUser.id
    ) {
      return NextResponse.json(
        {
          error:
            "You cannot follow yourself",
        },
        { status: 400 }
      );
    }

    const existingFollow =
      await prisma.follow.findUnique({
        where: {
          followerId_followingId: {
            followerId:
              currentUserId,
            followingId:
              targetUser.id,
          },
        },
      });

    if (existingFollow) {
      await prisma.follow.delete({
        where: {
          id: existingFollow.id,
        },
      });

      return NextResponse.json({
        following: false,
      });
    }

    await prisma.follow.create({
      data: {
        followerId:
          currentUserId,
        followingId:
          targetUser.id,
      },
    });

    await prisma.notification.create({
      data: {
        userId: targetUser.id,
        actorId: currentUserId,
        type: "FOLLOW",
      },
    });

    return NextResponse.json({
      following: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Something went wrong",
      },
      { status: 500 }
    );
  }
}