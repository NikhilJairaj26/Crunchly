import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function POST(
  req: Request,
  { params }: RouteContext
) {
  try {
    const session = await getSession();

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const recipeId = Number(id);
    const userId = Number(session.user.id);

    const existingSave =
      await prisma.savedRecipe.findFirst({
        where: {
          userId,
          recipeId,
        },
      });

    if (existingSave) {
      await prisma.savedRecipe.delete({
        where: {
          id: existingSave.id,
        },
      });

      return NextResponse.json({
        saved: false,
      });
    }

    await prisma.savedRecipe.create({
      data: {
        userId,
        recipeId,
      },
    });

    return NextResponse.json({
      saved: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}