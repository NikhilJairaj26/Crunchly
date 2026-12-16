import type { Metadata } from "next";
import Link from "next/link";

import { Filters } from "@/components/admin/filters";
import { ItemActions, ItemSummary } from "@/components/admin/rows";
import { Empty } from "@/components/ui/empty";
import { findContent } from "@/lib/services/admin";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Content" };

const TYPES = [
  ["recipe", "Recipes"],
  ["question", "Questions"],
  ["answer", "Answers"],
  ["comment", "Notes"],
] as const;

export default async function ContentPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string; hidden?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const type = TYPES.find(([k]) => k === params.type)?.[0] ?? "recipe";
  const hiddenOnly = params.hidden === "1";
  const items = await findContent(type, { q, hiddenOnly, limit: 100 });
  return (
    <>
      <h1 className="display mb-6 text-4xl">Content</h1>
      <Filters base="/admin/content" q={q} name="type" value={type} options={TYPES} placeholder="Words or @username" />
      <Link href={`/admin/content?${new URLSearchParams({ type, ...(q ? { q } : {}), ...(hiddenOnly ? {} : { hidden: "1" }) })}`} className="font-semibold underline underline-offset-4">
        {hiddenOnly ? "Show everything" : "Only what's hidden"}
      </Link>
      {items.length ? (
        <ul className="mt-3 divide-y divide-line">
          {items.map((p) => (
            <li key={p.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
              <ItemSummary item={p} />
              <div className="shrink-0">
                <ItemActions item={p} />
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-6">
          <Empty title="Nothing here">{hiddenOnly ? "Nothing is hidden." : "Try a shorter search."}</Empty>
        </div>
      )}
      {items.length === 100 ? <p className="mt-4 text-sm text-ink-2">The newest 100. Search to find older ones.</p> : null}
    </>
  );
}
