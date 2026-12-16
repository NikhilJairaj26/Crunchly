import Image from "next/image";

import { coverFor } from "@/lib/covers";
import { cn } from "@/lib/cn";

type Props = { name: string; username?: string; image?: string | null; size?: number; className?: string };

export function Avatar({ name, username, image, size = 40, className }: Props) {
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");
  const color = coverFor(username || name);
  return (
    <span
      className={cn("relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold", className)}
      style={{ width: size, height: size, background: color.bg, color: color.fg, fontSize: size * 0.38 }}
      aria-hidden={image ? undefined : true}
    >
      {image ? (
        <Image src={image} alt="" fill sizes={`${size}px`} className="object-cover" />
      ) : (
        <span className="display leading-none">{initials || "?"}</span>
      )}
    </span>
  );
}
