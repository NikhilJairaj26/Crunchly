import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export async function DELETE(
  req: Request
) {
  try {
    const session =
      await getSession();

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

    const body =
      await req.json();

    const password =
      body.password?.trim();

    const user =
      await prisma.user.findUnique({
        where: {
          id: Number(
            session.user.id
          ),
        },
      });

    if (!user) {
      return NextResponse.json(
        {
          error: "User not found",
        },
        {
          status: 404,
        }
      );
    }

    /*
    ==========================
    PASSWORD CHECK
    ==========================
    */

    if (user.password) {
      if (!password) {
        return NextResponse.json(
          {
            error:
              "Password is required",
          },
          {
            status: 400,
          }
        );
      }

      const validPassword =
        await bcrypt.compare(
          password,
          user.password
        );

      if (!validPassword) {
        return NextResponse.json(
          {
            error:
              "Incorrect password",
          },
          {
            status: 400,
          }
        );
      }
    }

    /*
    ==========================
    DELETE USER DATA
    ==========================
    */

    await prisma.comment.deleteMany({
      where: {
        userId: user.id,
      },
    });

    await prisma.recipeLike.deleteMany({
      where: {
        userId: user.id,
      },
    });

    await prisma.savedRecipe.deleteMany({
      where: {
        userId: user.id,
      },
    });

    await prisma.follow.deleteMany({
      where: {
        OR: [
          {
            followerId:
              user.id,
          },
          {
            followingId:
              user.id,
          },
        ],
      },
    });

    await prisma.recipePost.deleteMany({
      where: {
        userId: user.id,
      },
    });

    await prisma.account.deleteMany({
      where: {
        userId: user.id,
      },
    });

    await prisma.session.deleteMany({
      where: {
        userId: user.id,
      },
    });

    await prisma.user.delete({
      where: {
        id: user.id,
      },
    });

    return NextResponse.json({
      success: true,
      message:
        "Account deleted successfully",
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