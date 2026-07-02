import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

type RouteContext = {
  params: Promise<{
    id: string;
  }>;
};

export async function PATCH(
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

    const recipe =
      await prisma.recipePost.findUnique({
        where: {
          id: Number(id),
        },
      });

    if (!recipe) {
      return NextResponse.json(
        { error: "Recipe not found" },
        { status: 404 }
      );
    }

    if (
      recipe.userId !==
      Number(session.user.id)
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const {
      title,
      description,
      imageUrl,
    } = body;

    const updatedRecipe =
      await prisma.recipePost.update({
        where: {
          id: recipe.id,
        },
        data: {
          title,
          description,
          imageUrl,
        },
      });

    return NextResponse.json(
      updatedRecipe
    );
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function DELETE(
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

    const recipe =
      await prisma.recipePost.findUnique({
        where: {
          id: Number(id),
        },
      });

    if (!recipe) {
      return NextResponse.json(
        { error: "Recipe not found" },
        { status: 404 }
      );
    }

    if (
      recipe.userId !==
      Number(session.user.id)
    ) {
      return NextResponse.json(
        { error: "Forbidden" },
        { status: 403 }
      );
    }

    await prisma.$transaction([
    prisma.recipeLike.deleteMany({
        where: {
        recipeId: recipe.id,
        },
    }),

    prisma.comment.deleteMany({
        where: {
        recipeId: recipe.id,
        },
    }),

    prisma.savedRecipe.deleteMany({
        where: {
        recipeId: recipe.id,
        },
    }),

    prisma.recipePost.delete({
        where: {
        id: recipe.id,
        },
    }),
    ]);

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}