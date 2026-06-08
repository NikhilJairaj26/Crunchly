"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import { AuthCard } from "@/components/auth/AuthCard";
import { AuthHeader } from "@/components/auth/AuthHeader";
import { AuthDivider } from "@/components/auth/AuthDivider";
import { GoogleAuthButton } from "@/components/auth/GoogleAuthButton";
import { PasswordInput } from "@/components/auth/PasswordInput";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const [error, setError] =
    useState("");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const result = await signIn(
      "credentials",
      {
        email: email
          .trim()
          .toLowerCase(),
        password,
        redirect: false,
      }
    );

    setLoading(false);

    if (result?.error) {
      switch (result.error) {
        case "CredentialsSignin":
          setError(
            "Invalid email or password."
          );
          break;

        case "OAuthAccountNotLinked":
          setError(
            "This email is already registered using a different sign in method."
          );
          break;

        default:
          setError(result.error);
      }

      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <AuthCard>
      <AuthHeader
        title="Welcome Back"
        description="Login to your CrunchLy account"
      />

      <GoogleAuthButton />

      <AuthDivider />

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <Input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          required
        />

        <PasswordInput
          value={password}
          onChange={(e) =>
            setPassword(
              e.target.value
            )
          }
          placeholder="Password"
          required
        />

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

        <div className="text-right">
          <Link
            href="/forgot-password"
            className="
              text-sm
              text-amber-600
              hover:text-amber-700
            "
          >
            Forgot Password?
          </Link>
        </div>

        <Button
          type="submit"
          disabled={loading}
          className="w-full"
        >
          {loading
            ? "Logging in..."
            : "Login"}
        </Button>
      </form>

      <div className="mt-6 text-center">
        <Link
          href="/register"
          className="
            text-amber-700
            hover:underline
          "
        >
          Don&apos;t have an account?{" "}
          Register
        </Link>
      </div>
    </AuthCard>
  );
}