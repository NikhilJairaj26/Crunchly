import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Act } from "@/components/admin/act";
import { ItemActions, ItemSummary, KIND, Tag } from "@/components/admin/rows";
import { Avatar } from "@/components/ui/avatar";
import { whenInWords } from "@/lib/format";
import { adminUser } from "@/lib/services/admin";
import { requireAdmin } from "@/lib/session";

type Props = { params: Promise<{ username: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `@${(await params).username}` };
}

export default async function UserPage({ params }: Props) {
  const viewer = await requireAdmin();
  const found = await adminUser((await params).username);
  if (!found) notFound();
  const { user: u, posts, reports } = found;
  const target = { type: "user" as const, id: u.id };
  const me = u.id === viewer.id;
  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={u.name} username={u.username} image={u.image} size={64} className="text-xl" />
        <div className="min-w-0 flex-1">
          <h1 className="display flex flex-wrap items-center gap-2 text-3xl">
            {u.name}
            {u.isAdmin ? <Tag tone="good">Admin</Tag> : null}
            {u.banned ? <Tag tone="bad">Banned</Tag> : null}
          </h1>
          <p className="mt-1 break-words text-ink-2">
            <Link href={`/u/${u.username}`} className="font-semibold text-ink underline underline-offset-4">
              @{u.username}
            </Link>
            , {u.email}. Joined {whenInWords(u.createdAt)}. {u.onboarded ? "Finished" : "Hasn't finished"} onboarding.
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-2">
        {me ? <p className="self-center text-ink-2">This is you.</p> : null}
        {!me && !u.isAdmin ? <Act action={u.banned ? "unban" : "ban"} target={target} /> : null}
        {!me && !u.banned ? <Act action={u.isAdmin ? "remove_admin" : "make_admin"} target={target} /> : null}
        {u.onboarded ? <Act action="reset_onboarding" target={target} /> : null}
      </div>

      <section aria-labelledby="reports" className="mt-10">
        <h2 id="reports" className="display text-2xl">
          Reports
        </h2>
        {reports.length ? (
          <ul className="mt-2 divide-y divide-line">
            {reports.map((r) => (
              <li key={r.id} className="py-2.5">
                <Tag>{KIND[r.targetType]}</Tag> {r.reason}{" "}
                <span className="text-sm text-ink-2">
                  @{r.byUsername}, {whenInWords(r.createdAt)}. {r.resolvedAt ? `${r.outcome ?? "settled"}`.replace(/^./, (c) => c.toUpperCase()) : "Still open"}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-ink-2">None, about them or what they&apos;ve posted.</p>
        )}
      </section>

      <section aria-labelledby="posts" className="mt-10">
        <h2 id="posts" className="display text-2xl">
          Posts
        </h2>
        {posts.length ? (
          <ul className="mt-2 divide-y divide-line">
            {posts.map((p) => (
              <li key={`${p.type}:${p.id}`} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                <ItemSummary item={p} />
                <div className="shrink-0">
                  <ItemActions item={p} />
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-ink-2">Nothing posted yet.</p>
        )}
      </section>
    </>
  );
}
