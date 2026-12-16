"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, arrayMove, sortableKeyboardCoordinates, useSortable, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { DotsSixVertical, ImageSquare, Plus, Timer, X } from "@phosphor-icons/react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { CheckNote, Field, Input, Textarea } from "@/components/ui/field";
import { GearPicker } from "@/components/settings/kitchen-picker";
import { AiStart } from "./ai-start";
import { AiHelper } from "./ai-helper";
import type { AiDraft } from "./draft";
import { api, RequestError } from "@/lib/client/api";
import { parseIngredient } from "@/lib/parse-ingredient";
import { formatQuantity } from "@/lib/format";
import { cn } from "@/lib/cn";
import type { Difficulty, RecipeDetail } from "@/lib/types";
import type { GearKey } from "@/lib/kitchen";
import { ImagePicker } from "./image-picker";

type IngredientRow = { key: string; quantity: string; unit: string; name: string; note: string };
type StepRow = { key: string; body: string; timerMinutes: string; imageUrl: string | null };

type State = {
  title: string;
  summary: string;
  coverUrl: string | null;
  prepMinutes: string;
  cookMinutes: string;
  servings: string;
  difficulty: Difficulty;
  cuisine: string;
  tags: string[];
  gear: string[];
  costPerServing: string;
  ingredients: IngredientRow[];
  steps: StepRow[];
  /** Fields the recipe helper guessed, highlighted until the cook touches them. */
  unsure: string[];
};

const key = () => Math.random().toString(36).slice(2);

function fromRecipe(r?: RecipeDetail): State {
  return {
    title: r?.title ?? "",
    summary: r?.summary ?? "",
    coverUrl: r?.coverUrl ?? null,
    prepMinutes: r?.prepMinutes?.toString() ?? "",
    cookMinutes: r?.cookMinutes?.toString() ?? "",
    servings: String(r?.servings ?? 2),
    difficulty: r?.difficulty ?? "easy",
    cuisine: r?.cuisine ?? "",
    tags: r?.tags ?? [],
    gear: r?.gear ?? [],
    costPerServing: r?.costPerServing?.toString() ?? "",
    unsure: [],
    ingredients: (r?.ingredients ?? []).map((i) => ({
      key: key(),
      quantity: i.quantity != null ? formatQuantity(i.quantity) : "",
      unit: i.unit ?? "",
      name: i.name,
      note: i.note ?? "",
    })),
    steps: (r?.steps.length ? r.steps : [{ body: "", timerMinutes: null, imageUrl: null }]).map((s) => ({
      key: key(),
      body: s.body,
      timerMinutes: s.timerMinutes?.toString() ?? "",
      imageUrl: s.imageUrl,
    })),
  };
}

/** Editor state from a helper draft. Keeps the photo you already picked. */
function fromDraft(d: AiDraft, coverUrl: string | null): State {
  return {
    title: d.title,
    summary: d.summary ?? "",
    coverUrl,
    prepMinutes: d.prepMinutes?.toString() ?? "",
    cookMinutes: d.cookMinutes?.toString() ?? "",
    servings: String(d.servings || 2),
    difficulty: d.difficulty,
    cuisine: d.cuisine ?? "",
    tags: d.tags,
    gear: d.gear,
    costPerServing: d.costPerServing?.toString() ?? "",
    unsure: d.unsure,
    ingredients: d.ingredients.map((i) => ({
      key: key(),
      quantity: i.quantity != null ? formatQuantity(i.quantity) : "",
      unit: i.unit ?? "",
      name: i.name,
      note: i.note ?? "",
    })),
    steps: (d.steps.length ? d.steps : [{ body: "", timerMinutes: null }]).map((st) => ({
      key: key(),
      body: st.body,
      timerMinutes: st.timerMinutes?.toString() ?? "",
      imageUrl: null,
    })),
  };
}

const toInt = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.round(Number(v)) || 0));

/** The editor's current recipe, in the shape the helper reads. */
function toDraft(s: State): AiDraft {
  const p = toPayload(s, "draft");
  return {
    title: p.title,
    summary: p.summary || null,
    prepMinutes: p.prepMinutes,
    cookMinutes: p.cookMinutes,
    servings: p.servings,
    difficulty: p.difficulty,
    cuisine: p.cuisine || null,
    tags: p.tags,
    gear: p.gear,
    costPerServing: p.costPerServing,
    ingredients: p.ingredients.map((i) => ({ quantity: i.quantity, unit: i.unit || null, name: i.name, note: i.note || null })),
    steps: p.steps.map((st) => ({ body: st.body, timerMinutes: st.timerMinutes })),
    unsure: [],
    reply: "",
  };
}

function toPayload(s: State, status: "draft" | "published") {
  return {
    title: s.title,
    summary: s.summary,
    coverUrl: s.coverUrl,
    prepMinutes: toInt(s.prepMinutes),
    cookMinutes: toInt(s.cookMinutes),
    servings: Math.max(1, toInt(s.servings) ?? 1),
    difficulty: s.difficulty,
    cuisine: s.cuisine,
    tags: s.tags,
    gear: s.gear as GearKey[],
    costPerServing: toInt(s.costPerServing) || null,
    status,
    ingredients: s.ingredients
      .filter((i) => i.name.trim())
      .map((i) => {
        const parsed = i.quantity.trim() ? parseIngredient(`${i.quantity} x`).quantity : null;
        return { quantity: parsed, unit: i.unit, name: i.name, note: i.note };
      }),
    steps: s.steps
      .filter((st) => st.body.trim())
      .map((st) => ({ body: st.body, timerMinutes: toInt(st.timerMinutes) || null, imageUrl: st.imageUrl })),
  };
}

function Sortable({ id, children }: { id: string; children: (handle: React.ReactNode) => React.ReactNode }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={cn("relative", isDragging && "z-10 opacity-80")}
    >
      {children(
        <button
          type="button"
          className="mt-2.5 cursor-grab touch-none rounded p-0.5 text-ink-3 hover:text-ink active:cursor-grabbing"
          aria-label="Drag to reorder"
          {...attributes}
          {...listeners}
        >
          <DotsSixVertical size={20} weight="bold" />
        </button>,
      )}
    </li>
  );
}

export function RecipeEditor({ recipe, ai = true }: { recipe?: RecipeDetail; ai?: boolean }) {
  const router = useRouter();
  const draftKey = `crunchly:draft:${recipe?.id ?? "new"}`;
  const [state, setState] = useState<State>(() => fromRecipe(recipe));
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [pending, setPending] = useState<"draft" | "published" | null>(null);
  const [quickAdd, setQuickAdd] = useState("");
  const [tagInput, setTagInput] = useState("");
  const [draftHandled, setDraftHandled] = useState(Boolean(recipe));
  // New recipes open with the helper; editing an existing one goes straight to the form.
  const [aiDone, setAiDone] = useState(Boolean(recipe));

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  // A locally autosaved copy from an earlier visit (new recipes only). Read via an
  // external-store subscription so server and client render the same first frame.
  const savedDraft = useSyncExternalStore(
    () => () => {},
    () => {
      try {
        return localStorage.getItem(draftKey);
      } catch {
        return null;
      }
    },
    () => null,
  );
  const offerRestore = !draftHandled && Boolean(savedDraft);

  useEffect(() => {
    if (offerRestore) return;
    const t = setTimeout(() => {
      try {
        localStorage.setItem(draftKey, JSON.stringify(state));
      } catch {
        /* storage full or blocked */
      }
    }, 600);
    return () => clearTimeout(t);
  }, [draftKey, state, offerRestore]);

  // Editing a field the helper guessed counts as checking it.
  const set = <K extends keyof State>(k: K, v: State[K]) => setState((s) => ({ ...s, [k]: v, unsure: s.unsure.filter((u) => u !== k) }));
  const unsure = (k: string) => state.unsure.includes(k);

  function updateIngredient(k: string, patch: Partial<IngredientRow>) {
    setState((s) => {
      const idx = s.ingredients.findIndex((i) => i.key === k);
      return {
        ...s,
        ingredients: s.ingredients.map((i) => (i.key === k ? { ...i, ...patch } : i)),
        unsure: s.unsure.filter((u) => u !== `ingredients.${idx}`),
      };
    });
  }
  function updateStep(k: string, patch: Partial<StepRow>) {
    setState((s) => {
      const idx = s.steps.findIndex((st) => st.key === k);
      return { ...s, steps: s.steps.map((st) => (st.key === k ? { ...st, ...patch } : st)), unsure: s.unsure.filter((u) => u !== `steps.${idx}`) };
    });
  }

  function applyDraft(d: AiDraft, fromScratch: boolean) {
    setState((s) => fromDraft(d, s.coverUrl));
    setAiDone(true);
    setDraftHandled(true);
    if (fromScratch) {
      toast(d.unsure.length ? `Done. ${d.unsure.length} bit${d.unsure.length > 1 ? "s are" : " is"} highlighted for you to check.` : "Done. Have a read and publish when you're happy.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function addFromQuick() {
    const lines = quickAdd.split("\n").map((l) => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const rows = lines.map((line) => {
      const p = parseIngredient(line);
      return { key: key(), quantity: p.quantity != null ? formatQuantity(p.quantity) : "", unit: p.unit ?? "", name: p.name, note: p.note ?? "" };
    });
    setState((s) => ({ ...s, ingredients: [...s.ingredients, ...rows] }));
    setQuickAdd("");
  }

  function addTag() {
    const t = tagInput.trim().toLowerCase().replace(/[^a-z0-9 -]/g, "").slice(0, 24);
    if (t.length >= 2 && !state.tags.includes(t) && state.tags.length < 8) set("tags", [...state.tags, t]);
    setTagInput("");
  }

  function onDragEnd(list: "ingredients" | "steps") {
    return (e: DragEndEvent) => {
      if (!e.over || e.active.id === e.over.id) return;
      setState((s) => {
        const items = s[list] as { key: string }[];
        const from = items.findIndex((i) => i.key === e.active.id);
        const to = items.findIndex((i) => i.key === e.over!.id);
        return { ...s, [list]: arrayMove(items, from, to) };
      });
    };
  }

  async function submit(status: "draft" | "published") {
    setPending(status);
    setErrors({});
    try {
      const payload = toPayload(state, status);
      const res = recipe
        ? await api<{ slug: string }>(`/recipes/${recipe.id}`, { method: "PUT", json: payload })
        : await api<{ slug: string }>("/recipes", { method: "POST", json: payload });
      try {
        localStorage.removeItem(draftKey);
      } catch {}
      toast(status === "published" ? (recipe?.status === "published" ? "Recipe updated" : "Recipe published") : "Draft saved");
      router.push(`/r/${res.slug}`);
      router.refresh();
    } catch (e) {
      if (e instanceof RequestError) {
        setErrors(e.fields ?? {});
        toast.error(e.message);
      } else toast.error("Couldn't save. Check your connection.");
      setPending(null);
    }
  }

  const ingredientIds = useMemo(() => state.ingredients.map((i) => i.key), [state.ingredients]);
  const stepIds = useMemo(() => state.steps.map((s) => s.key), [state.steps]);
  const isPublished = recipe?.status === "published";

  return (
    <form
      className="grid max-w-6xl gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]"
      onSubmit={(e) => {
        e.preventDefault();
        submit("published");
      }}
    >
      {ai && !aiDone && !offerRestore ? (
        <div className="lg:col-span-2">
          <AiStart onDraft={(d) => applyDraft(d, true)} onSkip={() => setAiDone(true)} />
        </div>
      ) : null}

      {state.unsure.length ? (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-xl bg-haldi/20 px-4 py-3 text-[0.95rem] lg:col-span-2" role="status">
          <CheckNote />
          <span>
            The helper guessed {state.unsure.length === 1 ? "one thing" : `${state.unsure.length} things`}. They&apos;re highlighted. Fix or keep them, the
            highlight goes once you&apos;ve touched it.
          </span>
          <button type="button" className="ml-auto text-sm font-semibold underline underline-offset-4" onClick={() => setState((s) => ({ ...s, unsure: [] }))}>
            They&apos;re all fine
          </button>
        </div>
      ) : null}

      {ai && aiDone ? <AiHelper getDraft={() => toDraft(state)} onApply={(d) => applyDraft(d, false)} /> : null}

      {offerRestore ? (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-haldi/25 px-4 py-3 lg:col-span-2" role="status">
          <span>You have an unsaved recipe from earlier.</span>
          <span className="flex gap-2">
            <Button
              type="button"
              size="sm"
              onClick={() => {
                try {
                  // Older autosaves may predate newer fields, so fill those from the defaults.
                  setState({ ...fromRecipe(), ...JSON.parse(savedDraft!) });
                  setAiDone(true);
                } catch {
                  /* corrupt copy: ignore */
                }
                setDraftHandled(true);
              }}
            >
              Restore it
            </Button>
            <Button type="button" size="sm" variant="ghost" onClick={() => setDraftHandled(true)}>
              Start fresh
            </Button>
          </span>
        </div>
      ) : null}

      <div className="lg:sticky lg:top-10 lg:self-start">
        <ImagePicker
          value={state.coverUrl}
          onChange={(v) => set("coverUrl", v)}
          kind="cover"
          label="Add a photo of the dish"
          className="aspect-[4/5] rounded-[var(--radius-card)] border-2 border-line bg-wash"
        />
        <p className="mt-3 text-sm text-ink-3">No photo? The title becomes the cover.</p>
        {errors.image ? <p className="mt-2 text-sm text-beet">{errors.image}</p> : null}
      </div>

      <div className="flex min-w-0 flex-col gap-8">
        <Field label="Title" error={errors.title} check={unsure("title")}>
          {(p) => (
            <Input
              {...p}
              value={state.title}
              onChange={(e) => set("title", e.target.value)}
              placeholder="Amma's tomato rasam"
              maxLength={90}
              className="display h-14 text-2xl"
            />
          )}
        </Field>

        <Field label="What makes it good?" hint="A line or two. Where it's from, when you make it." error={errors.summary} check={unsure("summary")}>
          {(p) => <Textarea {...p} value={state.summary} onChange={(e) => set("summary", e.target.value)} maxLength={400} rows={3} />}
        </Field>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Field label="Prep (min)" error={errors.prepMinutes} check={unsure("prepMinutes")}>
            {(p) => <Input {...p} inputMode="numeric" value={state.prepMinutes} onChange={(e) => set("prepMinutes", e.target.value.replace(/\D/g, ""))} />}
          </Field>
          <Field label="Cook (min)" error={errors.cookMinutes} check={unsure("cookMinutes")}>
            {(p) => <Input {...p} inputMode="numeric" value={state.cookMinutes} onChange={(e) => set("cookMinutes", e.target.value.replace(/\D/g, ""))} />}
          </Field>
          <Field label="Serves" error={errors.servings} check={unsure("servings")}>
            {(p) => <Input {...p} inputMode="numeric" value={state.servings} onChange={(e) => set("servings", e.target.value.replace(/\D/g, ""))} />}
          </Field>
          <Field label="₹ a plate" hint="Rough is fine" error={errors.costPerServing} check={unsure("costPerServing")}>
            {(p) => <Input {...p} inputMode="numeric" value={state.costPerServing} onChange={(e) => set("costPerServing", e.target.value.replace(/\D/g, ""))} placeholder="40" />}
          </Field>
        </div>

        <Field label="Cuisine" error={errors.cuisine} check={unsure("cuisine")} className="max-w-xs">
          {(p) => <Input {...p} value={state.cuisine} onChange={(e) => set("cuisine", e.target.value)} placeholder="Kerala" maxLength={40} />}
        </Field>

        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold">Effort</legend>
          <div className="inline-flex rounded-lg bg-wash p-1">
            {(["easy", "medium", "hard"] as const).map((d) => (
              <label key={d} className={cn("cursor-pointer rounded-lg px-4 py-1.5 text-sm font-semibold capitalize", state.difficulty === d ? "bg-paper text-ink shadow-[0_1px_0_var(--line)]" : "text-ink-2")}>
                <input type="radio" name="difficulty" value={d} checked={state.difficulty === d} onChange={() => set("difficulty", d)} className="sr-only" />
                {d}
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-1 flex items-center gap-2 text-sm font-semibold">
            What do you need to cook it?
            {unsure("gear") ? <CheckNote /> : null}
          </legend>
          <p className="mb-3 text-sm text-ink-3">People who don&apos;t have these won&apos;t see it in their kitchen feed. Leave empty if it needs nothing special.</p>
          <GearPicker value={state.gear} onChange={(g) => set("gear", g)} />
        </fieldset>

        <Field label="Tags" hint="Up to 8. Press Enter after each." error={errors.tags}>
          {(p) => (
            <div className="flex flex-wrap items-center gap-2 rounded-[var(--radius-field)] border border-line px-2 py-2 focus-within:border-accent-text">
              {state.tags.map((t) => (
                <span key={t} className="inline-flex items-center gap-1 rounded-lg bg-wash py-1 pr-1.5 pl-3 text-sm font-medium capitalize">
                  {t}
                  <button type="button" onClick={() => set("tags", state.tags.filter((x) => x !== t))} aria-label={`Remove ${t}`} className="rounded-lg p-0.5 hover:bg-wash-2">
                    <X size={14} />
                  </button>
                </span>
              ))}
              <input
                {...p}
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag();
                  }
                }}
                onBlur={addTag}
                placeholder={state.tags.length ? "" : "vegetarian, weeknight"}
                className="min-w-32 flex-1 bg-transparent px-1.5 py-1 outline-none"
              />
            </div>
          )}
        </Field>

        {/* Ingredients */}
        <section aria-labelledby="ed-ingredients">
          <h2 id="ed-ingredients" className="display mb-1 text-2xl">
            Ingredients
          </h2>
          <p className="mb-4 text-sm text-ink-3">Type or paste a list. &quot;1 1/2 cups flour, sifted&quot; splits into amount, unit and name.</p>
          {errors.ingredients ? <p className="mb-3 text-sm text-beet">{errors.ingredients}</p> : null}

          <DndContext id="ingredients" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd("ingredients")}>
            <SortableContext items={ingredientIds} strategy={verticalListSortingStrategy}>
              <ul className="flex flex-col gap-2">
                {state.ingredients.map((i, idx) => (
                  <Sortable key={i.key} id={i.key}>
                    {(handle) => (
                      <div className={cn("flex items-start gap-1.5", unsure(`ingredients.${idx}`) && "rounded-xl bg-haldi/20 p-1.5")}>
                        {handle}
                        <div className="grid flex-1 grid-cols-[4.5rem_5rem_1fr] gap-1.5 sm:grid-cols-[4.5rem_5.5rem_1fr_10rem]">
                          <Input aria-label={`Amount ${idx + 1}`} value={i.quantity} onChange={(e) => updateIngredient(i.key, { quantity: e.target.value })} placeholder="1½" className="h-10 tabular" />
                          <Input aria-label={`Unit ${idx + 1}`} value={i.unit} onChange={(e) => updateIngredient(i.key, { unit: e.target.value })} placeholder="cup" className="h-10" maxLength={24} />
                          <Input aria-label={`Ingredient ${idx + 1}`} value={i.name} onChange={(e) => updateIngredient(i.key, { name: e.target.value })} placeholder="Ingredient" className="h-10" maxLength={120} aria-invalid={errors[`ingredients.${idx}.name`] ? true : undefined} />
                          <Input aria-label={`Note ${idx + 1}`} value={i.note} onChange={(e) => updateIngredient(i.key, { note: e.target.value })} placeholder="Note" className="col-span-3 h-10 sm:col-span-1" maxLength={120} />
                        </div>
                        <button type="button" onClick={() => set("ingredients", state.ingredients.filter((x) => x.key !== i.key))} className="mt-2 rounded-lg p-1.5 text-ink-3 hover:bg-wash hover:text-beet" aria-label={`Remove ${i.name || "ingredient"}`}>
                          <X size={18} />
                        </button>
                      </div>
                    )}
                  </Sortable>
                ))}
              </ul>
            </SortableContext>
          </DndContext>

          <div className="mt-3 flex items-start gap-2">
            <Textarea
              value={quickAdd}
              onChange={(e) => setQuickAdd(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  addFromQuick();
                }
              }}
              placeholder="2 cloves garlic, crushed"
              rows={1}
              className="min-h-10 py-2"
              aria-label="Add ingredients"
            />
            <Button type="button" variant="secondary" onClick={addFromQuick}>
              <Plus size={18} weight="bold" />
              Add
            </Button>
          </div>
        </section>

        {/* Steps */}
        <section aria-labelledby="ed-steps">
          <h2 id="ed-steps" className="display mb-4 text-2xl">
            Method
          </h2>
          {errors.steps ? <p className="mb-3 text-sm text-beet">{errors.steps}</p> : null}
          <DndContext id="steps" sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd("steps")}>
            <SortableContext items={stepIds} strategy={verticalListSortingStrategy}>
              <ol className="flex flex-col gap-5">
                {state.steps.map((s, idx) => (
                  <Sortable key={s.key} id={s.key}>
                    {(handle) => (
                      <div className="flex items-start gap-1.5">
                        {handle}
                        <span className="display mt-1.5 w-7 shrink-0 text-2xl text-accent-text tabular">{idx + 1}</span>
                        <div className="flex min-w-0 flex-1 flex-col gap-2">
                          <Textarea aria-label={`Step ${idx + 1}`} className={cn(unsure(`steps.${idx}`) && "border-haldi ring-2 ring-haldi/30")} value={s.body} onChange={(e) => updateStep(s.key, { body: e.target.value })} placeholder={idx === 0 ? "Heat the oil until it shimmers…" : "Then…"} rows={3} maxLength={1500} />
                          <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-wash pr-1 pl-3 text-sm text-ink-2">
                              <Timer size={16} aria-hidden />
                              <span className="sr-only">Timer minutes for step {idx + 1}</span>
                              <input inputMode="numeric" value={s.timerMinutes} onChange={(e) => updateStep(s.key, { timerMinutes: e.target.value.replace(/\D/g, "") })} placeholder="Timer" className="w-14 bg-transparent outline-none" />
                              <span className="pr-2">min</span>
                            </label>
                            {s.imageUrl ? (
                              <ImagePicker value={s.imageUrl} onChange={(v) => updateStep(s.key, { imageUrl: v })} kind="step" label="Step photo" className="aspect-[3/2] w-40 rounded-xl" />
                            ) : (
                              <ImagePicker value={null} onChange={(v) => updateStep(s.key, { imageUrl: v })} kind="step" label="Add photo" className="h-9 rounded-lg bg-wash">
                                <span className="inline-flex items-center gap-1.5 px-3 text-sm">
                                  <ImageSquare size={16} /> Photo
                                </span>
                              </ImagePicker>
                            )}
                          </div>
                        </div>
                        <button type="button" onClick={() => set("steps", state.steps.filter((x) => x.key !== s.key))} className="mt-2 rounded-lg p-1.5 text-ink-3 hover:bg-wash hover:text-beet" aria-label={`Remove step ${idx + 1}`} disabled={state.steps.length === 1}>
                          <X size={18} />
                        </button>
                      </div>
                    )}
                  </Sortable>
                ))}
              </ol>
            </SortableContext>
          </DndContext>
          <Button type="button" variant="secondary" className="mt-4" onClick={() => set("steps", [...state.steps, { key: key(), body: "", timerMinutes: "", imageUrl: null }])}>
            <Plus size={18} weight="bold" />
            Add step
          </Button>
        </section>

        <div className="sticky bottom-20 z-10 -mx-4 flex flex-wrap items-center justify-end gap-3 border-t border-line bg-counter/95 px-4 py-4 backdrop-blur lg:bottom-0">
          {!isPublished ? (
            <Button type="button" variant="outline" size="lg" pending={pending === "draft"} disabled={!!pending} onClick={() => submit("draft")}>
              Save draft
            </Button>
          ) : null}
          <Button type="submit" size="lg" pending={pending === "published"} disabled={!!pending}>
            {isPublished ? "Save changes" : "Publish recipe"}
          </Button>
        </div>
      </div>
    </form>
  );
}
