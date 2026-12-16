import type { Metadata } from "next";
import { Suspense } from "react";

import { ResetForm } from "@/components/auth/forms";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false } };

type Props = { searchParams: Promise<{ token?: string; error?: string }> };

export default function ResetPasswordPage({ searchParams }: Props) {
  return (
    <Suspense fallback={null}>
      <Form searchParams={searchParams} />
    </Suspense>
  );
}

async function Form({ searchParams }: Props) {
  const { token, error } = await searchParams;
  return <ResetForm token={token} error={error} />;
}
