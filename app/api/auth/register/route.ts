import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { generateVerificationToken } from "@/lib/auth-utils";
import { sendVerificationEmail } from "@/lib/sendVerificationEmail";

import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const { email, username, password } = body;

    if (!email || !username || !password) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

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