import Link from "next/link";

import { getSession } from "@/lib/session";
import { prisma } from "@/lib/prisma";

import LogoutButton from "./LogoutButton";
import SearchBar from "./SearchBar";

import NotificationBell from "./NotificationBell";

import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";

import { Separator } from "@/components/ui/separator";

import {
  Menu,
  User,
  Bookmark,
  Settings,
  LogOut,
} from "lucide-react";



export default async function Navbar() {
  const session = await getSession();

  let profileUsername: string | null =
    null;

  if (session?.user?.id) {
    const user =
      await prisma.user.findUnique({
        where: {
          id: Number(
            session.user.id
          ),
        },
        select: {
          username: true,
        },
      });

    profileUsername =
      user?.username ?? null;
  }

  return (
    <nav className="sticky top-0 z-50 bg-white border-b">
      <div
        className="
          max-w-7xl
          mx-auto
          px-6
          py-4
          flex
          items-center
          justify-between
          gap-6
        "
      >
        <div className="flex items-center gap-8">
          <Link
            href="/dashboard"
            className="text-3xl font-bold text-amber-700"
          >
            CrunchLy
          </Link>

          <Link
            href="/dashboard"
            className="text-sm hover:text-amber-700"
          >
            Feed
          </Link>
        </div>

        <div className="flex-1 max-w-lg">
          <SearchBar />
        </div>

        {session ? (
          <div className="flex items-center gap-3">

            <Link
              href="/recipes/new"
              className="
                bg-amber-600
                hover:bg-amber-700
                text-white
                px-5
                py-2
                rounded-full
                text-sm
                font-medium
              "
            >
              Create Recipe
            </Link>
            <NotificationBell />
            
            <Sheet>

              <SheetTrigger asChild>
                <button
                  className="
                    w-11
                    h-11
                    rounded-full
                    border
                    flex
                    items-center
                    justify-center
                    hover:bg-slate-50
                  "
                >
                  <Menu size={20} />
                </button>
              </SheetTrigger>

              <SheetContent>
                <SheetTitle>
                  Menu
                </SheetTitle>

                <SheetDescription>
                  Navigation menu
                </SheetDescription>
                <div className="mt-8 space-y-2">

                  {profileUsername && (
                    <Link
                      href={`/users/${profileUsername}`}
                      className="
                        flex
                        items-center
                        gap-3
                        p-3
                        rounded-xl
                        hover:bg-slate-50
                      "
                    >
                      <User size={18} />
                      My Profile
                    </Link>
                  )}

                  <Link
                    href="/saved"
                    className="
                      flex
                      items-center
                      gap-3
                      p-3
                      rounded-xl
                      hover:bg-slate-50
                    "
                  >
                    <Bookmark size={18} />
                    Saved Recipes
                  </Link>

                  <Link
                    href="/profile/edit"
                    className="
                      flex
                      items-center
                      gap-3
                      p-3
                      rounded-xl
                      hover:bg-slate-50
                    "
                  >
                    <Settings size={18} />
                    Edit Profile
                  </Link>

                  <Separator className="my-4" />

                  <div className="flex items-center gap-3 p-3 text-red-600">
                    <LogOut size={18} />
                    <LogoutButton />
                  </div>

                </div>

              </SheetContent>

            </Sheet>

          </div>
        ) : (
          <Link
            href="/login"
            className="
              bg-amber-600
              text-white
              px-5
              py-2
              rounded-full
            "
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}