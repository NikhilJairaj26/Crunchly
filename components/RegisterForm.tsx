"use client";

import { useState } from "react";
import Link from "next/link";

export default function RegisterForm() {
  const [email, setEmail] =
    useState("");

  const [username, setUsername] =
    useState("");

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

  const [error, setError] =
    useState("");

  const [success, setSuccess] =
    useState(false);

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
            email,
            username,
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
      <div className="bg-white border rounded-3xl shadow-sm p-8">
        <div className="text-center">
          <div className="text-5xl mb-4">
            📧
          </div>

          <h1 className="text-3xl font-bold mb-3">
            Check Your Email
          </h1>

          <p className="text-gray-600">
            Verification email sent to
          </p>

          <p className="font-semibold mt-2 mb-6">
            {email}
          </p>

          <p className="text-gray-500 mb-8">
            Verify your account before
            logging in.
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
              px-6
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
    <div className="bg-white border rounded-3xl shadow-sm p-8">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold">
          Create Account
        </h1>

        <p className="text-gray-500 mt-3">
          Share your taste with the world.
        </p>
      </div>

      <button
        type="button"
        disabled
        className="
          w-full
          border
          rounded-xl
          py-3
          font-medium
          bg-gray-50
          text-gray-400
          cursor-not-allowed
        "
      >
        Continue with Google
        (Coming Soon)
      </button>

      <div className="relative my-6">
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
            3-30 characters. Letters,
            numbers and underscore only.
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

          <p className="text-xs text-gray-500 mt-2">
            Minimum 8 characters.
          </p>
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

      <div className="mt-6 text-center">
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