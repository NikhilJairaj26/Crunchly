"use client";

import { signOut } from "next-auth/react";

export default function LogoutButton() {
  return (
    <button
      onClick={() => signOut()}
      className="text-sm hover:underline"
    >
      Logout
    </button>
  );
}