import Link from "next/link";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";

/** Search and one row of choices, kept in the address so a view can be reloaded or shared. */
export function Filters({ base, q, name, value, options, placeholder }: { base: string; q: string; name: string; value: string; options: readonly (readonly [string, string])[]; placeholder: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-center gap-3">
      <form action={base} className="flex min-w-64 flex-1 gap-2">
        <input type="hidden" name={name} value={value} />
        <Input name="q" defaultValue={q} placeholder={placeholder} aria-label={placeholder} />
        <Button type="submit" variant="outline">
          Search
        </Button>
      </form>
      <div className="scrollbar-none flex gap-1.5 overflow-x-auto">
        {options.map(([key, label]) => (
          <Link key={key} href={`${base}?${new URLSearchParams({ [name]: key, ...(q ? { q } : {}) })}`} aria-current={value === key ? "page" : undefined} className={cn("chip h-9 px-3 text-sm", value === key && "chip-on")}>
            {label}
          </Link>
        ))}
      </div>
    </div>
  );
}
