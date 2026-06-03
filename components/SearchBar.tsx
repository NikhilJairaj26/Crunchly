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
      className="flex gap-2"
    >
      <input
        type="text"
        placeholder="Search recipes..."
        value={query}
        onChange={(e) =>
          setQuery(e.target.value)
        }
        className="border rounded px-3 py-2"
      />

      <button
        type="submit"
        className="border rounded px-3 py-2"
      >
        Search
      </button>
    </form>
  );
}