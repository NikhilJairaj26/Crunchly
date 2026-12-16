export function formatMinutes(total: number | null | undefined) {
  if (!total) return null;
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

const FRACTIONS: [number, string][] = [
  [0.125, "⅛"],
  [0.25, "¼"],
  [0.333, "⅓"],
  [0.5, "½"],
  [0.667, "⅔"],
  [0.75, "¾"],
];

/** 1.5 -> "1½", 0.333 -> "⅓", 12.25 -> "12¼". Falls back to one decimal. */
export function formatQuantity(value: number | null | undefined) {
  if (value == null) return "";
  const whole = Math.floor(value);
  const rest = value - whole;
  if (rest < 0.04) return String(whole);
  if (rest > 0.96) return String(whole + 1);
  const match = FRACTIONS.find(([f]) => Math.abs(f - rest) < 0.04);
  if (match) return `${whole > 0 ? whole : ""}${match[1]}`;
  return (Math.round(value * 10) / 10).toString();
}

export function timeAgo(isoDate: string, now = Date.now()) {
  const seconds = Math.max(1, Math.round((now - new Date(isoDate).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes}m`;
  const hours = Math.round(minutes / 60);
  if (hours < 24) return `${hours}h`;
  const days = Math.round(hours / 24);
  if (days < 7) return `${days}d`;
  return new Date(isoDate).toLocaleDateString("en", { day: "numeric", month: "short" });
}

export function compactCount(n: number) {
  if (n < 1000) return String(n);
  if (n < 10000) return `${(n / 1000).toFixed(1).replace(/\.0$/, "")}k`;
  return `${Math.round(n / 1000)}k`;
}
