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
              "Content-Type": "application/json",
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

  return (
    <div className="min-h-screen flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-white rounded-3xl p-10 shadow-sm">
        {!token && (
          <div className="text-center">
            <div className="text-6xl mb-6">
              ⚠️
            </div>

            <h1 className="text-4xl font-bold mb-4">
              Verification Failed
            </h1>

            <p className="text-gray-600 mb-8">
              Invalid verification link.
            </p>

            <Link
              href="/register"
              className="
                inline-flex
                items-center
                justify-center
                bg-amber-600
                hover:bg-amber-700
                text-white
                px-6
                py-3
                rounded-xl
                transition
              "
            >
              Back To Register
            </Link>
          </div>
        )}

        {token && status === "loading" && (
          <div className="text-center">
            <div className="text-6xl mb-6">
              🍜
            </div>

            <h1 className="text-4xl font-bold mb-4">
              Verifying Email
            </h1>

            <p className="text-gray-600">
              We&apos;ve confirming your email
              address...
            </p>
          </div>
        )}

        {token && status === "success" && (
          <div className="text-center">
            <div className="text-6xl mb-6">
              ✅
            </div>

            <h1 className="text-4xl font-bold mb-4">
              Email Verified
            </h1>

            <p className="text-gray-600">
              Welcome to CrunchLy.
            </p>

            <p className="text-gray-500 mt-2 mb-8">
              Your account is now active and
              ready to use.
            </p>

            <Link
              href="/login"
              className="
                inline-flex
                items-center
                justify-center
                bg-amber-600
                hover:bg-amber-700
                text-white
                px-8
                py-3
                rounded-xl
                transition
              "
            >
              Go To Login
            </Link>
          </div>
        )}

        {token && status === "error" && (
          <div className="text-center">
            <div className="text-6xl mb-6">
              ⚠️
            </div>

            <h1 className="text-4xl font-bold mb-4">
              Verification Failed
            </h1>

            <p className="text-gray-600 mb-8">
              This verification link may have
              expired or already been used.
            </p>

            <div className="flex flex-col gap-3">
              <Link
                href="/register"
                className="
                  bg-amber-600
                  hover:bg-amber-700
                  text-white
                  py-3
                  rounded-xl
                  transition
                "
              >
                Back To Register
              </Link>

              <Link
                href="/login"
                className="
                  border
                  hover:bg-gray-50
                  py-3
                  rounded-xl
                  transition
                "
              >
                Back To Login
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}