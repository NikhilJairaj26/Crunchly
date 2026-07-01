"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

import SearchInput from "./SearchInput";
import SearchDropdown from "./SearchDropdown";

import type { SearchResponse } from "./searchTypes";

export default function SearchBar() {
  const router = useRouter();
  const containerRef = useRef<HTMLFormElement>(null);

  const [query, setQuery] = useState("");
  const [focused, setFocused] = useState(false);

  const [results, setResults] = useState<SearchResponse>({
    recipes: [],
    users: [],
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults({
        recipes: [],
        users: [],
      });

      return;
    }

    const timeout = setTimeout(async () => {
      setLoading(true);

      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(query)}`
        );

        if (!res.ok) {
          console.error(await res.text());

          setResults({
            recipes: [],
            users: [],
          });

          return;
        }

        const data: SearchResponse = await res.json();

        setResults(data);
      } catch (error) {
        console.error(error);

        setResults({
          recipes: [],
          users: [],
        });
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timeout);
  }, [query]);

  // Close the dropdown when clicking anywhere outside the search bar
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setFocused(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function closeDropdown() {
    setFocused(false);
    setQuery("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    const value = query.trim();

    if (!value) return;

    router.push(`/search?q=${encodeURIComponent(value)}`);
    closeDropdown();
  }

  return (
    <form
      ref={containerRef}
      onSubmit={handleSubmit}
      className="relative"
    >
      <SearchInput
        value={query}
        onChange={setQuery}
        onFocus={() => setFocused(true)}
      />

      <SearchDropdown
        open={focused && query.trim().length >= 2}
        loading={loading}
        query={query}
        results={results}
        onSelect={closeDropdown}
      />
    </form>
  );
}