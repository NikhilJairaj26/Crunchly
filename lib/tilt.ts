/** A small, stable tilt for a card (between -1.2° and 1.2°), so a grid looks hand-placed. */
export function tiltFor(seed: string) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  return `${(((h >>> 0) % 25) - 12) / 10}deg`;
}
