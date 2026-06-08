import { Suspense } from "react";

import VerifyEmailContent from "./VerifyEmailContent";

export default function VerifyEmailPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-24">
          Loading...
        </div>
      }
    >
      <VerifyEmailContent />
    </Suspense>
  );
}