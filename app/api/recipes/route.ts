import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";


async function generateUniqueSlug(title: string) {
  const baseSlug = title
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-");

  let slug = baseSlug;
  let counter = 1;

  while (true) {
    const existingRecipe =
      await prisma.recipePost.findUnique({
        where: {
          slug,
        },
      });

    if (!existingRecipe) {
      return slug;
    }

    slug = `${baseSlug}-${counter}`;
    counter++;
  }
}
export async function POST(req: Request) {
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
      title,
      description,
      imageUrl,
    } = body;

    if (!title.trim()) {
      return NextResponse.json(
        { error: "Title is required" },
        { status: 400 }
      );
    }

    const slug = await generateUniqueSlug(
      title
    );

    const recipe = await prisma.recipePost.create({
    data: {
        title,
        slug,
        description,
        imageUrl,
        userId: Number(session.user.id),
    },
    });

    return NextResponse.json(recipe, {
      status: 201,
    });
  } catch (e) {
    console.error(e);

    return NextResponse.json(
      { error: "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const recipes = await prisma.recipePost.findMany({
      include: {
        user: {
          select: {
            id: true,
            username: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(recipes);
  }  catch (e) {
      console.error("Recipe create error:", e);

      return NextResponse.json(
        {
          error: e instanceof Error ? e.message : "Unknown error",
        },
        { status: 500 }
      );
    }
}