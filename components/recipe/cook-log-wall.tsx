import Image from "next/image";
import Link from "next/link";

import type { CookLog } from "@/lib/types";
import { whenInWords } from "@/lib/format";
import { MadeItTag } from "./made-it-tag";
import { packetStyle } from "./packet";

/** A cook's "I made this" notes: the plate, how it went, and whose recipe it was. */
export function CookLogWall({ logs }: { logs: CookLog[] }) {
  return (
    <ul className="divide-y divide-line">
      {logs.map((l) => {
        const src = l.photoUrl ?? l.recipe.coverUrl;
        return (
          <li key={l.id}>
            <Link href={`/r/${l.recipe.slug}#comments`} prefetch={false} className="group flex gap-4 py-4 sm:gap-5" style={packetStyle(l.recipe.title, l.recipe.slug)}>
              <span className="block size-20 shrink-0 rounded-full bg-[var(--c)] p-1 sm:size-24">
                <span className="relative block h-full overflow-hidden rounded-full border-2 border-counter">{src ? <Image src={src} alt="" fill sizes="6rem" className="object-cover" /> : null}</span>
              </span>
              <span className="min-w-0 flex-1 self-center">
                <span className="display block text-xl leading-tight group-hover:underline">{l.recipe.title}</span>
                {l.note ? <span className="mt-1 line-clamp-4 block text-pretty">{l.note}</span> : null}
                <span className="mt-1.5 flex items-center gap-2 text-sm text-ink-2">
                  <MadeItTag /> {whenInWords(l.createdAt)}
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
