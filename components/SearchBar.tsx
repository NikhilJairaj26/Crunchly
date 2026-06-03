"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export default function SearchBar() {
  const router = useRouter();

  const [query, setQuery] = useState("");

  function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (!query.trim()) return;

    router.push(
      `/search?q=${encodeURIComponent(query)}`
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex"
    >
      <input
        type="text"
        placeholder="Search recipes..."
        value={query}
        onChange={(e) =>
          setQuery(e.target.value)
        }
        className="
          w-full
          rounded-full
          border
          border-gray-200
          bg-slate-50
          px-4
          py-2
          focus:outline-none
          focus:ring-2
          focus:ring-amber-500
        "
      />
    </form>
  );
}