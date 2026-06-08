"use client";

import { useState } from "react";
import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { PasswordInput } from "@/components/auth/PasswordInput";
import { AuthSuccess } from "@/components/auth/AuthSuccess";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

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
      setError(
        "Passwords do not match"
      );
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
            username:
              username.trim(),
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
      <AuthCard>
        <AuthSuccess
          icon="📧"
          title="Check Your Email"
          description={`We sent a verification link to ${email}. Verify your email address before logging in.`}
          buttonText="Go To Login"
          buttonHref="/login"
        />
      </AuthCard>
    );
  }

  return (
    <AuthCard>
      <AuthHeader
        title="Join CrunchLy"
        description="Discover recipes. Share creations."
      />

      <GoogleAuthButton />

      <AuthDivider />

      <form
        onSubmit={handleSubmit}
        className="space-y-5"
      >
        <div>
          <label className="block text-sm font-medium mb-2">
            Email
          </label>

          <Input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            placeholder="you@example.com"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Username
          </label>

          <Input
            type="text"
            value={username}
            onChange={(e) =>
              setUsername(
                e.target.value
              )
            }
            placeholder="username"
            required
          />

          <p className="mt-2 text-xs text-muted-foreground">
            Letters, numbers and
            underscores only.
          </p>
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Password
          </label>

          <PasswordInput
            value={password}
            onChange={(e) =>
              setPassword(
                e.target.value
              )
            }
            placeholder="Minimum 8 characters"
            required
          />

          {password && (
            <p className="mt-2 text-xs text-muted-foreground">
              {getPasswordStrength()}
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-2">
            Confirm Password
          </label>

          <PasswordInput
            value={confirmPassword}
            onChange={(e) =>
              setConfirmPassword(
                e.target.value
              )
            }
            placeholder="Confirm password"
            required
          />

          {confirmPassword &&
            password ===
              confirmPassword && (
              <p className="mt-2 text-sm text-green-600">
                Passwords match
              </p>
            )}

          {confirmPassword &&
            password !==
              confirmPassword && (
              <p className="mt-2 text-sm text-red-500">
                Passwords do not match
              </p>
            )}
        </div>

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
            ? "Creating Account..."
            : "Create Account"}
        </Button>
      </form>

      <div className="mt-8 text-center">
        <p className="text-sm text-muted-foreground">
          By creating an account you
          agree to our Terms of Service
          and Privacy Policy.
        </p>
      </div>

      <div className="mt-8 text-center">
        <p className="text-muted-foreground">
          Already have an account?
        </p>

        <Link
          href="/login"
          className="
            font-medium
            text-amber-600
            hover:text-amber-700
          "
        >
          Login
        </Link>
      </div>
    </AuthCard>
  );
}