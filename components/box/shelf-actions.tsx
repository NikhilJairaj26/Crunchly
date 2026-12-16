"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { PencilSimple, Plus, Trash } from "@phosphor-icons/react";
import { toast } from "sonner";

import { api, RequestError } from "@/lib/client/api";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm";

/** "+ New shelf" at the end of the divider tabs. */
export function NewShelf() {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const router = useRouter();

  async function create(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return setEditing(false);
    try {
      const c = await api<{ id: string }>("/me/collections", { method: "POST", json: { name: name.trim() } });
      setName("");
      setEditing(false);
      router.push(`/saved?shelf=${c.id}`);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof RequestError ? err.message : "Couldn't make that shelf.");
    }
  }

  if (editing) {
    return (
      <form onSubmit={create} className="flex shrink-0 items-center gap-1 rounded-t-xl bg-wash px-2 py-1.5">
        <input
          autoFocus
          value={name}
          onChange={(e) => setName(e.target.value)}
          onBlur={() => !name.trim() && setEditing(false)}
          maxLength={40}
          placeholder="Shelf name"
          aria-label="New shelf name"
          className="font-hand h-8 w-36 rounded-md bg-paper px-2 text-[1.05rem] outline-none"
        />
        <Button size="sm" type="submit">
          Add
        </Button>
      </form>
    );
  }
  return (
    <button type="button" onClick={() => setEditing(true)} className="flex shrink-0 items-center gap-1 rounded-t-xl px-3 pt-2.5 pb-2 text-sm font-semibold text-ink-2 hover:text-ink">
      <Plus size={15} weight="bold" /> New shelf
    </button>
  );
}

/** Rename or delete the shelf you're looking at. Deleting keeps the recipes saved. */
export function ShelfActions({ id, name }: { id: string; name: string }) {
  const [renaming, setRenaming] = useState(false);
  const [value, setValue] = useState(name);
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const router = useRouter();

  async function rename(e: React.FormEvent) {
    e.preventDefault();
    try {
      await api(`/me/collections/${id}`, { method: "PATCH", json: { name: value.trim() } });
      setRenaming(false);
      router.refresh();
    } catch (err) {
      toast.error(err instanceof RequestError ? err.message : "Couldn't rename it.");
    }
  }

  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      {renaming ? (
        <form onSubmit={rename} className="flex items-center gap-2">
          <input
            autoFocus
            value={value}
            onChange={(e) => setValue(e.target.value)}
            maxLength={40}
            aria-label="Shelf name"
            className="font-hand h-10 rounded-lg border border-line bg-paper px-3 text-[1.2rem] outline-none focus:border-accent-text"
          />
          <Button size="sm" type="submit" disabled={!value.trim()}>
            Save
          </Button>
          <Button size="sm" variant="ghost" type="button" onClick={() => setRenaming(false)}>
            Cancel
          </Button>
        </form>
      ) : (
        <h2 className="font-hand text-[1.6rem] leading-none">{name}</h2>
      )}
      {!renaming ? (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setRenaming(true)}>
            <PencilSimple size={16} /> Rename
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirm(true)}>
            <Trash size={16} /> Delete shelf
          </Button>
        </div>
      ) : null}
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        title={`Delete “${name}”?`}
        body="The shelf goes. The recipes stay in your Recipe box under Saved."
        confirmLabel="Delete shelf"
        pending={pending}
        onConfirm={async () => {
          setPending(true);
          try {
            await api(`/me/collections/${id}`, { method: "DELETE" });
            router.push("/saved");
            router.refresh();
          } catch {
            toast.error("Couldn't delete it.");
          } finally {
            setPending(false);
            setConfirm(false);
          }
        }}
      />
    </div>
  );
}
