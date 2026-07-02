import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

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

    const currentPassword =
      body.currentPassword?.trim();

    const newPassword =
      body.newPassword?.trim();

    if (
      !currentPassword ||
      !newPassword
    ) {
      return NextResponse.json(
        {
          error:
            "Current password and new password are required",
        },
        {
          status: 400,
        }
      );
    }

    if (newPassword.length < 8) {
      return NextResponse.json(
        {
          error:
            "Password must be at least 8 characters",
        },
        {
          status: 400,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          id: Number(
            session.user.id
          ),
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    if (!user.password) {
      return NextResponse.json(
        {
          error:
            "Google accounts cannot change password here",
        },
        {
          status: 400,
        }
      );
    }

    const passwordValid =
      await bcrypt.compare(
        currentPassword,
        user.password
      );

    if (!passwordValid) {
      return NextResponse.json(
        {
          error:
            "Current password is incorrect",
        },
        {
          status: 400,
        }
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        newPassword,
        10
      );

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        password:
          hashedPassword,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Password updated successfully",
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