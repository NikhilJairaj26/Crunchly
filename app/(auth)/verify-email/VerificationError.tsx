import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";

import { Button } from "@/components/ui/button";

export default function VerificationError() {
  return (
    <AuthCard>
      <div className="text-center">
        <div className="text-6xl mb-6">
          ⚠️
        </div>

        <h1 className="text-3xl font-bold mb-4">
          Verification Failed
        </h1>

        <p className="text-muted-foreground mb-8">
          This verification link may
          have expired or already been
          used.
        </p>

        <div className="flex flex-col gap-3">
          <Button asChild>
            <Link href="/register">
              Back To Register
            </Link>
          </Button>

          <Button
            asChild
            variant="outline"
          >
            <Link href="/login">
              Back To Login
            </Link>
          </Button>
        </div>
      </div>
    </AuthCard>
  );
}