import Image from "next/image";

import { coverFor } from "@/lib/covers";
import { cn } from "@/lib/cn";

type Props = {
  slug: string;
  title: string;
  coverUrl: string | null;
  cuisine?: string | null;
  className?: string;
  sizes?: string;
  priority?: boolean;
  /** Large covers set the title bigger, for the recipe page. */
  large?: boolean;
};

/** Size the title to the cover's own width (container query units), longer titles smaller. */
function titleSize(title: string) {
  const n = title.length;
  if (n < 14) return "text-[19cqi] leading-[0.88]";
  if (n < 24) return "text-[15cqi] leading-[0.9]";
  if (n < 36) return "text-[12.5cqi] leading-[0.92]";
  return "text-[10.5cqi] leading-[0.95]";
}

/**
 * A recipe's cover. With no photo, the title itself becomes the cover,
 * set big on a colour picked from the slug.
 */
export function RecipeCover({ slug, title, coverUrl, cuisine, className, sizes, priority, large = false }: Props) {
  if (coverUrl) {
    return (
      <div className={cn("relative overflow-hidden bg-wash", className)}>
        <Image src={coverUrl} alt="" fill sizes={sizes ?? "(min-width: 1024px) 33vw, 50vw"} priority={priority} className="object-cover" />
      </div>
    );
  }
  const c = coverFor(slug);
  return (
    <div className={cn("cover-type @container relative overflow-hidden", className)} style={{ background: c.bg, color: c.fg }} aria-hidden>
      {/* Plate rim: a quiet circle that makes the colour block read as food, not a button. */}
      <span
        className="pointer-events-none absolute -right-[16cqi] -bottom-[16cqi] size-[62cqi] rounded-full border-[4cqi] opacity-15"
        style={{ borderColor: c.fg }}
      />
      <div className="absolute inset-0 flex flex-col justify-between p-[7cqi]">
        <span className={cn("display hyphens-auto break-words", titleSize(title))} lang="en">
          {title}
        </span>
        {cuisine ? <span className={cn("text-[4.6cqi] font-medium opacity-80", large && "text-[3.6cqi]")}>{cuisine}</span> : null}
      </div>
    </div>
  );
}
