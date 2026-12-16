import Link from "next/link";

import type { CookLog } from "@/lib/types";
import { whenInWords } from "@/lib/format";
import { tiltFor } from "@/lib/tilt";
import { cn } from "@/lib/cn";

/** A cook's "I made this" posts, pinned up: their photo or a handwritten note, and whose recipe it was. */
export function CookLogWall({ logs }: { logs: CookLog[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-7 sm:gap-x-6 md:grid-cols-3 2xl:grid-cols-4">
      {logs.map((l) => (
        <li key={l.id}>
          <Link
            href={`/r/${l.recipe.slug}#comments`}
            className={cn("post group block h-full p-2", !l.photoUrl && "ruled pt-3 pl-9")}
            style={{ "--tilt": tiltFor(l.id, 1.5) } as React.CSSProperties}
          >
            {l.photoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={l.photoUrl} alt="" className="aspect-square w-full rounded-[2px] bg-wash object-cover" loading="lazy" />
            ) : null}
            <div className={l.photoUrl ? "px-1.5 pt-2.5 pb-1" : "pr-2 pb-1"}>
              <p className="display text-[1.1rem] leading-[1.6rem] group-hover:underline">{l.recipe.title}</p>
              {l.note ? <p className="font-hand line-clamp-6 text-[1.05rem] leading-[1.6rem] text-ink-2">{l.note}</p> : null}
              <p className="text-xs leading-[1.6rem] text-ink-3">{whenInWords(l.createdAt)}</p>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}
