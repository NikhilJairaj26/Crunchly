"use client";

import { useState } from "react";
import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { AuthSuccess } from "@/components/auth/AuthSuccess";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function ForgotPasswordPage() {
  const [email, setEmail] =
    useState("");

  const [loading, setLoading] =
    useState(false);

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
            email: email
              .trim()
              .toLowerCase(),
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

  if (submitted) {
    return (
      <AuthCard>
        <AuthSuccess
          icon="📧"
          title="Check Your Email"
          description="If an account exists for this email, we've sent a password reset link."
          buttonText="Return To Login"
          buttonHref="/login"
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthHeader
        title="Forgot Password"
        description="Enter your email and we'll send you a password reset link."
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <Input
          type="email"
          required
          value={email}
          onChange={(e) =>
            setEmail(
              e.target.value
            )
          }
          placeholder="you@example.com"
        />

        <Button
          type="submit"
          disabled={loading}
          className="w-full"
        >
          {loading
            ? "Sending..."
            : "Send Reset Link"}
        </Button>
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
    </AuthCard>
  );
}