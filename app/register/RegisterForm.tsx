"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { signIn } from "next-auth/react";

export default function RegisterForm() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
    async function handleSubmit(
    e: React.FormEvent<HTMLFormElement>
    ) {
    e.preventDefault();

    setLoading(true);
    setError("");

    try {
        const response = await fetch(
        "/api/auth/register",
        {
            method: "POST",
            headers: {
            "Content-Type": "application/json",
            },
            body: JSON.stringify({
            email,
            username,
            password,
            }),
        }
        );

        const data = await response.json();

        if (!response.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
        }

        // Auto login immediately after successful registration
        await new Promise((resolve) =>
        setTimeout(resolve, 500)
        );

        const loginResult = await signIn("credentials", {
        email,
        password,
        redirect: false,
        });

        console.log(loginResult);

        if (!loginResult || loginResult.error) {
        setError(
            `Account created but auto-login failed: ${
            loginResult?.error ?? "Unknown error"
            }`
        );
        return;
        }

        router.replace("/dashboard");
        router.refresh();

        if (loginResult?.error) {
        setError(
            "Account created but login failed. Please login manually."
        );
        setLoading(false);
        return;
        }

        router.push("/dashboard");
        router.refresh();
    } catch (error) {
        console.error(error);

        setError("Something went wrong");
    } finally {
        setLoading(false);
    }
    }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <input
        value={email}
        onChange={(e) =>
          setEmail(e.target.value)
        }
        placeholder="Email"
        className="w-full border p-3 rounded"
      />

      <input
        value={username}
        onChange={(e) =>
          setUsername(e.target.value)
        }
        placeholder="Username"
        className="w-full border p-3 rounded"
      />

      <input
        type="password"
        value={password}
        onChange={(e) =>
          setPassword(e.target.value)
        }
        placeholder="Password"
        className="w-full border p-3 rounded"
      />

      <button
        disabled={loading}
        className="w-full bg-amber-600 text-white p-3 rounded"
      >
        {loading ? "Creating..." : "Create Account"}
      </button>
    </form>
  );
}