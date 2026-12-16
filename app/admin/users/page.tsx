import type { Metadata } from "next";

import { Filters } from "@/components/admin/filters";
import { UserRow } from "@/components/admin/rows";
import { Empty } from "@/components/ui/empty";
import { findUsers } from "@/lib/services/admin";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Cooks" };

const SHOW = [
  ["all", "Everyone"],
  ["banned", "Banned"],
  ["admins", "Admins"],
] as const;

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; show?: string }> }) {
  await requireAdmin();
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  const show = SHOW.find(([k]) => k === params.show)?.[0] ?? "all";
  const users = await findUsers({ q, show, limit: 100 });
  return (
    <>
      <h1 className="display mb-6 text-4xl">Cooks</h1>
      <Filters base="/admin/users" q={q} name="show" value={show} options={SHOW} placeholder="Name, username or email" />
      {users.length ? (
        <ul className="divide-y divide-line">
          {users.map((u) => (
            <li key={u.id}>
              <UserRow u={u} />
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Nobody here">Try a shorter search.</Empty>
      )}
      {users.length === 100 ? <p className="mt-4 text-sm text-ink-2">The newest 100. Search to find anyone else.</p> : null}
    </>
  );
}
