"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

interface ResendVerificationButtonProps {
  email: string;
}

export function ResendVerificationButton({
  email,
}: ResendVerificationButtonProps) {
  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  const [error, setError] =
    useState("");

  async function handleResend() {
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      const response = await fetch(
        "/api/auth/resend-verification",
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

      const data =
        await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            "Failed to resend email"
        );
        return;
      }

      setSuccess(true);
    } catch {
      setError(
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-3">
      <Button
        type="button"
        variant="outline"
        onClick={handleResend}
        disabled={loading}
        className="w-full"
      >
        {loading
          ? "Sending..."
          : "Resend Verification Email"}
      </Button>

      {success && (
        <div
          className="
            rounded-lg
            border
            border-green-200
            bg-green-50
            p-3
            text-sm
            text-green-700
          "
        >
          Verification email sent.
          Please check your inbox.
        </div>
      )}

      {error && (
        <div
          className="
            rounded-lg
            border
            border-red-200
            bg-red-50
            p-3
            text-sm
            text-red-600
          "
        >
          {error}
        </div>
      )}
    </div>
  );
}