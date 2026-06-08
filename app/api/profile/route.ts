import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function PATCH(
  req: Request
) {
  try {
    const session =
      await getSession();

    if (!session) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        }
      );
    }

    const body =
      await req.json();

    const bio =
      typeof body.bio === "string"
        ? body.bio.trim()
        : "";

    const avatarUrl =
      typeof body.avatarUrl ===
      "string"
        ? body.avatarUrl
        : null;

    if (bio.length > 500) {
      return NextResponse.json(
        {
          error:
            "Bio cannot exceed 500 characters",
        },
        {
          status: 400,
        }
      );
    }

    const updatedUser =
      await prisma.user.update({
        where: {
          id: Number(
            session.user.id
          ),
        },

        data: {
          bio,
          avatarUrl,
        },

        select: {
          id: true,
          username: true,
          bio: true,
          avatarUrl: true,
        },
      });

    return NextResponse.json({
      success: true,
      user: updatedUser,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Something went wrong",
      },
      {
        status: 500,
      }
    );
  }
}