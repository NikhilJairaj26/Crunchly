import { NextResponse } from "next/server";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

export async function PATCH(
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

    const bio =
      typeof body.bio === "string"
        ? body.bio.trim()
        : "";

    const avatarUrl =
      typeof body.avatarUrl ===
      "string"
        ? body.avatarUrl
        : null;

    const displayName =
      typeof body.displayName ===
      "string"
        ? body.displayName.trim()
        : null;

    const location =
      typeof body.location ===
      "string"
        ? body.location.trim()
        : null;

    const website =
      typeof body.website ===
      "string"
        ? body.website.trim()
        : null;

    const instagramUrl =
      typeof body.instagramUrl ===
      "string"
        ? body.instagramUrl.trim()
        : null;

    const youtubeUrl =
      typeof body.youtubeUrl ===
      "string"
        ? body.youtubeUrl.trim()
        : null;

    const tiktokUrl =
      typeof body.tiktokUrl ===
      "string"
        ? body.tiktokUrl.trim()
        : null;

    if (bio.length > 500) {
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

    if (
      displayName &&
      displayName.length > 50
    ) {
      return NextResponse.json(
        {
          error:
            "Display name cannot exceed 50 characters",
        },
        {
          status: 400,
        }
      );
    }

    if (
      location &&
      location.length > 100
    ) {
      return NextResponse.json(
        {
          error:
            "Location cannot exceed 100 characters",
        },
        {
          status: 400,
        }
      );
    }

    if (
      website &&
      website.length > 255
    ) {
      return NextResponse.json(
        {
          error:
            "Website URL is too long",
        },
        {
          status: 400,
        }
      );
    }

    if (
      instagramUrl &&
      instagramUrl.length > 255
    ) {
      return NextResponse.json(
        {
          error:
            "Instagram URL is too long",
        },
        {
          status: 400,
        }
      );
    }

    if (
      youtubeUrl &&
      youtubeUrl.length > 255
    ) {
      return NextResponse.json(
        {
          error:
            "YouTube URL is too long",
        },
        {
          status: 400,
        }
      );
    }

    if (
      tiktokUrl &&
      tiktokUrl.length > 255
    ) {
      return NextResponse.json(
        {
          error:
            "TikTok URL is too long",
        },
        {
          status: 400,
        }
      );
    }

    const updatedUser =
      await prisma.user.update({
        where: {
          id: Number(
            session.user.id
          ),
        },

        data: {
          bio,
          avatarUrl,

          displayName:
            displayName || null,

          location:
            location || null,

          website:
            website || null,

          instagramUrl:
            instagramUrl || null,

          youtubeUrl:
            youtubeUrl || null,

          tiktokUrl:
            tiktokUrl || null,
        },

        select: {
          id: true,
          username: true,
          bio: true,
          avatarUrl: true,

          displayName: true,
          location: true,

          website: true,
          instagramUrl: true,
          youtubeUrl: true,
          tiktokUrl: true,
        },
      });

    return NextResponse.json({
      success: true,
      user: updatedUser,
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