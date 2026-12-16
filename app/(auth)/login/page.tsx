import type { Metadata } from "next";
import { Suspense } from "react";

import { LoginForm } from "@/components/auth/forms";
import { safeNext } from "@/lib/safe-next";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Log in" };

type Props = { searchParams: Promise<{ next?: string }> };

export default function LoginPage({ searchParams }: Props) {
  return (
    <Suspense fallback={null}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}

async function Form({ searchParams }: Props) {
  const { next } = await searchParams;
  return <LoginForm next={safeNext(next)} google={Boolean(env.google)} />;
}
