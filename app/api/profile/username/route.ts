import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export async function PATCH(req: Request) {
  try {
    const session = await getSession();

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

    const body = await req.json();

    const username =
      typeof body.username === "string"
        ? body.username.trim().toLowerCase()
        : "";

    if (!username) {
      return NextResponse.json(
        {
          error: "Username is required",
        },
        {
          status: 400,
        }
      );
    }

    if (username.length < 3) {
      return NextResponse.json(
        {
          error:
            "Username must be at least 3 characters",
        },
        {
          status: 400,
        }
      );
    }

    if (username.length > 30) {
      return NextResponse.json(
        {
          error:
            "Username cannot exceed 30 characters",
        },
        {
          status: 400,
        }
      );
    }

    const validUsername =
      /^[a-z0-9_]+$/;

    if (!validUsername.test(username)) {
      return NextResponse.json(
        {
          error:
            "Only lowercase letters, numbers and underscores are allowed",
        },
        {
          status: 400,
        }
      );
    }

    const currentUser =
      await prisma.user.findUnique({
        where: {
          id: Number(session.user.id),
        },
      });

    if (!currentUser) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    const existingUser =
      await prisma.user.findUnique({
        where: {
          username,
        },
      });

    if (
      existingUser &&
      existingUser.id !== currentUser.id
    ) {
      return NextResponse.json(
        {
          error:
            "Username is already taken",
        },
        {
          status: 409,
        }
      );
    }

    const updatedUser =
      await prisma.user.update({
        where: {
          id: currentUser.id,
        },
        data: {
          username,
        },
      });

    return NextResponse.json({
      success: true,
      username: updatedUser.username,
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