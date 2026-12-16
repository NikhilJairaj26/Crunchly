"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Plus, SpinnerGap } from "@phosphor-icons/react";
import { toast } from "sonner";

import { api, RequestError } from "@/lib/client/api";
import { cn } from "@/lib/cn";

type Shelf = { id: string; name: string; count: number };

/** "Saved to your Recipe box": tick the shelves it belongs on, make a new one, or take it out. */
export function SaveMenu({ recipeId, onClose, onRemoved }: { recipeId: string; onClose: () => void; onRemoved: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const [shelves, setShelves] = useState<Shelf[] | null>(null);
  const [on, setOn] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ items: Shelf[]; selected: string[] }>(`/recipes/${recipeId}/collections`)
      .then((r) => {
        setShelves(r.items);
        setOn(r.selected);
      })
      .catch(() => setShelves([]));
  }, [recipeId]);

  useEffect(() => {
    const down = (e: PointerEvent) => !root.current?.contains(e.target as Node) && onClose();
    const key = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [onClose]);

  async function toggle(id: string) {
    const next = !on.includes(id);
    setOn((xs) => (next ? [...xs, id] : xs.filter((x) => x !== id)));
    try {
      await api(`/me/collections/${id}/recipes/${recipeId}`, { method: next ? "PUT" : "DELETE" });
    } catch {
      setOn((xs) => (next ? xs.filter((x) => x !== id) : [...xs, id]));
      toast.error("Couldn't update that collection.");
    }
  }

  async function create(e: React.FormEvent) {
    e.preventDefault();
    const n = name.trim();
    if (!n) return;
    setBusy(true);
    try {
      const c = await api<Shelf>("/me/collections", { method: "POST", json: { name: n } });
      await api(`/me/collections/${c.id}/recipes/${recipeId}`, { method: "PUT" });
      setShelves((s) => [...(s ?? []), { ...c, count: 1 }]);
      setOn((xs) => [...xs, c.id]);
      setName("");
    } catch (err) {
      toast.error(err instanceof RequestError ? err.message : "Couldn't make that collection.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    try {
      await api(`/recipes/${recipeId}/save`, { method: "DELETE" });
      toast("Taken out of your Recipe box");
      onRemoved();
    } catch {
      toast.error("Couldn't remove it.");
      setBusy(false);
    }
  }

  return (
    <div
      ref={root}
      role="dialog"
      aria-label="Save to"
      className="absolute right-0 bottom-[calc(100%+0.5rem)] z-40 w-64 rounded-xl bg-paper p-2 text-left shadow-[0_0_0_1px_var(--paper-edge),0_20px_40px_-18px_var(--paper-shadow)]"
    >
      <p className="flex items-center gap-1.5 px-2 pt-1.5 pb-2 text-sm font-semibold text-basil">
        <Check size={15} weight="bold" /> Saved to your Recipe box
      </p>
      <p className="px-2 pb-1.5 text-xs text-ink-3">Also put it on a shelf:</p>
      {shelves === null ? (
        <p className="flex items-center gap-2 px-2 py-2 text-sm text-ink-2">
          <SpinnerGap size={16} className="animate-spin" /> Loading…
        </p>
      ) : (
        <ul className="max-h-52 overflow-y-auto">
          {shelves.map((c) => {
            const checked = on.includes(c.id);
            return (
              <li key={c.id}>
                <button type="button" onClick={() => toggle(c.id)} aria-pressed={checked} className="flex w-full items-center gap-2.5 rounded-lg px-2 py-2 text-[0.95rem] hover:bg-wash">
                  <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-md", checked ? "bg-accent text-accent-ink" : "shadow-[inset_0_0_0_1.5px_var(--line)]")}>
                    {checked ? <Check size={13} weight="bold" /> : null}
                  </span>
                  <span className="min-w-0 flex-1 truncate">{c.name}</span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
      <form onSubmit={create} className="mt-1 flex items-center gap-1.5 border-t border-line px-1 pt-2">
        <Plus size={16} className="shrink-0 text-ink-3" aria-hidden />
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={40}
          placeholder="New shelf, e.g. Exam week"
          aria-label="New collection name"
          className="h-9 min-w-0 flex-1 bg-transparent text-[0.95rem] outline-none placeholder:text-ink-3"
        />
        {name.trim() ? (
          <button type="submit" disabled={busy} className="rounded-lg bg-accent px-2.5 py-1 text-sm font-semibold text-accent-ink">
            Add
          </button>
        ) : null}
      </form>
      <button type="button" onClick={remove} disabled={busy} className="mt-1 w-full rounded-lg px-2 py-2 text-left text-sm text-ink-2 hover:bg-wash hover:text-beet">
        Take it out of my box
      </button>
    </div>
  );
}
