import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { SignupForm } from "@/components/auth/forms";
import { getSettings } from "@/lib/services/settings";
import { safeNext } from "@/lib/safe-next";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Create an account" };

type Props = { searchParams: Promise<{ next?: string }> };

export default function SignupPage({ searchParams }: Props) {
  return (
    <Suspense fallback={null}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}

async function Form({ searchParams }: Props) {
  const { next } = await searchParams;
  if (!(await getSettings()).signupsOpen)
    return (
      <>
        <h1 className="display text-4xl">The table&apos;s full</h1>
        <p className="mt-3 text-ink-2">
          We&apos;re not taking new cooks right now. Try again soon. Been here before?{" "}
          <Link href="/login" className="font-semibold text-ink underline underline-offset-4">
            Log in
          </Link>
        </p>
      </>
    );
  return <SignupForm next={safeNext(next)} google={Boolean(env.google)} />;
}
