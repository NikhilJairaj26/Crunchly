"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("Invalid email or password");
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  return (
    <div className="w-full max-w-md bg-white p-8 rounded-2xl shadow">
      <h1 className="text-3xl font-bold mb-2">
        Welcome Back
      </h1>

      <p className="text-gray-500 mb-6">
        Login to your CrunchLy account
      </p>

      <form
        onSubmit={handleSubmit}
        className="space-y-4"
      >
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) =>
            setEmail(e.target.value)
          }
          className="w-full border rounded-lg px-4 py-3"
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) =>
            setPassword(e.target.value)
          }
          className="w-full border rounded-lg px-4 py-3"
          required
        />

        {error && (
          <p className="text-red-500 text-sm">
            {error}
          </p>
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
            rounded-lg
            transition
          "
        >
          {loading ? "Logging in..." : "Login"}
        </button>
      </form>

      <div className="mt-6 text-center">
        <Link
          href="/register"
          className="text-amber-700 hover:underline"
        >
          Don&apos;t have an account? Register
        </Link>
      </div>

      <div className="mt-3 text-center">
        <button
          onClick={() =>
            signIn("google", {
              callbackUrl: "/dashboard",
            })
          }
          className="
            w-full
            border
            rounded-lg
            py-3
            hover:bg-gray-50
            transition
          "
        >
          Continue with Google
        </button>
      </div>

      <div className="mt-4 text-center">
        <Link
          href="/forgot-password"
          className="text-sm text-gray-500 hover:underline"
        >
          Forgot Password?
        </Link>
      </div>
    </div>
  );
}