import { gearLabel } from "./kitchen";

/** A recipe as the AI helper reads and writes it (mirrors lib/services/ai-recipe.ts). Shared with the mobile app. */
export type AiDraft = {
  title: string;
  summary: string | null;
  prepMinutes: number | null;
  cookMinutes: number | null;
  servings: number;
  difficulty: "easy" | "medium" | "hard";
  cuisine: string | null;
  tags: string[];
  gear: string[];
  costPerServing: number | null;
  ingredients: { quantity: number | null; unit: string | null; name: string; note: string | null }[];
  steps: { body: string; timerMinutes: number | null }[];
  unsure: string[];
  reply: string;
};

const LABELS: Record<string, string> = {
  title: "title",
  summary: "description",
  prepMinutes: "prep time",
  cookMinutes: "cook time",
  servings: "servings",
  difficulty: "effort",
  cuisine: "cuisine",
  tags: "tags",
  gear: "equipment",
  costPerServing: "cost per plate",
  ingredients: "ingredients",
  steps: "method",
};

/** Plain-English list of what an edit changed, for the "Apply these changes?" card. */
export function describeChanges(before: AiDraft, after: AiDraft): string[] {
  const out: string[] = [];
  for (const k of Object.keys(LABELS) as (keyof AiDraft)[]) {
    if (JSON.stringify(before[k]) === JSON.stringify(after[k])) continue;
    if (k === "servings") out.push(`Serves ${before.servings} → ${after.servings}`);
    else if (k === "ingredients") {
      const d = after.ingredients.length - before.ingredients.length;
      out.push(d > 0 ? `${d} ingredient${d > 1 ? "s" : ""} added` : d < 0 ? `${-d} ingredient${d < -1 ? "s" : ""} removed` : "Ingredient amounts or names changed");
    } else if (k === "steps") {
      const d = after.steps.length - before.steps.length;
      out.push(d > 0 ? `${d} step${d > 1 ? "s" : ""} added` : d < 0 ? `${-d} step${d < -1 ? "s" : ""} removed` : "Method steps reworded or timed");
    } else if (k === "gear") out.push(`Equipment: ${after.gear.map(gearLabel).join(", ").toLowerCase() || "none"}`);
    else out.push(`New ${LABELS[k]}`);
  }
  return out;
}
