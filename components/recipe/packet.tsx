import Image from "next/image";

import type { RecipeCard } from "@/lib/types";
import { bigTime, formatMinutes } from "@/lib/format";
import { dishColour } from "@/lib/covers";
import { rupees } from "@/lib/kitchen";
import { cn } from "@/lib/cn";

export function packetStyle(title: string, slug: string) {
  const c = dishColour(title, slug);
  return { "--c": c.bg, "--t": c.fg } as React.CSSProperties;
}

/** The minutes, set huge. The first thing you want to know. */
export function BigMinutes({ minutes, className }: { minutes: number; className?: string }) {
  const { n, unit } = bigTime(minutes);
  return (
    <span className={cn("display block shrink-0 text-[3.2rem] leading-[0.8] tracking-[-0.07em] tabular", className)}>
      {n}
      <span className="mt-2 block text-sm leading-none tracking-normal">{unit}</span>
    </span>
  );
}

type Dish = Pick<RecipeCard, "slug" | "title" | "coverUrl" | "totalMinutes" | "costPerServing" | "servings">;

/**
 * A dish as a packet: its photo on top of a label in its own colour. With no photo the label is the whole
 * packet, with the name set big. "lg" is a post in the feed; "sm" sits in grids.
 */
export function Packet({ dish, size = "sm", priority, sizes, className, heading: Heading = "h3" }: { dish: Dish; size?: "sm" | "lg"; priority?: boolean; sizes?: string; className?: string; heading?: "h2" | "h3" | "p" }) {
  const { title, slug, coverUrl, totalMinutes } = dish;
  const long = title.length > 26;
  const money = dish.costPerServing ? `${rupees(dish.costPerServing)} a plate` : null;
  const photo = coverUrl ? (
    <span className={cn("relative block bg-wash", size === "lg" ? "aspect-square" : "min-h-0 flex-1")}>
      <Image src={coverUrl} alt="" fill priority={priority} sizes={sizes ?? (size === "lg" ? "(min-width: 640px) 36rem, 100vw" : "(min-width: 1024px) 16rem, 50vw")} className="object-cover" />
    </span>
  ) : null;

  if (size === "lg") {
    return (
      <span style={packetStyle(title, slug)} className={cn("packet block", className)}>
        {photo}
        <span className={cn("flex gap-5 p-5", coverUrl ? "items-end justify-between" : "aspect-[5/4] flex-col justify-between")}>
          <span className="min-w-0">
            <Heading className={cn("display text-balance break-words", coverUrl ? "text-[1.9rem] leading-[0.98] sm:text-[2.1rem]" : long ? "text-[3rem] leading-[0.9] sm:text-[4.1rem]" : "text-[3.8rem] leading-[0.86] tracking-[-0.06em] sm:text-[5.2rem]")}>{title}</Heading>
            <span className="mt-2 block font-semibold">{[money, `serves ${dish.servings}`].filter(Boolean).join(", ")}</span>
          </span>
          {totalMinutes ? <BigMinutes minutes={totalMinutes} className={coverUrl ? "text-right" : undefined} /> : null}
        </span>
      </span>
    );
  }
  return (
    <span style={packetStyle(title, slug)} className={cn("packet flex aspect-[4/5] flex-col", className)}>
      {photo}
      <span className={cn("flex flex-col justify-between gap-1.5 p-3", !coverUrl && "flex-1")}>
        <Heading className={cn("display text-balance break-words", coverUrl ? "line-clamp-2 text-[1.12rem] leading-[1.08]" : long ? "text-[1.45rem] leading-[0.95]" : "text-[1.9rem] leading-[0.9] tracking-[-0.055em]")}>{title}</Heading>
        <span className="text-sm leading-tight font-semibold">{[formatMinutes(totalMinutes), dish.costPerServing ? rupees(dish.costPerServing) : null].filter(Boolean).join(", ")}</span>
      </span>
    </span>
  );
}
