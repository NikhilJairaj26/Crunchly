import { Suspense } from "react";

import ResetPasswordForm from "./ResetPasswordForm";

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="max-w-md mx-auto py-20 px-6">
          Loading...
        </div>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}