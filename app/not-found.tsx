import Link from "next/link";

import { buttonClass } from "@/components/ui/button";
import { LogoMark } from "@/components/shell/logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <LogoMark className="size-14" />
      <h1 className="display mt-6 text-[3.5rem] leading-none">Nothing on this plate.</h1>
      <p className="mt-4 max-w-sm text-ink-2">The page you&apos;re after was moved, deleted, or never existed.</p>
      <Link href="/" className={buttonClass("primary", "lg", "mt-8")}>
        Back to the feed
      </Link>
    </main>
  );
}
