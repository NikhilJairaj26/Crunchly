import { CookingPot } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/cn";

/** The last seven days as seven plates. A plate is filled on days they cooked something. */
export function WeekStamps({ days, name, isMe }: { days: string[]; name: string; isMe: boolean }) {
  const today = new Date();
  // Dates in India time, matching how cooked days are counted on the server.
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
  const weekday = new Intl.DateTimeFormat("en", { timeZone: "Asia/Kolkata", weekday: "short" });
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getTime() - (6 - i) * 24 * 3600 * 1000);
    return { iso: fmt.format(d), label: i === 6 ? "Today" : weekday.format(d) };
  });
  const count = week.filter((d) => days.includes(d.iso)).length;
  const line =
    count === 0
      ? isMe
        ? "Seven empty plates. Cook something and tap “I made this”."
        : `${name.split(" ")[0]} hasn't logged a meal this week.`
      : `${isMe ? "You cooked" : `${name.split(" ")[0]} cooked`} ${count === 7 ? "every day" : `${count} ${count === 1 ? "day" : "days"}`} this week.`;

  return (
    <div>
      <ol className="grid grid-cols-7 gap-1.5 sm:gap-2.5" aria-label="Cooked this week">
        {week.map((d) => {
          const on = days.includes(d.iso);
          return (
            <li key={d.iso} className="text-center">
              <span className={cn("flex aspect-square items-center justify-center rounded-full", on ? "bg-haldi text-haldi-ink" : "shadow-[inset_0_0_0_2px_var(--wash-2)]")}>
                {on ? <CookingPot className="size-[46%]" weight="fill" aria-hidden /> : null}
                <span className="sr-only">{on ? `Cooked on ${d.iso}` : `Nothing on ${d.iso}`}</span>
              </span>
              <span className="mt-1.5 block text-xs text-ink-2" aria-hidden>
                {d.label}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-2.5 text-ink-2">{line}</p>
    </div>
  );
}
