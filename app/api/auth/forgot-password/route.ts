import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";

import {
  generateResetToken,
} from "@/lib/auth/auth-utils";

import {
  sendPasswordResetEmail,
} from "@/lib/emails/sendPasswordResetEmail";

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

    if (!user) {
      return NextResponse.json({
        success: true,
      });
    }

    const resetToken =
      generateResetToken();

    const resetTokenExpiry =
      new Date(
        Date.now() +
          1000 * 60 * 60
      );

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        resetToken,
        resetTokenExpiry,
      },
    });

    await sendPasswordResetEmail(
      user.email,
      user.username,
      resetToken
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