import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

import { generateVerificationToken } from "@/lib/auth-utils";
import { sendEmailChangeVerification } from "@/lib/sendEmailChangeVerification";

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
        ? body.email
            .trim()
            .toLowerCase()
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

    const existingUser =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (
      existingUser &&
      existingUser.id !==
        Number(session.user.id)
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

    const currentUser =
      await prisma.user.findUnique({
        where: {
          id: Number(
            session.user.id
          ),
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

    const verifyToken =
      generateVerificationToken();

    await prisma.user.update({
      where: {
        id: currentUser.id,
      },
      data: {
        pendingEmail: email,
        verifyToken,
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