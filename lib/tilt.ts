/** A small, stable tilt for a card (between -max° and +max°), so a feed looks hand-placed. */
export function tiltFor(seed: string, max = 1.2) {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
  const unit = (((h >>> 0) % 25) - 12) / 12; // -1 … 1
  return `${(unit * max).toFixed(2)}deg`;
}
