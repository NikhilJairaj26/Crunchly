import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";
import { Button } from "@/components/ui/button";

export default function VerificationError() {
  return (
    <AuthCard>
      <div className="text-center">
        <div className="mb-6 text-6xl">
          ⚠️
        </div>

        <h1 className="mb-4 text-3xl font-bold">
          Verification Failed
        </h1>

        <p className="mb-8 text-muted-foreground">
          This verification link may have expired,
          already been used, or is invalid.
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