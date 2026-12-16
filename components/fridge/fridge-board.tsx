"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { Camera, MagnifyingGlass, SpinnerGap } from "@phosphor-icons/react";
import { toast } from "sonner";

import type { FridgeMatch } from "@/lib/types";
import { api, RequestError } from "@/lib/client/api";
import { pantryItem, searchPantry } from "@/lib/pantry";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { Magnet } from "./magnet";
import { MatchCard } from "./match-card";

/** Things most single-person kitchens have lying around, offered as one-tap magnets. */
const COMMON = ["egg", "onion", "tomato", "rice", "potato", "curd", "bread", "milk", "atta", "dal", "noodles", "paneer", "lemon", "green-chilli", "garlic", "ginger"];

/* ---------------------------------------------------------- Guest storage */

const KEY = "crunchly.fridge";
const listeners = new Set<() => void>();
function readLocal() {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}
function writeLocal(items: string[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {
    /* private mode: the fridge just won't survive a reload */
  }
  listeners.forEach((l) => l());
}
function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}
function parse(raw: string): string[] {
  try {
    const v = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((k) => typeof k === "string" && pantryItem(k)) : [];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------ Downscaling */

/** Shrinks a phone photo to ~1024px JPEG before sending: faster, and well under the 4 MB limit. */
async function shrink(file: File): Promise<Blob> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1024 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return new Promise((resolve, reject) => canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("encode"))), "image/jpeg", 0.85));
}

/* ------------------------------------------------------------------ Board */

export function FridgeBoard({
  signedIn,
  initialItems,
  initialMatches,
  kitchenSet,
}: {
  signedIn: boolean;
  initialItems: string[];
  initialMatches: FridgeMatch[];
  /** Whether the cook has told us their equipment and diet (results are filtered by it). */
  kitchenSet: boolean;
}) {
  const guestRaw = useSyncExternalStore(subscribe, readLocal, () => "[]");
  const [memberItems, setMemberItems] = useState(initialItems);
  const items = useMemo(() => (signedIn ? memberItems : parse(guestRaw)), [signedIn, memberItems, guestRaw]);

  const [matches, setMatches] = useState<FridgeMatch[]>(initialMatches);
  const [loading, setLoading] = useState(false);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  function setItems(next: string[]) {
    if (signedIn) {
      setMemberItems(next);
      clearTimeout(saveTimer.current);
      saveTimer.current = setTimeout(() => {
        api("/me/fridge", { method: "PUT", json: { items: next } }).catch(() => toast.error("Couldn't save your fridge. Check your connection."));
      }, 500);
    } else {
      writeLocal(next);
    }
  }

  function add(keys: string[]) {
    const fresh = keys.filter((k) => !items.includes(k));
    if (!fresh.length) return;
    setJustAdded(fresh.at(-1)!);
    setItems([...items, ...fresh]);
  }
  const remove = (key: string) => setItems(items.filter((k) => k !== key));

  // Re-match whenever the fridge changes.
  const itemsKey = items.join(",");
  useEffect(() => {
    if (!itemsKey) return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      setLoading(true);
      api<{ items: FridgeMatch[] }>("/fridge/matches", { method: "POST", json: { items: itemsKey.split(",") }, signal: ctrl.signal })
        .then((r) => setMatches(r.items))
        .catch((e) => {
          if (!ctrl.signal.aborted) toast.error(e instanceof RequestError ? e.message : "Couldn't check recipes.");
        })
        .finally(() => !ctrl.signal.aborted && setLoading(false));
    }, 250);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [itemsKey]);

  const shown = items.length ? matches : [];
  const ready = shown.filter((m) => m.missing.length === 0);
  const one = shown.filter((m) => m.missing.length === 1);
  const more = shown.filter((m) => m.missing.length > 1);

  return (
    <div className="grid items-start gap-10 lg:grid-cols-[minmax(20rem,25rem)_1fr] lg:gap-14">
      <section aria-labelledby="fridge-title" className="fridge-door px-5 pt-6 pb-7 pr-9 sm:px-7 sm:pr-11 lg:sticky lg:top-8">
        <div className="tape font-hand mb-5 inline-block -rotate-2 px-4 pt-1.5 pb-1 text-[1.25rem] leading-none text-ink">
          <h1 id="fridge-title" className="inline">In my fridge</h1>
          {items.length ? <span className="text-ink-2"> ({items.length})</span> : null}
        </div>

        <AddItem onAdd={(k) => add([k])} exclude={items} />

        {items.length ? (
          <ul className="mt-5 flex flex-wrap gap-2.5" aria-label="What you have">
            {items.map((k) => (
              <li key={k}>
                <Magnet item={k} onRemove={() => remove(k)} animate={k === justAdded} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="font-hand mt-5 text-[1.1rem] leading-snug text-ink-2">
            Nothing on here yet. Add what&apos;s in your fridge and on your shelf, even half an onion counts.
          </p>
        )}

        <Scan signedIn={signedIn} onFound={add} />

        {COMMON.some((k) => !items.includes(k)) ? (
          <div className="mt-6 border-t border-dashed border-ink/15 pt-4">
            <p className="mb-2.5 text-sm font-medium text-ink-2">Quick add</p>
            <div className="flex flex-wrap gap-2">
              {COMMON.filter((k) => !items.includes(k))
                .slice(0, 10)
                .map((k) => (
                  <Magnet key={k} item={k} ghost onClick={() => add([k])} className="text-[0.85rem]" />
                ))}
            </div>
          </div>
        ) : null}

        {items.length && shown.length ? (
          <a href="#cook-title" className={buttonClass("primary", "md", "mt-5 w-full justify-center lg:hidden")}>
            See {shown.length} {shown.length === 1 ? "recipe" : "recipes"} you can cook
          </a>
        ) : null}

        {items.length ? (
          <button type="button" onClick={() => setItems([])} className="mt-6 text-sm text-ink-3 underline underline-offset-4 hover:text-ink">
            Empty the fridge
          </button>
        ) : null}
      </section>

      <section aria-labelledby="cook-title" aria-busy={loading} className="min-w-0">
        <div className="mb-6 flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="cook-title" className="display scroll-mt-20 text-[2rem] leading-none">
            What you can cook
          </h2>
          <p className="text-sm text-ink-2">
            Salt, oil, basic spices and garnishes are assumed.{" "}
            {signedIn ? (
              kitchenSet ? (
                <>
                  Matched to <Link href="/settings#kitchen" className="underline underline-offset-4">your kitchen</Link>.
                </>
              ) : (
                <Link href="/settings#kitchen" className="underline underline-offset-4">
                  Tell us your kitchen setup
                </Link>
              )
            ) : null}
          </p>
        </div>

        {!items.length ? (
          <EmptyResults />
        ) : !shown.length && !loading ? (
          <div className="post max-w-md px-6 py-6" style={{ "--tilt": "-0.6deg" } as React.CSSProperties}>
            <p className="display text-xl">Nothing matches yet.</p>
            <p className="mt-1 text-ink-2">Add a base like rice, eggs, onions or bread. Most recipes start with one of those.</p>
            <p className="mt-3 text-ink-2">
              Or{" "}
              <Link href="/help?ask=1" className="font-semibold text-ink underline underline-offset-4">
                ask the kitchen
              </Link>{" "}
              what to make with what you&apos;ve got.
            </p>
          </div>
        ) : (
          <div className={cn("flex flex-col gap-12 transition-opacity", loading && "opacity-60")}>
            <Group title="Ready to cook" hint="You have everything" matches={ready} />
            <Group title="Missing one thing" hint="A quick shop, or a swap" matches={one} />
            <Group title="Missing two or three" hint="Worth a trip to the shop" matches={more} />
          </div>
        )}
      </section>
    </div>
  );
}

function Group({ title, hint, matches }: { title: string; hint: string; matches: FridgeMatch[] }) {
  if (!matches.length) return null;
  return (
    <div>
      <h3 className="mb-5 flex items-baseline gap-3">
        <span className="display text-[1.35rem]">{title}</span>
        <span className="font-hand text-[1.05rem] text-ink-2">{hint}</span>
      </h3>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 xl:grid-cols-3">
        {matches.map((m) => (
          <li key={m.recipe.id}>
            <MatchCard match={m} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmptyResults() {
  return (
    <ol className="grid max-w-2xl gap-5 sm:grid-cols-3">
      {[
        ["Stick it on", "Add what you've got, or scan a photo of your fridge."],
        ["See what fits", "Recipes you can make right now come first."],
        ["Cook, then stamp it", "Mark it tasted and tell the cook you made it."],
      ].map(([t, d], i) => (
        <li key={t} className="post px-5 py-5" style={{ "--tilt": `${[-1, 0.8, -0.4][i]}deg` } as React.CSSProperties}>
          <span className="font-hand text-[1.4rem] leading-none text-beet">{i + 1}.</span>
          <p className="display mt-1 text-lg">{t}</p>
          <p className="mt-1 text-sm text-ink-2">{d}</p>
        </li>
      ))}
    </ol>
  );
}

/* ---------------------------------------------------------------- Add item */

function AddItem({ onAdd, exclude }: { onAdd: (key: string) => void; exclude: string[] }) {
  const [q, setQ] = useState("");
  const [active, setActive] = useState(0);
  const results = useMemo(() => searchPantry(q, 7).filter((p) => !exclude.includes(p.key)), [q, exclude]);
  const open = q.trim().length > 0;

  function pick(key: string) {
    onAdd(key);
    setQ("");
    setActive(0);
  }

  return (
    <div className="relative">
      <label htmlFor="fridge-add" className="sr-only">
        Add an ingredient
      </label>
      <MagnifyingGlass size={18} className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-3" aria-hidden />
      <input
        id="fridge-add"
        value={q}
        onChange={(e) => {
          setQ(e.target.value);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown") {
            e.preventDefault();
            setActive((a) => Math.min(a + 1, results.length - 1));
          } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === "Enter" && results[active]) {
            e.preventDefault();
            pick(results[active].key);
          } else if (e.key === "Escape") setQ("");
        }}
        placeholder="Add eggs, paneer, leftover rice…"
        autoComplete="off"
        role="combobox"
        aria-expanded={open}
        aria-controls="fridge-suggestions"
        aria-activedescendant={open && results[active] ? `fridge-opt-${results[active].key}` : undefined}
        className="h-12 w-full rounded-xl border border-ink/10 bg-paper pr-3 pl-10 text-[0.98rem] shadow-[inset_0_1px_2px_var(--paper-edge)] outline-none placeholder:text-ink-3 focus:border-accent-text"
      />
      {open ? (
        <ul id="fridge-suggestions" role="listbox" className="absolute inset-x-0 top-[calc(100%+0.4rem)] z-20 overflow-hidden rounded-xl bg-paper py-1 shadow-[0_0_0_1px_var(--paper-edge),0_18px_30px_-16px_var(--paper-shadow)]">
          {results.length ? (
            results.map((p, i) => (
              <li
                key={p.key}
                id={`fridge-opt-${p.key}`}
                role="option"
                aria-selected={i === active}
                onMouseDown={(e) => {
                  e.preventDefault();
                  pick(p.key);
                }}
                onMouseEnter={() => setActive(i)}
                className={cn("flex cursor-pointer items-center justify-between px-3.5 py-2.5 text-[0.95rem]", i === active && "bg-wash")}
              >
                <span>{p.label}</span>
                <span className="magnet pointer-events-none size-3 p-0" data-cat={p.category} aria-hidden />
              </li>
            ))
          ) : (
            <li className="px-3.5 py-3 text-sm text-ink-2">We don&apos;t know “{q.trim()}” yet. Try a simpler name, like “chicken” or “spinach”.</li>
          )}
        </ul>
      ) : null}
    </div>
  );
}

/* -------------------------------------------------------------------- Scan */

function Scan({ signedIn, onFound }: { signedIn: boolean; onFound: (keys: string[]) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [found, setFound] = useState<{ items: string[]; unknown: string[] } | null>(null);

  async function scan(file: File) {
    setBusy(true);
    setFound(null);
    try {
      const form = new FormData();
      form.append("photo", await shrink(file), "fridge.jpg");
      const res = await fetch("/api/v1/fridge/scan", { method: "POST", body: form, credentials: "same-origin" });
      const body = (await res.json().catch(() => null)) as { items?: string[]; unknown?: string[]; error?: { message: string } } | null;
      if (!res.ok || !body?.items) throw new Error(body?.error?.message ?? "Couldn't read that photo. Try again in better light.");
      if (!body.items.length) toast("Couldn't spot anything we know. Try a closer photo, or type them in.");
      else setFound({ items: body.items, unknown: body.unknown ?? [] });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "Couldn't read that photo.");
    } finally {
      setBusy(false);
      if (input.current) input.current.value = "";
    }
  }

  return (
    <div className="mt-5">
      {signedIn ? (
        <>
          <input
            ref={input}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            capture="environment"
            className="sr-only"
            tabIndex={-1}
            aria-hidden
            onChange={(e) => e.target.files?.[0] && scan(e.target.files[0])}
          />
          <button type="button" onClick={() => input.current?.click()} disabled={busy} className={buttonClass("outline", "md", "w-full justify-center")}>
            {busy ? <SpinnerGap size={18} className="animate-spin" /> : <Camera size={18} />}
            {busy ? "Reading your photo…" : "Scan a photo of your fridge"}
          </button>
        </>
      ) : (
        <Link href="/signup?next=/fridge" className={buttonClass("outline", "md", "w-full justify-center")}>
          <Camera size={18} />
          Sign up to scan a photo
        </Link>
      )}

      {found ? (
        <div className="mt-4 rounded-xl bg-paper/70 p-4 shadow-[inset_0_0_0_1px_var(--paper-edge)]">
          <p className="font-hand text-[1.1rem] leading-none text-ink">Spotted in your photo</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {found.items.map((k) => (
              <Magnet key={k} item={k} onRemove={() => setFound((f) => (f ? { ...f, items: f.items.filter((x) => x !== k) } : f))} className="text-[0.85rem]" />
            ))}
          </div>
          {found.unknown.length ? <p className="mt-2.5 text-xs text-ink-3">Also saw, but skipped: {found.unknown.join(", ")}</p> : null}
          <p className="mt-2 text-xs text-ink-3">Remove anything we got wrong before adding.</p>
          <div className="mt-3 flex gap-2">
            <button
              type="button"
              className={buttonClass("primary", "sm")}
              onClick={() => {
                onFound(found.items);
                setFound(null);
              }}
              disabled={!found.items.length}
            >
              Add {found.items.length} to my fridge
            </button>
            <button type="button" className={buttonClass("ghost", "sm")} onClick={() => setFound(null)}>
              Cancel
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
