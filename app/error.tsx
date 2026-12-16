"use client";

import { Button } from "@/components/ui/button";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="flex min-h-[60dvh] flex-col items-center justify-center px-6 text-center">
      <h1 className="display text-[3rem] leading-none">Something burnt.</h1>
      <p className="mt-4 max-w-sm text-ink-2">That page didn&apos;t load. It&apos;s usually a blip, so try again.</p>
      <Button size="lg" className="mt-8" onClick={reset}>
        Try again
      </Button>
    </main>
  );
}
