import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);

    const query =
      searchParams.get("q")?.trim() ?? "";

    if (query.length < 2) {
      return NextResponse.json({
        recipes: [],
        users: [],
      });
    }

    const [recipes, users] = await Promise.all([
      prisma.recipePost.findMany({
        where: {
          OR: [
            {
              title: {
                contains: query,
              },
            },
            {
              description: {
                contains: query,
              },
            },
          ],
        },

        take: 5,

        select: {
          id: true,
          title: true,
          slug: true,
          imageUrl: true,

          user: {
            select: {
              username: true,
            },
          },
        },
      }),

      prisma.user.findMany({
        where: {
          username: {
            contains: query,
          },
        },

        take: 5,

        select: {
          id: true,
          username: true,
          avatarUrl: true,
        },
      }),
    ]);

    return NextResponse.json({
      recipes,
      users,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unknown error",
      },
      {
        status: 500,
      }
    );
  }
}