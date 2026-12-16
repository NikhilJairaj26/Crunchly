import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

export const metadata: Metadata = { title: "Confirm your email", robots: { index: false } };

type Props = { searchParams: Promise<{ email?: string }> };

export default function CheckEmailPage({ searchParams }: Props) {
  return (
    <>
      <h1 className="display text-4xl">One more step</h1>
      <Suspense fallback={<p className="mt-3 text-ink-2">We sent you a confirmation link.</p>}>
        <Body searchParams={searchParams} />
      </Suspense>
      <Link href="/login" className="mt-8 font-semibold underline underline-offset-4">
        Back to log in
      </Link>
    </>
  );
}

async function Body({ searchParams }: Props) {
  const { email } = await searchParams;
  return (
    <p className="mt-3 text-ink-2">
      We sent a confirmation link to {email ? <b className="font-semibold text-ink">{email.slice(0, 120)}</b> : "your inbox"}. Open it on this device to finish setting up your account.
    </p>
  );
}
