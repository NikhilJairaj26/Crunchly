import { cn } from "@/lib/cn";

/** The last seven days, each stamped if the cook logged something they made that day. */
export function WeekStamps({ days, name, isMe }: { days: string[]; name: string; isMe: boolean }) {
  const today = new Date();
  // Dates in India time, matching how cooked days are counted on the server.
  const fmt = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" });
  const weekday = new Intl.DateTimeFormat("en", { timeZone: "Asia/Kolkata", weekday: "narrow" });
  const week = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(today.getTime() - (6 - i) * 24 * 3600 * 1000);
    return { iso: fmt.format(d), label: weekday.format(d), isToday: i === 6 };
  });
  const count = week.filter((d) => days.includes(d.iso)).length;
  const line =
    count === 0
      ? isMe
        ? "Nothing logged this week. Cook something and hit “I made this”."
        : "Hasn't logged a cook this week."
      : `${isMe ? "You cooked" : `${name.split(" ")[0]} cooked`} ${count === 1 ? "once" : `${count} times`} this week`;

  return (
    <div>
      <ol className="flex gap-1.5" aria-label="Cooked this week">
        {week.map((d) => {
          const on = days.includes(d.iso);
          return (
            <li key={d.iso} className="flex flex-col items-center gap-1">
              <span
                className={cn(
                  "flex size-9 items-center justify-center rounded-full text-[0.6rem] font-extrabold tracking-wider",
                  on ? "-rotate-12 border-2 border-stamp text-stamp" : "border border-dashed border-ink/20 text-transparent",
                )}
                title={on ? `Cooked on ${d.iso}` : undefined}
              >
                {on ? "DONE" : "·"}
                <span className="sr-only">{on ? `Cooked on ${d.iso}` : `Nothing on ${d.iso}`}</span>
              </span>
              <span className={cn("text-xs", d.isToday ? "font-bold text-ink" : "text-ink-3")} aria-hidden>
                {d.label}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="font-hand mt-2 text-[1.08rem] text-ink-2">{line}</p>
    </div>
  );
}
