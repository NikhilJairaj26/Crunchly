import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

import { generateVerificationToken } from "@/lib/auth/auth-utils";
import { sendEmailChangeVerification } from "@/lib/emails/sendEmailChangeVerification";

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

    const email =
      typeof body.email === "string"
        ? body.email.trim().toLowerCase()
        : "";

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

    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          error: "Invalid email address",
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

    if (
      currentUser.email
        .trim()
        .toLowerCase() === email
    ) {
      return NextResponse.json(
        {
          error:
            "This is already your current email address",
        },
        {
          status: 400,
        }
      );
    }

    const existingUser =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (
      existingUser &&
      existingUser.id !== currentUser.id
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

    const verifyToken =
      generateVerificationToken();

    const verifyTokenExpiry =
      new Date(
        Date.now() +
          1000 * 60 * 60 * 24
      ); // 24 hours

    await prisma.user.update({
      where: {
        id: currentUser.id,
      },
      data: {
        pendingEmail: email,

        verifyToken,
        verifyTokenExpiry,
      },
    });

    await sendEmailChangeVerification(
      email,
      currentUser.username,
      verifyToken
    );

    return NextResponse.json({
      success: true,
      message:
        "Verification email sent. Please verify your new email address.",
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