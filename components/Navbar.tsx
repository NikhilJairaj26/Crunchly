import Link from "next/link";

import { getSession } from "@/lib/session";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const session = await getSession();

  return (
    <nav className="border-b">
      <div className="max-w-4xl mx-auto p-4 flex items-center gap-4">
        <Link href="/dashboard">
          Feed
        </Link>

        <Link href="/recipes/new">
          Create Recipe
        </Link>

        {session ? (
          <>
            <Link
              href={`/users/${session.user.name}`}
            >
              My Profile
            </Link>

            <LogoutButton />
          </>
        ) : (
          <Link href="/api/auth/signin">
            Login
          </Link>
        )}
      </div>
    </nav>
  );
}