/**
 * Kitchen setup: the equipment a cook has, the equipment a recipe needs, and diets.
 * Shared with the mobile app (copied by mobile/scripts/sync-shared.mjs).
 */

export const GEAR = [
  { key: "stove", label: "Stove or induction", hint: "Any hob that heats a pan" },
  { key: "pressure-cooker", label: "Pressure cooker", hint: "Dal, rice, rajma in whistles" },
  { key: "pan", label: "Pan or kadai", hint: "For frying and stir-frying" },
  { key: "tawa", label: "Tawa", hint: "Chapati, dosa, toast" },
  { key: "mixie", label: "Mixie or blender", hint: "Pastes, chutneys, smoothies" },
  { key: "microwave", label: "Microwave", hint: "Hostel-room hero" },
  { key: "kettle", label: "Electric kettle", hint: "Noodles, oats, tea" },
  { key: "rice-cooker", label: "Rice cooker", hint: "Rice, khichdi, one-pot" },
  { key: "oven", label: "Oven or OTG", hint: "Baking and roasting" },
  { key: "air-fryer", label: "Air fryer", hint: "Crisp without the oil" },
] as const;

export type GearKey = (typeof GEAR)[number]["key"];
export const GEAR_KEYS = GEAR.map((g) => g.key) as GearKey[];

export function gearLabel(key: string) {
  return GEAR.find((g) => g.key === key)?.label ?? key;
}

export const DIETS = [
  { key: "any", label: "I eat everything" },
  { key: "eggetarian", label: "Vegetarian + eggs" },
  { key: "vegetarian", label: "Vegetarian" },
  { key: "vegan", label: "Vegan" },
] as const;

export type DietKey = (typeof DIETS)[number]["key"];
export const DIET_KEYS = DIETS.map((d) => d.key) as DietKey[];

/** Pantry keys each diet leaves out. */
const EXCLUDES: Record<DietKey, string[]> = {
  any: [],
  eggetarian: ["chicken", "mutton", "beef", "pork", "fish", "prawns"],
  vegetarian: ["chicken", "mutton", "beef", "pork", "fish", "prawns", "egg"],
  vegan: ["chicken", "mutton", "beef", "pork", "fish", "prawns", "egg", "milk", "curd", "paneer", "butter", "ghee", "cream", "cheese", "parmesan", "honey"],
};

/** True when a recipe with these pantry keys fits the diet. */
export function fitsDiet(diet: DietKey, keys: Iterable<string>) {
  const no = EXCLUDES[diet];
  if (!no.length) return true;
  for (const k of keys) if (no.includes(k)) return false;
  return true;
}

/** True when the cook has every piece of gear the recipe needs. An empty setup means "show me everything". */
export function fitsKitchen(have: readonly string[], needs: readonly string[]) {
  if (!have.length) return true;
  return needs.every((n) => have.includes(n));
}

/** Rupees, written the way people say it: ₹40, ₹1,200. */
export function rupees(amount: number) {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}
