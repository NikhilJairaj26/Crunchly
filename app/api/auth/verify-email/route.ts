import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";

export async function POST(req: Request) {
  try {
    const { token } = await req.json();

    if (!token) {
      return NextResponse.json(
        {
          error: "Token missing",
        },
        {
          status: 400,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          verifyToken: token,
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          error: "Invalid token",
        },
        {
          status: 400,
        }
      );
    }

    if (
      user.verifyTokenExpiry &&
      user.verifyTokenExpiry <
        new Date()
    ) {
      return NextResponse.json(
        {
          error:
            "Verification link has expired",
        },
        {
          status: 400,
        }
      );
    }

    /*
    ==================================
    EMAIL CHANGE FLOW
    ==================================
    */

    if (user.pendingEmail) {
      const existingUser =
        await prisma.user.findUnique({
          where: {
            email:
              user.pendingEmail,
          },
        });

      if (
        existingUser &&
        existingUser.id !== user.id
      ) {
        return NextResponse.json(
          {
            error:
              "Email already in use",
          },
          {
            status: 409,
          }
        );
      }

      await prisma.user.update({
        where: {
          id: user.id,
        },
        data: {
          email:
            user.pendingEmail,

          pendingEmail: null,

          emailVerified: true,

          verifyToken: null,
          verifyTokenExpiry: null,
        },
      });

      return NextResponse.json({
        success: true,
        message:
          "Email updated successfully",
      });
    }

    /*
    ==================================
    NEW ACCOUNT VERIFICATION
    ==================================
    */

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        emailVerified: true,

        verifyToken: null,
        verifyTokenExpiry: null,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Email verified successfully",
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          "Verification failed",
      },
      {
        status: 500,
      }
    );
  }
}