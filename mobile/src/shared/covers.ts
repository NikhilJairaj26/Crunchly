/** Colour pairs for typographic covers. Picked from the recipe slug so a recipe always looks the same. */
export const COVERS = [
  { bg: "#2e6a3f", fg: "#f4f1c9" }, // basil
  { bg: "#f4b73a", fg: "#3a1d10" }, // saffron
  { bg: "#9b2f4f", fg: "#ffe3ea" }, // beet
  { bg: "#2f5d7c", fg: "#e2f1fb" }, // sea salt
  { bg: "#4a2c5c", fg: "#f2d9ff" }, // aubergine
  { bg: "#a9c97f", fg: "#1d3313" }, // matcha
  { bg: "#e9d7ae", fg: "#4a2a12" }, // chickpea
  { bg: "#d8542f", fg: "#fff0e4" }, // chili
] as const;

export function coverFor(seed: string) {
  // FNV-1a with a final avalanche step, so similar slugs still spread across colours.
  let h = 0x811c9dc5;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 15;
  h = Math.imul(h, 0x2c1b3c6d);
  h ^= h >>> 12;
  return COVERS[(h >>> 0) % COVERS.length];
}
