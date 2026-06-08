"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { signOut } from "next-auth/react";
import { toast } from "sonner";

export default function DeleteAccountPage() {
  const router = useRouter();

  const [password, setPassword] =
    useState("");

  const [confirmText, setConfirmText] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  async function handleDelete() {
    if (confirmText !== "DELETE") {
      toast.error(
        'Type "DELETE" to continue'
      );

      return;
    }

    setLoading(true);

    try {
      const response =
        await fetch(
          "/api/profile/delete",
          {
            method: "DELETE",
            headers: {
              "Content-Type":
                "application/json",
            },
            body: JSON.stringify({
              password,
            }),
          }
        );

      const data =
        await response.json();

      if (!response.ok) {
        toast.error(
          data.error ??
            "Failed to delete account"
        );

        setLoading(false);
        return;
      }

      toast.success(
        "Account deleted successfully"
      );

      await signOut({
        redirect: false,
      });

      router.push("/");
      router.refresh();
    } catch (error) {
      console.error(error);

      toast.error(
        "Something went wrong"
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12">
      <div
        className="
          bg-white
          border
          border-red-200
          rounded-3xl
          p-8
        "
      >
        <h1
          className="
            text-4xl
            font-bold
            text-red-600
            mb-4
          "
        >
          Delete Account
        </h1>

        <p
          className="
            text-gray-600
            mb-8
          "
        >
          This action cannot be undone.
          All recipes, comments, likes,
          saved recipes, followers,
          following relationships and
          account data will be permanently
          removed.
        </p>

        <div className="space-y-6">
          <div>
            <label
              className="
                block
                font-medium
                mb-2
              "
            >
              Password
            </label>

            <input
              type="password"
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              placeholder="Enter your password"
              className="
                w-full
                border
                rounded-2xl
                p-4
              "
            />
          </div>

          <div>
            <label
              className="
                block
                font-medium
                mb-2
              "
            >
              Confirmation
            </label>

            <input
              value={confirmText}
              onChange={(e) =>
                setConfirmText(
                  e.target.value
                )
              }
              placeholder='Type "DELETE"'
              className="
                w-full
                border
                rounded-2xl
                p-4
              "
            />
          </div>

          <div
            className="
              bg-red-50
              border
              border-red-200
              rounded-2xl
              p-4
            "
          >
            <p
              className="
                text-red-700
                text-sm
              "
            >
              Warning: This will
              permanently delete your
              CrunchLy account and all
              associated data.
            </p>
          </div>

          <button
            onClick={handleDelete}
            disabled={loading}
            className="
              w-full
              bg-red-600
              hover:bg-red-700
              text-white
              py-4
              rounded-2xl
              font-medium
              transition
              disabled:opacity-50
            "
          >
            {loading
              ? "Deleting..."
              : "Delete My Account"}
          </button>
        </div>
      </div>
    </div>
  );
}