"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ResetPasswordPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const token = searchParams.get("token");

  const [password, setPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [success, setSuccess] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    if (password !== confirmPassword) {
      alert("Passwords do not match");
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

      if (!response.ok) {
        const data =
          await response.json();

        alert(
          data.error ??
            "Password reset failed"
        );

        return;
      }

      setSuccess(true);

      setTimeout(() => {
        router.push("/login");
      }, 2500);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto py-20 px-6 text-center">
        <h1 className="text-3xl font-bold text-green-600">
          Password Updated
        </h1>

        <p className="mt-4">
          Redirecting to login...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto py-20 px-6">
      <h1 className="text-4xl font-bold mb-2">
        Reset Password
      </h1>

      <p className="text-gray-500 mb-8">
        Choose a new password.
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <input
          type="password"
          required
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          placeholder="New Password"
          className="w-full border rounded-xl p-3"
        />

        <input
          type="password"
          required
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(
              e.target.value
            )
          }
          placeholder="Confirm Password"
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
            ? "Updating..."
            : "Update Password"}
        </button>
      </form>
    </div>
  );
}