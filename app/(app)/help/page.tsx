import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AskForm } from "@/components/help/ask-form";
import { QuestionCard } from "@/components/help/question-card";
import { Empty } from "@/components/ui/empty";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/cn";
import { env } from "@/lib/env";
import { currentViewer } from "@/lib/session";
import { helpTags, listQuestions, type HelpFilter } from "@/lib/services/help";
import { getRecipeById } from "@/lib/services/recipes";

export const metadata: Metadata = {
  title: "Kitchen help",
  description: "Watery dal, sticky rice, coriander that dies in a day. Pin up a question and somebody will know.",
};

type Props = { searchParams: Promise<{ filter?: string; tag?: string; recipe?: string; ask?: string }> };

export default function HelpPage({ searchParams }: Props) {
  return (
    <div className="mx-auto max-w-5xl">
      <header className="mb-8 max-w-2xl">
        <h1 className="display text-[2.6rem] leading-none">Kitchen help</h1>
        <p className="mt-3 text-lg text-ink-2">
          Watery dal, sticky rice, a lid that won&apos;t come off the cooker. Pin it up and somebody will know.
        </p>
      </header>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Board searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const FILTERS: { key: HelpFilter; label: string }[] = [
  { key: "recent", label: "Latest" },
  { key: "unanswered", label: "Needs an answer" },
  { key: "solved", label: "Solved" },
];

async function Board({ searchParams }: Props) {
  const params = await searchParams;
  const viewer = await currentViewer();
  const filter = (FILTERS.find((f) => f.key === params.filter)?.key ?? "recent") as HelpFilter;
  const tag = params.tag?.toLowerCase().slice(0, 24) || undefined;
  const linked = params.recipe ? await getRecipeById(params.recipe, viewer?.id ?? null).catch(() => null) : null;

  const [page, tags] = await Promise.all([
    listQuestions({ viewerId: viewer?.id ?? null, filter, tag, limit: 30 }),
    helpTags(10),
  ]);
  const href = (over: { filter?: string; tag?: string }) => {
    const q = new URLSearchParams();
    const f = over.filter ?? filter;
    const t = "tag" in over ? over.tag : tag;
    if (f !== "recent") q.set("filter", f);
    if (t) q.set("tag", t);
    const s = q.toString();
    return s ? `/help?${s}` : "/help";
  };

  return (
    <>
      <div className="mb-10 max-w-2xl">
        <AskForm
          signedIn={Boolean(viewer)}
          recipe={linked ? { id: linked.id, title: linked.title } : null}
          uploadsEnabled={Boolean(env.cloudinary)}
          startOpen={params.ask === "1" || Boolean(linked)}
        />
      </div>

      <div className="mb-8 flex flex-col gap-3">
        <nav aria-label="Show" className="flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <Link
              key={f.key}
              href={href({ filter: f.key })}
              aria-current={filter === f.key ? "page" : undefined}
              className={cn(
                "inline-flex h-9 items-center rounded-lg px-3.5 text-[0.875rem] font-semibold",
                filter === f.key ? "bg-chosen text-chosen-ink" : "bg-paper text-ink-2 shadow-[0_0_0_1px_var(--paper-edge)] hover:text-ink",
              )}
            >
              {f.label}
            </Link>
          ))}
        </nav>
        {tags.length ? (
          <nav aria-label="Topics" className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 py-1.5 sm:mx-0 sm:px-1">
            {tags.map((t) => (
              <Link
                key={t}
                href={href({ tag: tag === t ? undefined : t })}
                aria-current={tag === t ? "page" : undefined}
                className={cn("font-hand shrink-0 px-3 pt-1.5 pb-1 text-[1.02rem] leading-none odd:-rotate-1 even:rotate-1", tag === t ? "tape text-ink" : "paper-label")}
              >
                {t[0].toUpperCase() + t.slice(1)}
              </Link>
            ))}
          </nav>
        ) : null}
      </div>

      {page.items.length ? (
        <ul className="grid gap-x-7 gap-y-10 sm:grid-cols-2">
          {page.items.map((q) => (
            <li key={q.id}>
              <QuestionCard q={q} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty title={filter === "unanswered" ? "All answered" : "Nothing on the board"}>
          {filter === "unanswered" ? "Nobody's stuck right now. Somebody will be by dinner." : "What went wrong last time you cooked? Start there."}
        </Empty>
      )}
    </>
  );
}
