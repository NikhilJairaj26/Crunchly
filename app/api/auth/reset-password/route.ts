import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/prisma";

export async function POST(
  req: Request
) {
  try {
    const {
      token,
      password,
    } = await req.json();

    if (!token || !password) {
      return NextResponse.json(
        {
          error:
            "Missing required fields",
        },
        {
          status: 400,
        }
      );
    }
    if (password.length < 8) {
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
    if (password.length < 8) {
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
          resetToken: token,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          error:
            "Invalid reset token",
        },
        {
          status: 400,
        }
      );
    }

    if (
      !user.resetTokenExpiry ||
      user.resetTokenExpiry <
        new Date()
    ) {
      return NextResponse.json(
        {
          error:
            "Reset token expired",
        },
        {
          status: 400,
        }
      );
    }

    const hashedPassword =
      await bcrypt.hash(
        password,
        10
      );

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        password:
          hashedPassword,

        resetToken: null,
        resetTokenExpiry:
          null,
      },
    });

    return NextResponse.json({
      success: true,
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