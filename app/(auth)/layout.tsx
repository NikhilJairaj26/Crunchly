import Link from "next/link";

import { Logo } from "@/components/shell/logo";
import { MadeBy } from "@/components/shell/made-by";
import { TastedStamp } from "@/components/recipe/stamp";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_1.1fr]">
      <div className="flex flex-col px-6 py-8 sm:px-12">
        <Link href="/" aria-label="CrunchLy home" className="self-start">
          <Logo />
        </Link>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-12">
          {children}
        </main>
        <MadeBy />
      </div>
      <aside
        className="relative hidden items-center justify-center overflow-hidden cloth p-14 lg:flex"
        aria-hidden
      >
        {/* A family recipe card, the thing CrunchLy is for. */}
        <div className="w-full max-w-md">
          <div className="relative">
            <div className="index-card absolute inset-0 translate-x-5 translate-y-4 rotate-[5deg] opacity-70" />
            <div
              className="index-card relative"
              style={{ "--tilt": "-3deg" } as React.CSSProperties}
            >
              <span className="tape font-hand absolute -top-3.5 left-10 z-10 px-5 pt-1 pb-0.5 text-lg text-ink -rotate-2">
                Amma&apos;s
              </span>
              <div className="ruled px-6 pt-8 pb-6 pl-12 text-ink">
                <p className="display text-[2.6rem] leading-[3.2rem]">
                  Dal tadka
                </p>
                <ul className="font-hand text-[1.3rem] leading-[1.6rem]">
                  <li>1 cup toor dal, washed</li>
                  <li>1 tomato, chopped</li>
                  <li>½ tsp turmeric</li>
                  <li>ghee, cumin, 2 red chillies</li>
                  <li>pressure cook 3 whistles</li>
                  <li>tadka at the very end!!</li>
                </ul>
              </div>
              <TastedStamp className="absolute -right-6 -bottom-8 w-40 -rotate-12" />
            </div>
          </div>
          <p className="paper-label mt-14 ml-6 inline-block rotate-1 px-5 pt-3 pb-2 text-[1.35rem] leading-snug text-ink">
            Three whistles. Not four. Trust me on this.
          </p>
        </div>
      </aside>
    </div>
  );
}
