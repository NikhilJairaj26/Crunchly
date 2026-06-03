import Link from "next/link";

import { getSession } from "@/lib/session";

import LogoutButton from "./LogoutButton";
import SearchBar from "./SearchBar";

export default async function Navbar() {
  const session = await getSession();

  return (
    <nav className="sticky top-0 z-50 bg-white border-b">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between gap-6">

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
          <div className="flex items-center gap-4">

            <Link
              href="/recipes/new"
              className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2 rounded-full text-sm font-medium transition"
            >
              Create Recipe
            </Link>

            <Link
              href={`/users/${session.user.name}`}
              className="text-sm hover:text-amber-700"
            >
              My Profile
            </Link>

            <Link
              href="/saved"
              className="text-sm hover:underline"
            >
              Saved
            </Link>

            <Link
              href="/profile/edit"
              className="text-sm hover:text-amber-700"
            >
              Edit Profile
            </Link>

            <LogoutButton />
          </div>
        ) : (
          <Link
            href="/api/auth/signin"
            className="bg-amber-600 text-white px-5 py-2 rounded-full"
          >
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}