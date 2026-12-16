const UNITS = new Map<string, string>([
  ["tsp", "tsp"], ["teaspoon", "tsp"], ["teaspoons", "tsp"],
  ["tbsp", "tbsp"], ["tablespoon", "tbsp"], ["tablespoons", "tbsp"],
  ["cup", "cup"], ["cups", "cups"],
  ["g", "g"], ["gram", "g"], ["grams", "g"], ["kg", "kg"],
  ["ml", "ml"], ["l", "l"], ["litre", "l"], ["liter", "l"],
  ["oz", "oz"], ["lb", "lb"], ["lbs", "lb"],
  ["pinch", "pinch"], ["clove", "clove"], ["cloves", "cloves"],
  ["can", "can"], ["cans", "cans"], ["bunch", "bunch"], ["sprig", "sprig"], ["sprigs", "sprigs"],
  ["slice", "slice"], ["slices", "slices"], ["handful", "handful"],
]);

const UNICODE_FRACTIONS: Record<string, number> = { "½": 0.5, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 0.25, "¾": 0.75, "⅛": 0.125 };

function parseNumber(token: string): number | null {
  if (UNICODE_FRACTIONS[token] !== undefined) return UNICODE_FRACTIONS[token];
  const mixed = token.match(/^(\d+)([½⅓⅔¼¾⅛])$/);
  if (mixed) return Number(mixed[1]) + UNICODE_FRACTIONS[mixed[2]];
  const frac = token.match(/^(\d+)\/(\d+)$/);
  if (frac && Number(frac[2]) !== 0) return Number(frac[1]) / Number(frac[2]);
  const n = Number(token.replace(",", "."));
  return Number.isFinite(n) && n > 0 ? n : null;
}

export type ParsedIngredient = { quantity: number | null; unit: string | null; name: string; note: string | null };

/**
 * Turns a typed line like "1 1/2 cups flour, sifted" into structured parts.
 * Anything it can't recognise stays in the name, so nothing the cook typed is lost.
 */
export function parseIngredient(line: string): ParsedIngredient {
  let rest = line.trim().replace(/\s+/g, " ");
  let note: string | null = null;
  const comma = rest.indexOf(",");
  if (comma > 0) {
    note = rest.slice(comma + 1).trim() || null;
    rest = rest.slice(0, comma).trim();
  }

  const tokens = rest.split(" ");
  let quantity: number | null = null;
  let i = 0;
  const first = tokens[0] ? parseNumber(tokens[0]) : null;
  if (first !== null) {
    quantity = first;
    i = 1;
    const second = tokens[1] ? parseNumber(tokens[1]) : null;
    if (second !== null && second < 1 && /\/|[½⅓⅔¼¾⅛]/.test(tokens[1])) {
      quantity += second;
      i = 2;
    }
  }

  let unit: string | null = null;
  const maybeUnit = tokens[i]?.toLowerCase().replace(/\.$/, "");
  if (quantity !== null && maybeUnit && UNITS.has(maybeUnit)) {
    unit = UNITS.get(maybeUnit)!;
    i += 1;
    if (tokens[i]?.toLowerCase() === "of") i += 1;
  }

  const name = tokens.slice(i).join(" ").trim() || rest;
  return { quantity, unit, name, note };
}
