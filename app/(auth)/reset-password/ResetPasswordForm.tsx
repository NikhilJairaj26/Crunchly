"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { AuthSuccess } from "@/components/auth/AuthSuccess";
import { PasswordInput } from "@/components/auth/PasswordInput";

import { Button } from "@/components/ui/button";

export default function ResetPasswordForm() {
  const router = useRouter();

  const searchParams =
    useSearchParams();

  const token =
    searchParams.get("token");

  const [password, setPassword] =
    useState("");

  const [
    confirmPassword,
    setConfirmPassword,
  ] = useState("");

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  const [error, setError] =
    useState("");

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError(
        "Passwords do not match"
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/reset-password",
        {
          method: "POST",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            token,
            password,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        setError(
          data.error ||
            "Password reset failed"
        );
        return;
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch {
      setError(
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <AuthCard>
        <AuthSuccess
          icon="✅"
          title="Password Updated"
          description="Your password has been updated successfully. Redirecting to login..."
          buttonText="Go To Login"
          buttonHref="/login"
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthHeader
        title="Reset Password"
        description="Choose a new secure password."
      />

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <PasswordInput
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          placeholder="New Password"
          required
        />

        <PasswordInput
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(
              e.target.value
            )
          }
          placeholder="Confirm Password"
          required
        />

        {confirmPassword &&
          password ===
            confirmPassword && (
            <p className="text-sm text-green-600">
              Passwords match
            </p>
          )}

        {confirmPassword &&
          password !==
            confirmPassword && (
            <p className="text-sm text-red-500">
              Passwords do not match
            </p>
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

        <Button
          type="submit"
          disabled={loading}
          className="w-full"
        >
          {loading
            ? "Updating..."
            : "Update Password"}
        </Button>
      </form>
    </AuthCard>
  );
}