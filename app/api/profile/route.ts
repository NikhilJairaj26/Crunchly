import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

export async function PATCH(req: Request) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const {
      bio,
      avatarUrl,
    } = body;

    if (
      bio &&
      typeof bio === "string" &&
      bio.length > 500
    ) {
      return NextResponse.json(
        {
          error:
            "Bio cannot exceed 500 characters",
        },
        {
          status: 400,
        }
      );
    }
    
    const user = await prisma.user.update({
      where: {
        id: Number(session.user.id),
      },
      data: {
        bio,
        avatarUrl,
      },
    });

    return NextResponse.json(user);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}