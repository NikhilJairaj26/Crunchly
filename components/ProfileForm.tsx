"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ProfileForm() {
  const router = useRouter();

  const [bio, setBio] = useState("");
  const [avatar, setAvatar] =
    useState<File | null>(null);

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setLoading(true);

    try {
      let avatarUrl: string | null = null;

      if (avatar) {
        const formData = new FormData();

        formData.append("file", avatar);

        const uploadResponse = await fetch(
          "/api/upload",
          {
            method: "POST",
            body: formData,
          }
        );

        const uploadData =
          await uploadResponse.json();

        if (!uploadResponse.ok) {
          alert(
            uploadData.error ||
              "Upload failed"
          );

          return;
        }

        avatarUrl =
          uploadData.imageUrl;
      }

      const response = await fetch(
        "/api/profile",
        {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            bio,
            avatarUrl,
          }),
        }
      );

      if (!response.ok) {
        throw new Error(
          "Failed to update profile"
        );
      }

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <textarea
        value={bio}
        onChange={(e) =>
          setBio(e.target.value)
        }
        placeholder="Tell people about yourself..."
        className="border rounded p-3 w-full"
        rows={4}
      />

      <input
        type="file"
        accept="image/*"
        onChange={(e) =>
          setAvatar(
            e.target.files?.[0] || null
          )
        }
      />

      <button
        type="submit"
        disabled={loading}
        className="border px-4 py-2 rounded"
      >
        {loading
          ? "Saving..."
          : "Save Profile"}
      </button>
    </form>
  );
}