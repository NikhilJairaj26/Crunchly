"use client";

import { useState } from "react";
import Link from "next/link";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setLoading(true);

    try {
      await fetch(
        "/api/auth/forgot-password",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            email:
              email.trim().toLowerCase(),
          }),
        }
      );

      setSubmitted(true);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 shadow-sm">
        {!submitted ? (
          <>
            <div className="text-center mb-8">
              <div className="text-5xl mb-4">
                🔐
              </div>

              <h1 className="text-4xl font-bold">
                Forgot Password
              </h1>

              <p className="text-gray-500 mt-3">
                Enter your email and
                we&apos;ll send you a
                password reset link.
              </p>
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-4"
            >
              <input
                type="email"
                required
                value={email}
                onChange={(e) =>
                  setEmail(
                    e.target.value
                  )
                }
                placeholder="you@example.com"
                className="
                  w-full
                  border
                  rounded-xl
                  px-4
                  py-3
                  focus:outline-none
                  focus:ring-2
                  focus:ring-amber-500
                "
              />

              <button
                disabled={loading}
                className="
                  w-full
                  bg-amber-600
                  hover:bg-amber-700
                  text-white
                  py-3
                  rounded-xl
                  transition
                  disabled:opacity-50
                "
              >
                {loading
                  ? "Sending..."
                  : "Send Reset Link"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <Link
                href="/login"
                className="
                  text-amber-600
                  hover:text-amber-700
                  font-medium
                "
              >
                Back to Login
              </Link>
            </div>
          </>
        ) : (
          <div className="text-center">
            <div className="text-6xl mb-4">
              📧
            </div>

            <h2 className="text-3xl font-bold">
              Check Your Email
            </h2>

            <p className="text-gray-500 mt-4">
              If an account exists for
              this email, we&apos;ve sent a
              password reset link.
            </p>

            <Link
              href="/login"
              className="
                inline-flex
                mt-8
                bg-amber-600
                hover:bg-amber-700
                text-white
                px-6
                py-3
                rounded-xl
                transition
              "
            >
              Return to Login
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}