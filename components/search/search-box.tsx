"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react";

export function SearchBox({ initial }: { initial: string }) {
  const router = useRouter();
  const [q, setQ] = useState(initial);

  // Update the URL as you type, debounced, so results stay shareable.
  useEffect(() => {
    if (q === initial) return;
    const t = setTimeout(() => router.replace(q.trim() ? `/search?q=${encodeURIComponent(q.trim())}` : "/search"), 300);
    return () => clearTimeout(t);
  }, [q, initial, router]);

  return (
    <form role="search" onSubmit={(e) => { e.preventDefault(); router.replace(`/search?q=${encodeURIComponent(q.trim())}`); }} className="relative lg:mr-14">
      <MagnifyingGlass size={22} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-ink-3" aria-hidden />
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder="Dishes, ingredients, cooks"
        aria-label="Search"
        autoFocus
        maxLength={80}
        className="h-14 w-full rounded-xl border border-line bg-paper pr-5 pl-12 text-lg outline-none placeholder:text-ink-3 focus:border-ink focus:ring-1 focus:ring-ink [&::-webkit-search-cancel-button]:appearance-none"
      />
    </form>
  );
}
