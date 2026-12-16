import { CookingPot } from "@phosphor-icons/react/dist/ssr";

import { cn } from "@/lib/cn";

/** On notes from people who actually cooked it. */
export function MadeItTag({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-md bg-haldi px-1.5 py-0.5 text-xs font-bold text-haldi-ink", className)}>
      <CookingPot size={14} weight="fill" aria-hidden />
      Made it
    </span>
  );
}
