"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

export default function DeletePage() {
  const [confirm, setConfirm] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  const router = useRouter();

  async function handleDelete() {
    if (confirm !== "DELETE") {
      toast.error(
        "Type DELETE to continue"
      );

      return;
    }

    setLoading(true);

    const response = await fetch(
      "/api/profile/delete",
      {
        method: "DELETE",
      }
    );

    if (!response.ok) {
      toast.error(
        "Failed to delete account"
      );

      return;
    }

    toast.success(
      "Account deleted"
    );

    router.push("/");
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">

      <h1 className="text-4xl font-bold text-red-600 mb-4">
        Delete Account
      </h1>

      <p className="mb-6 text-gray-600">
        This action cannot be undone.
      </p>

      <input
        value={confirm}
        onChange={(e) =>
          setConfirm(e.target.value)
        }
        placeholder="Type DELETE"
        className="
          border
          rounded-xl
          p-3
          w-full
          mb-4
        "
      />

      <button
        onClick={handleDelete}
        disabled={loading}
        className="
          bg-red-600
          hover:bg-red-700
          text-white
          px-5
          py-3
          rounded-xl
        "
      >
        Delete Account
      </button>

    </div>
  );
}