"use client";

import { useState } from "react";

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
            email,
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
    <div className="max-w-md mx-auto py-20 px-6">
      <h1 className="text-4xl font-bold mb-2">
        Forgot Password
      </h1>

      <p className="text-gray-500 mb-8">
        Enter your email and we&apos;ll send a reset link.
      </p>

      {submitted ? (
        <div className="border rounded-2xl p-6">
          If an account exists with that email,
          a reset link has been sent.
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
            }
            placeholder="Email"
            className="w-full border rounded-xl p-3"
          />

          <button
            disabled={loading}
            className="
              w-full
              bg-amber-600
              text-white
              py-3
              rounded-xl
            "
          >
            {loading
              ? "Sending..."
              : "Send Reset Link"}
          </button>
        </form>
      )}
    </div>
  );
}