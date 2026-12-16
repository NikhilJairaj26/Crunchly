import type { Metadata } from "next";
import { Suspense } from "react";

import { SignupForm } from "@/components/auth/forms";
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
  return <SignupForm next={safeNext(next)} google={Boolean(env.google)} />;
}
