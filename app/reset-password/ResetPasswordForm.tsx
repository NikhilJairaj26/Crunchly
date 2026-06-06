"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";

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

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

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
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
        <div className="bg-white rounded-3xl p-10 shadow-sm text-center max-w-md w-full">
          <div className="text-6xl mb-4">
            ✅
          </div>

          <h1 className="text-3xl font-bold text-green-600">
            Password Updated
          </h1>

          <p className="mt-4 text-gray-500">
            Redirecting to login...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-6">
      <div className="bg-white rounded-3xl p-8 shadow-sm w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-5xl mb-4">
            🔑
          </div>

          <h1 className="text-4xl font-bold">
            Reset Password
          </h1>

          <p className="text-gray-500 mt-3">
            Choose a new secure
            password.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-4"
        >
          <div className="relative">
            <input
              type={
                showPassword
                  ? "text"
                  : "password"
              }
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              placeholder="New Password"
              className="
                w-full
                border
                rounded-xl
                px-4
                py-3
                pr-20
                focus:outline-none
                focus:ring-2
                focus:ring-amber-500
              "
              required
            />

            <button
              type="button"
              onClick={() =>
                setShowPassword(
                  !showPassword
                )
              }
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-sm
                text-gray-500
              "
            >
              {showPassword
                ? "Hide"
                : "Show"}
            </button>
          </div>

          <div className="relative">
            <input
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              value={confirmPassword}
              onChange={(e) =>
                setConfirmPassword(
                  e.target.value
                )
              }
              placeholder="Confirm Password"
              className="
                w-full
                border
                rounded-xl
                px-4
                py-3
                pr-20
                focus:outline-none
                focus:ring-2
                focus:ring-amber-500
              "
              required
            />

            <button
              type="button"
              onClick={() =>
                setShowConfirmPassword(
                  !showConfirmPassword
                )
              }
              className="
                absolute
                right-3
                top-1/2
                -translate-y-1/2
                text-sm
                text-gray-500
              "
            >
              {showConfirmPassword
                ? "Hide"
                : "Show"}
            </button>
          </div>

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
                bg-red-50
                border
                border-red-200
                text-red-600
                rounded-xl
                p-3
                text-sm
              "
            >
              {error}
            </div>
          )}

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
              ? "Updating..."
              : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}