import Link from "next/link";

import { Columns, StatsTable } from "@/components/admin/columns";
import { buttonClass } from "@/components/ui/button";
import { whenInWords } from "@/lib/format";
import { auditEntries, openReportCount, stats } from "@/lib/services/admin";
import { requireAdmin } from "@/lib/session";

const SAID: Record<string, string> = {
  dismiss: "dismissed a report on",
  hide: "hid",
  unhide: "brought back",
  delete: "deleted",
  ban: "banned",
  unban: "unbanned",
  feature: "featured",
  unfeature: "stopped featuring",
  make_admin: "made an admin of",
  remove_admin: "removed as admin",
  reset_onboarding: "reset onboarding for",
  settings: "changed settings:",
  export: "downloaded a backup",
};
const THING: Record<string, string> = { comment: "a note", user: "a cook", conversation: "a chat", recipe: "a recipe", question: "a question", answer: "an answer" };

export default async function AdminOverview() {
  await requireAdmin();
  const [numbers, open, log] = await Promise.all([stats(), openReportCount(), auditEntries(15)]);
  return (
    <>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4">
        <h1 className="display text-4xl">{open ? `${open} ${open === 1 ? "thing needs" : "things need"} a look` : "Nothing waiting"}</h1>
        {open ? (
          <Link href="/admin/reports" className={buttonClass("primary")}>
            Open the queue
          </Link>
        ) : null}
      </div>
      <section aria-label="The last 30 days" className="grid gap-x-10 gap-y-9 sm:grid-cols-2 lg:grid-cols-3">
        {numbers.map((s) => (
          <Columns key={s.key} stat={s} />
        ))}
      </section>
      <StatsTable stats={numbers} />
      <section aria-labelledby="log" className="mt-12">
        <h2 id="log" className="display text-2xl">
          What admins did
        </h2>
        {log.length ? (
          <ul className="mt-3 divide-y divide-line">
            {log.map((a) => (
              <li key={a.id} className="flex flex-wrap justify-between gap-x-6 py-2.5">
                <span className="min-w-0 break-words">
                  <b>{a.by}</b> {SAID[a.action] ?? a.action} {a.detail ?? (a.targetType ? THING[a.targetType] : null)}
                </span>
                <span className="text-sm text-ink-2">{whenInWords(a.createdAt)}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-3 text-ink-2">Nothing yet. Everything done in here is written down.</p>
        )}
      </section>
    </>
  );
}
