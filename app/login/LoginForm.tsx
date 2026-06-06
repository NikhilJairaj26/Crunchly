"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  
  const [showPassword, setShowPassword] =
    useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
  ) {
    e.preventDefault();

    setLoading(true);
    setError("");

    const result = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      switch (result.error) {
        case "CredentialsSignin":
          setError("Invalid email or password.");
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
    <div className="bg-white rounded-3xl p-8">
      <h1 className="text-3xl font-bold mb-2">
        Welcome Back
      </h1>

      <p className="text-gray-500 mb-6">
        Login to your CrunchLy account
      </p>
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
      ></form>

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

        <div className="relative">
          <input
            type={
              showPassword
                ? "text"
                : "password"
            }
            placeholder="Password"
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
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
              setShowPassword(!showPassword)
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
    </div>
  );
}