import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { generateVerificationToken } from "@/lib/auth/auth-utils";
import { sendVerificationEmail } from "@/lib/emails/sendVerificationEmail";

import { prisma } from "@/lib/db/prisma";
import { z } from "zod";

const registerSchema = z.object({
  email: z
    .email()
    .max(255),

  username: z
    .string()
    .min(3)
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/),

  password: z
    .string()
    .min(8)
    .max(100),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    body.email =
      body.email?.trim().toLowerCase();

    body.username =
      body.username?.trim();
    const validation =
      registerSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          error: "Invalid input",
        },
        {
          status: 400,
        }
      );
    }

    const {
      email,
      username,
      password,
    } = validation.data;

    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [
          { email },
          { username },
        ],
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "User already exists" },
        { status: 409 }
      );
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const verifyToken = generateVerificationToken();

    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,

        emailVerified: false,
        verifyToken,
      },
    });

    await sendVerificationEmail(
      email,
      username,
      verifyToken
    );

    return NextResponse.json(
      {
        message:
          "Account created. Please verify your email.",
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}