import { cn } from "@/lib/cn";

export function MadeBy({ className }: { className?: string }) {
  return (
    <p className={cn("text-xs text-ink-3", className)}>
      Made by{" "}
      <a
        href="https://blumesocial.in"
        target="_blank"
        rel="noopener"
        className="font-semibold text-ink-2 underline decoration-line underline-offset-4 hover:text-ink hover:decoration-ink"
      >
        Blume Social
      </a>
    </p>
  );
}
