"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";

export default function VerifyEmailContent() {
  const searchParams = useSearchParams();

  const token = searchParams.get("token");

  const [status, setStatus] = useState<
    "loading" | "success" | "error"
  >("loading");

  useEffect(() => {
    async function verify() {
      try {
        const response = await fetch(
          "/api/auth/verify-email",
          {
            method: "POST",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              token,
            }),
          }
        );

        if (!response.ok) {
          setStatus("error");
          return;
        }

        setStatus("success");
      } catch {
        setStatus("error");
      }
    }

    if (token) {
      verify();
    }
  }, [token]);

  if (!token) {
    return (
      <div className="max-w-xl mx-auto py-24 px-6 text-center">
        <h1 className="text-3xl font-bold text-red-600">
          Verification Failed
        </h1>

        <p className="mt-4">
          Invalid verification link.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto py-24 px-6 text-center">
      {status === "loading" && (
        <>
          <h1 className="text-3xl font-bold">
            Verifying Email...
          </h1>
        </>
      )}

      {status === "success" && (
        <>
          <h1 className="text-3xl font-bold text-green-600">
            Email Verified
          </h1>

          <p className="mt-4">
            Your account has been verified.
          </p>

          <Link
            href="/login"
            className="inline-block mt-6 bg-amber-600 text-white px-6 py-3 rounded"
          >
            Login
          </Link>
        </>
      )}

      {status === "error" && (
        <>
          <h1 className="text-3xl font-bold text-red-600">
            Verification Failed
          </h1>

          <p className="mt-4">
            Invalid or expired token.
          </p>
        </>
      )}
    </div>
  );
}