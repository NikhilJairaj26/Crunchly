import type { AiDraft } from "./ai-draft";
import { formatQuantity } from "./format";
import type { GearKey } from "./kitchen";
import { parseIngredient } from "./parse-ingredient";
import type { Difficulty, RecipeDetail } from "./types";

/** What the recipe editor holds while someone types, and how it turns into a request. Shared with the mobile app. */
export type IngredientRow = { key: string; quantity: string; unit: string; name: string; note: string };
export type StepRow = { key: string; body: string; timerMinutes: string; imageUrl: string | null };

export type RecipeForm = {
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

export const key = () => Math.random().toString(36).slice(2);

export function fromRecipe(r?: RecipeDetail): RecipeForm {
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
export function fromDraft(d: AiDraft, coverUrl: string | null): RecipeForm {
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

export const toInt = (v: string) => (v.trim() === "" ? null : Math.max(0, Math.round(Number(v)) || 0));

/** The editor's current recipe, in the shape the helper reads. */
export function toDraft(s: RecipeForm): AiDraft {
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

export function toPayload(s: RecipeForm, status: "draft" | "published") {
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
