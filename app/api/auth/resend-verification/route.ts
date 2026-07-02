import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";

import {
  generateVerificationToken,
} from "@/lib/auth/auth-utils";

import {
  sendVerificationEmail,
} from "@/lib/emails/sendVerificationEmail";

export async function POST(
  req: Request
) {
  try {
    const body =
      await req.json();

    const email =
      body.email
        ?.trim()
        .toLowerCase();

    if (!email) {
      return NextResponse.json(
        {
          error: "Email is required",
        },
        {
          status: 400,
        }
      );
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    /*
    Don't reveal whether
    an account exists.
    */

    if (!user) {
      return NextResponse.json({
        success: true,
      });
    }

    /*
    Already verified.
    */

    if (user.emailVerified) {
      return NextResponse.json(
        {
          error:
            "Email is already verified",
        },
        {
          status: 400,
        }
      );
    }

    const verifyToken =
      generateVerificationToken();

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        verifyToken,
      },
    });

    await sendVerificationEmail(
      user.email,
      user.username,
      verifyToken
    );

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