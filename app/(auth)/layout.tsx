import Link from "next/link";

import { Logo } from "@/components/shell/logo";
import { MadeBy } from "@/components/shell/made-by";
import { BigMinutes } from "@/components/recipe/packet";
import { COVERS, type Cover } from "@/lib/covers";

const SHELF: { dish: string; line: string; minutes: number; c: Cover }[] = [
  { dish: "Dal tadka", line: "Three whistles. Not four. Trust me on this.", minutes: 25, c: COVERS.haldi },
  { dish: "Egg bhurji", line: "The onions need longer than you think.", minutes: 10, c: COVERS.chilli },
  { dish: "Palak paneer", line: "Frozen spinach is fine. Nobody has ever noticed.", minutes: 30, c: COVERS.leaf },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="CrunchLy home" className="self-start">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">{children}</main>
        <MadeBy />
      </div>
      {/* Three packets on a shelf: what's inside. */}
      <aside className="sticky top-0 hidden h-dvh grid-rows-3 gap-2.5 p-2.5 lg:grid" aria-hidden>
        {SHELF.map((s) => (
          <div key={s.dish} className="packet flex flex-col justify-between p-7" style={{ "--c": s.c.bg, "--t": s.c.fg } as React.CSSProperties}>
            <p className="display text-[clamp(3.4rem,6.4vw,6.4rem)] leading-[0.84] tracking-[-0.065em]">{s.dish}</p>
            <div className="flex items-end justify-between gap-6">
              <p className="max-w-[22ch] text-lg leading-snug font-semibold">{s.line}</p>
              <BigMinutes minutes={s.minutes} className="text-right" />
            </div>
          </div>
        ))}
      </aside>
    </div>
  );
}
