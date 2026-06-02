import Link from "next/link";

import { getSession } from "@/lib/session";

export default async function Navbar() {
  const session = await getSession();

  return (
    <nav className="border-b">
      <div className="max-w-4xl mx-auto p-4 flex gap-4">
        <Link href="/dashboard">
          Feed
        </Link>

        <Link href="/recipes/new">
          Create Recipe
        </Link>

        {session && (
          <Link
            href={`/users/${session.user.name}`}
          >
            My Profile
          </Link>
        )}
      </div>
    </nav>
  );
}