import Link from "next/link";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

import NavbarBackground from "./background/NavbarBackground";
import Logo from "./logo/Logo";
import SearchBar from "./search/SearchBar";
import NotificationBell from "./notifications/NotificationBell";
import ProfileMenu from "./profile/ProfileMenu";
import CreateRecipeButton from "./create/CreateRecipeButton";

export default async function Navbar() {
  const session = await getSession();

  let profileUsername: string | null = null;

  if (session?.user?.id) {
    const user = await prisma.user.findUnique({
      where: {
        id: Number(session.user.id),
      },
      select: {
        username: true,
      },
    });

    profileUsername = user?.username ?? null;
  }

  return (
    <NavbarBackground>
      <div
        className="
          mx-auto
          flex
          max-w-7xl
          items-center
          justify-between
          gap-6
          px-6
          py-4
        "
      >
        {/* Left */}

        <div className="flex items-center gap-8">
          <Logo />

          <Link
            href="/dashboard"
            className="
              text-sm
              hover:text-amber-700
            "
          >
            Feed
          </Link>
        </div>

        {/* Search */}

        <div className="max-w-lg flex-1">
          <SearchBar />
        </div>

        {/* Right */}

        {session ? (
          <div className="flex items-center gap-3">
            <CreateRecipeButton />

            <NotificationBell />

            {profileUsername && (
              <ProfileMenu username={profileUsername} />
            )}
          </div>
        ) : (
          <Link
            href="/login"
            className="
              rounded-full
              bg-amber-600
              px-5
              py-2
              text-white
              transition-colors
              hover:bg-amber-700
            "
          >
            Login
          </Link>
        )}
      </div>
    </NavbarBackground>
  );
}