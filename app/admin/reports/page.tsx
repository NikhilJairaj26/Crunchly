import type { Metadata } from "next";

import { Act } from "@/components/admin/act";
import { ItemSummary, KIND, Tag, UserLink, UserRow } from "@/components/admin/rows";
import { Empty } from "@/components/ui/empty";
import type { ReportCard } from "@/lib/admin-types";
import { cn } from "@/lib/cn";
import { whenInWords } from "@/lib/format";
import { reportQueue } from "@/lib/services/admin";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Reports" };

export default async function ReportsPage() {
  await requireAdmin();
  const queue = await reportQueue();
  return (
    <>
      <h1 className="display mb-6 text-4xl">Reports</h1>
      {queue.length ? (
        <ul className="flex flex-col gap-4">
          {queue.map((c) => (
            <li key={`${c.target.type}:${c.target.id}`} className="card p-5">
              <Card c={c} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Nothing to look at">Reports from cooks land here.</Empty>
      )}
    </>
  );
}

function Card({ c }: { c: ReportCard }) {
  const { target, item, person, chat } = c;
  return (
    <>
      <ul className="mb-4 flex flex-col gap-1 border-l-4 border-beet pl-3.5">
        {c.reasons.map((r, i) => (
          <li key={i}>
            {r.reason}{" "}
            <span className="text-sm text-ink-2">
              <UserLink user={{ name: r.by, username: r.byUsername }} />, {whenInWords(r.createdAt)}
            </span>
          </li>
        ))}
      </ul>
      {item ? <ItemSummary item={item} /> : null}
      {person ? <UserRow u={person} /> : null}
      {chat ? (
        <div>
          <p className="flex flex-wrap items-center gap-2">
            <Tag>Chat</Tag>
            {chat.members.map((m) => (
              <UserLink key={m.id} user={m} />
            ))}
            <span className="text-sm text-ink-2">{chat.messages.length === 1 ? "One message" : `The last ${chat.messages.length} messages`}</span>
          </p>
          <ol className="mt-3 flex max-h-80 flex-col gap-1.5 overflow-y-auto rounded-xl bg-wash p-4">
            {chat.messages.map((m) => (
              <li key={m.id} className="break-words">
                <b>{chat.members.find((x) => x.id === m.senderId)?.name.split(" ")[0] ?? "Someone"}</b>{" "}
                <span className={cn(m.deleted && "text-ink-2 line-through")}>{m.body ?? (m.photoUrl ? "" : "shared something")}</span>
                {m.photoUrl ? (
                  <a href={m.photoUrl} target="_blank" rel="noopener" className="ml-1 underline">
                    Photo
                  </a>
                ) : null}
                {m.deleted ? <span className="text-sm text-ink-2"> (deleted)</span> : null}
              </li>
            ))}
          </ol>
        </div>
      ) : null}
      {!item && !person && !chat ? <p className="text-ink-2">{KIND[target.type]} already gone.</p> : null}

      <div className="mt-4 flex flex-wrap gap-2">
        <Act action="dismiss" target={target} />
        {item ? (
          <>
            {!item.hidden ? <Act action="hide" target={target} /> : null}
            <Act action="delete" target={target} />
            <Act action="ban" target={{ type: "user", id: item.author.id }} about={target} label={`Ban @${item.author.username}`} />
          </>
        ) : null}
        {person && !person.banned ? <Act action="ban" target={target} label={`Ban @${person.username}`} /> : null}
        {chat ? (
          <>
            <Act action="delete" target={target} label="Delete chat" />
            {chat.members.map((m) => (
              <Act key={m.id} action="ban" target={{ type: "user", id: m.id }} about={target} label={`Ban @${m.username}`} />
            ))}
          </>
        ) : null}
      </div>
    </>
  );
}
