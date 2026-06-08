"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type ProfileFormProps = {
  username: string;
  initialBio: string;
  initialAvatarUrl: string;
};

export default function ProfileForm({
  username,
  initialBio,
  initialAvatarUrl,
}: ProfileFormProps) {
  const router = useRouter();

  const [bio, setBio] =
    useState(initialBio);

  const [avatar, setAvatar] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState(initialAvatarUrl);

  const [loading, setLoading] =
    useState(false);

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    setLoading(true);

    try {
      let avatarUrl =
        initialAvatarUrl;

      if (avatar) {
        const formData = new FormData();

        formData.append(
          "file",
          avatar
        );

        const uploadResponse =
          await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

        const uploadData =
          await uploadResponse.json();

        if (!uploadResponse.ok) {
          toast.error(
            uploadData.error ??
            "Upload failed"
          );

          setLoading(false);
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
        toast.error(
          "Failed to update profile"
        );

        return;
      }

      toast.success(
        "Profile updated successfully"
      );

      router.refresh();

      setTimeout(() => {
        router.push(
          `/users/${username}`
        );
      }, 1000);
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
    <form
      onSubmit={handleSubmit}
      className="bg-white border rounded-3xl p-8 space-y-6"
    >
      <div className="flex flex-col items-center">
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt="Avatar"
            width={140}
            height={140}
            className="rounded-full object-cover border-4 border-amber-100"
          />
        ) : (
          <div
            className="
              w-[140px]
              h-[140px]
              rounded-full
              bg-amber-100
              flex
              items-center
              justify-center
              text-4xl
              font-bold
              text-amber-700
            "
          >
            {username
              .charAt(0)
              .toUpperCase()}
          </div>
        )}

        <input
          type="file"
          accept="image/*"
          className="mt-4"
          onChange={(e) => {
            const file =
              e.target.files?.[0];

            if (!file) return;

            setAvatar(file);

            setPreviewUrl(
              URL.createObjectURL(file)
            );
          }}
        />
      </div>

      <div>
        <label className="block font-medium mb-2">
          Bio
        </label>

        <textarea
          value={bio}
          onChange={(e) =>
            setBio(e.target.value)
          }
          rows={5}
          placeholder="Tell people about yourself..."
          className="
            w-full
            border
            rounded-2xl
            p-4
            resize-none
          "
        />
        <p className="text-sm text-gray-500 mt-2 text-right">
          {bio.length}/500
        </p>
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
          rounded-2xl
          font-medium
          transition
        "
      >
        {loading
          ? "Saving..."
          : "Save Profile"}
      </button>
    </form>
  );
}