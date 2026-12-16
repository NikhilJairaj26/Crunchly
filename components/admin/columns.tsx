import type { AdminStats } from "@/lib/admin-types";

const day = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short" });
const nice = (iso: string) => day.format(new Date(iso));

/** One measure over 30 days: the week's number, then a column per day. Hover or focus a day to read it. */
export function Columns({ stat }: { stat: AdminStats }) {
  const top = Math.max(...stat.days.map((d) => d.n), 1);
  return (
    <figure className="min-w-0">
      <figcaption className="flex items-baseline justify-between gap-3">
        <span className="font-bold">{stat.label}</span>
        <span className="text-sm text-ink-2 tabular">{stat.month} in 30 days</span>
      </figcaption>
      <p className="mt-1 flex items-baseline gap-1.5">
        <span className="display text-4xl leading-none tabular">{stat.week}</span>
        <span className="text-sm text-ink-2">in 7 days</span>
      </p>
      <div className="mt-3 flex h-20 items-end gap-0.5 border-b border-line" role="img" aria-label={`${stat.label} per day for 30 days, at most ${top} in a day`}>
        {stat.days.map((d) => (
          <div key={d.day} className="group relative flex h-full flex-1 items-end">
            <div className="w-full rounded-t-[4px] bg-ink-2 group-hover:bg-accent-text" style={{ height: d.n ? `max(${(d.n / top) * 100}%, 3px)` : 0 }} />
            <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-1 hidden -translate-x-1/2 rounded-md bg-ink px-2 py-1 text-xs whitespace-nowrap text-counter group-hover:block">
              <b className="tabular">{d.n}</b> on {nice(d.day)}
            </span>
          </div>
        ))}
      </div>
      <div className="mt-1 flex justify-between text-xs text-ink-2" aria-hidden>
        <span>{nice(stat.days[0].day)}</span>
        <span>Today</span>
      </div>
    </figure>
  );
}

/** The same numbers as a table, for reading rather than looking. */
export function StatsTable({ stats }: { stats: AdminStats[] }) {
  const days = stats[0]?.days.map((d) => d.day).reverse() ?? [];
  return (
    <details className="mt-6">
      <summary className="w-fit cursor-pointer font-semibold text-ink-2 hover:text-ink">Show as a table</summary>
      <div className="mt-3 max-h-96 overflow-auto rounded-xl border border-line">
        <table className="w-full text-sm tabular">
          <thead className="sticky top-0 bg-wash text-left">
            <tr>
              <th className="px-3 py-2">Day</th>
              {stats.map((s) => (
                <th key={s.key} className="px-3 py-2 text-right">
                  {s.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {days.map((d, i) => (
              <tr key={d} className="border-t border-line">
                <th className="px-3 py-1.5 text-left font-normal whitespace-nowrap">{nice(d)}</th>
                {stats.map((s) => (
                  <td key={s.key} className="px-3 py-1.5 text-right">
                    {s.days[s.days.length - 1 - i].n}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
