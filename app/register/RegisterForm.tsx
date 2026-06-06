"use client";

import { useState } from "react";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function RegisterForm() {
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] =
    useState("");

  const [showPassword, setShowPassword] =
    useState(false);

  const [
    showConfirmPassword,
    setShowConfirmPassword,
  ] = useState(false);

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState(false);

  function getPasswordStrength() {
    if (!password) return "";

    if (password.length < 8) {
      return "Weak password";
    }

    if (password.length < 12) {
      return "Good password";
    }

    return "Strong password";
  }

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(
        "/api/auth/register",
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
            username: username.trim(),
            password,
          }),
        }
      );

      const data =
        await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            "Registration failed"
        );
      }

      setSuccess(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  if (success) {
    return (
      <div className="bg-white rounded-3xl p-10">
        <div className="text-center">
          <div className="text-6xl mb-6">
            📧
          </div>

          <h1 className="text-4xl font-bold mb-4">
            Check Your Email
          </h1>

          <p className="text-gray-600">
            We sent a verification link to
          </p>

          <p className="font-semibold text-lg mt-2">
            {email}
          </p>

          <p className="text-gray-500 mt-6">
            Verify your email address
            before logging in.
          </p>

          <Link
            href="/login"
            className="
              inline-flex
              items-center
              justify-center
              mt-8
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
      </div>
    );
  }

  return (
    <div className="bg-white rounded-3xl p-8">
      <div className="mb-10 text-center">
        <h1 className="text-5xl font-bold tracking-tight">
          Join CrunchLy
        </h1>

        <p className="text-gray-500 mt-3">
          Discover recipes. Share creations.
        </p>
      </div>

      <button
        type="button"
        onClick={() =>
          signIn("google", {
            callbackUrl: "/dashboard",
          })
        }
        className="
          w-full
          border
          border-gray-200
          rounded-xl
          py-3
          font-medium
          hover:bg-gray-50
          transition
        "
      >
        Continue with Google
      </button>

      <div className="relative my-8">
        <div className="border-t" />

        <span
          className="
            absolute
            left-1/2
            -translate-x-1/2
            -top-3
            bg-white
            px-3
            text-sm
            text-gray-500
          "
        >
          OR
        </span>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div>
          <label className="block text-sm font-medium mb-2">
            Email
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(e.target.value)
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
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Username
          </label>

          <input
            type="text"
            value={username}
            onChange={(e) =>
              setUsername(
                e.target.value
              )
            }
            placeholder="username"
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
            required
          />

          <p className="text-xs text-gray-500 mt-2">
            Letters, numbers and
            underscores only.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Password
          </label>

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
              placeholder="Minimum 8 characters"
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

          {password && (
            <p className="text-xs text-gray-500 mt-2">
              {getPasswordStrength()}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Confirm Password
          </label>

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
              placeholder="Confirm password"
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
              <p className="text-sm text-green-600 mt-2">
                Passwords match
              </p>
            )}

          {confirmPassword &&
            password !==
              confirmPassword && (
              <p className="text-sm text-red-500 mt-2">
                Passwords do not match
              </p>
            )}
        </div>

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
          type="submit"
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
            ? "Creating Account..."
            : "Create Account"}
        </button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-sm text-gray-500">
          By creating an account you
          agree to our Terms of Service
          and Privacy Policy.
        </p>
      </div>

      <div className="mt-8 text-center">
        <p className="text-gray-600">
          Already have an account?
        </p>

        <Link
          href="/login"
          className="
            text-amber-600
            hover:text-amber-700
            font-medium
          "
        >
          Login
        </Link>
      </div>
    </div>
  );
}