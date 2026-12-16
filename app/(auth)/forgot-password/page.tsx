import type { Metadata } from "next";
import Link from "next/link";

import { ForgotForm } from "@/components/auth/forms";
import { buttonClass } from "@/components/ui/button";
import { env } from "@/lib/env";

export const metadata: Metadata = { title: "Reset password" };

export default function ForgotPasswordPage() {
  if (!env.resendKey) {
    // Reset links go out by email; until a mail service is set up there's no safe way to send one.
    return (
      <div>
        <h1 className="display text-4xl">Forgot your password?</h1>
        <p className="mt-3 max-w-sm text-ink-2">
          Password resets go out by email, and email isn&apos;t switched on for CrunchLy yet. If you signed up with Google, log in with
          Google instead.
        </p>
        <Link href="/login" className={buttonClass("primary", "lg", "mt-8")}>
          Back to log in
        </Link>
      </div>
    );
  }
  return <ForgotForm />;
}
