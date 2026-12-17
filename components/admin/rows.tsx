import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import type { AdminItem, AdminTarget, AdminUser } from "@/lib/admin-types";
import { cn } from "@/lib/cn";
import { whenInWords } from "@/lib/format";
import { Act } from "./act";

export const KIND: Record<AdminTarget["type"], string> = { recipe: "Recipe", comment: "Note", user: "Cook", question: "Question", answer: "Answer", conversation: "Chat" };

export function Tag({ children, tone }: { children: React.ReactNode; tone?: "bad" | "good" }) {
  return <span className={cn("rounded-md px-1.5 py-0.5 text-xs font-bold", tone === "bad" ? "bg-beet text-paper" : tone === "good" ? "bg-haldi text-haldi-ink" : "bg-wash-2")}>{children}</span>;
}

export function UserLink({ user }: { user: { name: string; username: string } }) {
  return (
    <Link href={`/admin/users/${user.username}`} className="font-semibold text-ink underline-offset-4 hover:underline">
      @{user.username}
    </Link>
  );
}

/** A recipe, note, question or answer: what it says, who wrote it. Actions go underneath. */
export function ItemSummary({ item }: { item: AdminItem }) {
  return (
    <div className="min-w-0">
      <p className="flex flex-wrap items-center gap-2">
        <Tag>{KIND[item.type]}</Tag>
        {item.hidden ? (
          <span className="font-bold">{item.title}</span>
        ) : (
          <Link href={item.href} className="font-bold underline-offset-4 hover:underline">
            {item.title}
          </Link>
        )}
        {item.hidden ? <Tag tone="bad">Hidden</Tag> : null}
        {item.featured ? <Tag tone="good">Featured</Tag> : null}
      </p>
      {item.body ? <p className="mt-1.5 line-clamp-4 max-w-prose break-words whitespace-pre-line">{item.body}</p> : null}
      <p className="mt-1.5 text-sm text-ink-2">
        <UserLink user={item.author} />, {whenInWords(item.createdAt)}
      </p>
    </div>
  );
}

export function ItemActions({ item }: { item: AdminItem }) {
  const target = { type: item.type, id: item.id };
  return (
    <div className="flex flex-wrap gap-2">
      {item.type === "recipe" && !item.hidden ? <Act action={item.featured ? "unfeature" : "feature"} target={target} /> : null}
      <Act action={item.hidden ? "unhide" : "hide"} target={target} />
      <Act action="delete" target={target} />
    </div>
  );
}

export function UserRow({ u }: { u: AdminUser }) {
  return (
    <Link href={`/admin/users/${u.username}`} className="-mx-3 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-xl px-3 py-2.5 hover:bg-wash">
      <Avatar name={u.name} username={u.username} image={u.image} size={36} />
      <span className="min-w-0 flex-1 basis-48 leading-tight">
        <span className="flex flex-wrap items-center gap-2 font-bold">
          {u.name}
          {u.isAdmin ? <Tag tone="good">Admin</Tag> : null}
          {u.banned ? <Tag tone="bad">Banned</Tag> : null}
          {u.reports ? <Tag tone="bad">{u.reports === 1 ? "1 report" : `${u.reports} reports`}</Tag> : null}
        </span>
        <span className="block truncate text-sm text-ink-2">
          @{u.username}, {u.email}
        </span>
      </span>
      <span className="text-sm text-ink-2 tabular">
        {u.recipes} {u.recipes === 1 ? "recipe" : "recipes"}, {u.notes} {u.notes === 1 ? "note" : "notes"}, {u.questions + u.answers} in Kitchen help
      </span>
      <span className="text-sm text-ink-2 sm:w-28 sm:text-right">{whenInWords(u.createdAt)}</span>
    </Link>
  );
}
