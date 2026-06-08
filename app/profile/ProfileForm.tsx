"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

type ProfileFormProps = {
  username: string;
  initialEmail: string;
  initialBio: string;
  initialAvatarUrl: string;
};

export default function ProfileForm({
  username: initialUsername,
  initialEmail,
  initialBio,
  initialAvatarUrl,
}: ProfileFormProps) {
  const router = useRouter();

  const [username, setUsername] =
    useState(initialUsername);

  const [email, setEmail] =
    useState(initialEmail);

  const [bio, setBio] =
    useState(initialBio);

  const [avatar, setAvatar] =
    useState<File | null>(null);

  const [previewUrl, setPreviewUrl] =
    useState(initialAvatarUrl);

  const [currentPassword, setCurrentPassword] =
    useState("");

  const [newPassword, setNewPassword] =
    useState("");

  const [confirmPassword, setConfirmPassword] =
    useState("");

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

      /*
      ==========================
      Avatar Upload
      ==========================
      */

      if (avatar) {
        const formData =
          new FormData();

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
              "Image upload failed"
          );

          setLoading(false);
          return;
        }

        avatarUrl =
          uploadData.imageUrl;
      }

      /*
      ==========================
      Username
      ==========================
      */

      if (
        username.trim() !==
        initialUsername
      ) {
        const usernameResponse =
          await fetch(
            "/api/profile/username",
            {
              method: "PATCH",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                username,
              }),
            }
          );

        const usernameData =
          await usernameResponse.json();

        if (!usernameResponse.ok) {
          toast.error(
            usernameData.error ??
              "Username update failed"
          );

          setLoading(false);
          return;
        }
      }

      /*
      ==========================
      Email
      ==========================
      */

      if (
        email.trim().toLowerCase() !==
        initialEmail.toLowerCase()
      ) {
        const emailResponse =
          await fetch(
            "/api/profile/email",
            {
              method: "PATCH",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                email,
              }),
            }
          );

        const emailData =
          await emailResponse.json();

        if (!emailResponse.ok) {
          toast.error(
            emailData.error ??
              "Email update failed"
          );

          setLoading(false);
          return;
        }

        toast.success(
          "Verification email sent to your new email address"
        );
      }

      /*
      ==========================
      Bio + Avatar
      ==========================
      */

      const profileResponse =
        await fetch("/api/profile", {
          method: "PATCH",
          headers: {
            "Content-Type":
              "application/json",
          },
          body: JSON.stringify({
            bio,
            avatarUrl,
          }),
        });

      const profileData =
        await profileResponse.json();

      if (!profileResponse.ok) {
        toast.error(
          profileData.error ??
            "Profile update failed"
        );

        setLoading(false);
        return;
      }

      /*
      ==========================
      Password
      ==========================
      */

      if (
        currentPassword &&
        newPassword
      ) {
        if (
          newPassword !==
          confirmPassword
        ) {
          toast.error(
            "Passwords do not match"
          );

          setLoading(false);
          return;
        }

        const passwordResponse =
          await fetch(
            "/api/profile/password",
            {
              method: "PATCH",
              headers: {
                "Content-Type":
                  "application/json",
              },
              body: JSON.stringify({
                currentPassword,
                newPassword,
              }),
            }
          );

        const passwordData =
          await passwordResponse.json();

        if (!passwordResponse.ok) {
          toast.error(
            passwordData.error ??
              "Password update failed"
          );

          setLoading(false);
          return;
        }

        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");

        toast.success(
          "Password updated"
        );
      }

      toast.success(
        "Profile updated successfully"
      );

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
    <form
      onSubmit={handleSubmit}
      className="
        bg-white
        border
        rounded-3xl
        p-8
        space-y-8
      "
    >
      <div>
        <h2 className="text-2xl font-bold">
          Profile Settings
        </h2>

        <p className="text-gray-500 mt-1">
          Manage your CrunchLy account.
        </p>
      </div>

      {/* Avatar */}

      <div className="flex flex-col items-center">
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt="Avatar"
            width={140}
            height={140}
            loading="eager"
            className="
              rounded-full
              object-cover
              border-4
              border-amber-100
            "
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

      {/* Username */}

      <div>
        <label className="block mb-2 font-medium">
          Username
        </label>

        <input
          value={username}
          onChange={(e) =>
            setUsername(
              e.target.value
            )
          }
          className="
            w-full
            border
            rounded-2xl
            p-4
          "
        />
      </div>

      {/* Email */}

      <div>
        <label className="block mb-2 font-medium">
          Email Address
        </label>

        <input
          type="email"
          value={email}
          onChange={(e) =>
            setEmail(
              e.target.value
            )
          }
          className="
            w-full
            border
            rounded-2xl
            p-4
          "
        />
      </div>

      {/* Bio */}

      <div>
        <label className="block mb-2 font-medium">
          Bio
        </label>

        <textarea
          value={bio}
          onChange={(e) =>
            setBio(
              e.target.value
            )
          }
          rows={5}
          maxLength={500}
          className="
            w-full
            border
            rounded-2xl
            p-4
            resize-none
          "
        />

        <p className="text-sm text-gray-500 text-right mt-2">
          {bio.length}/500
        </p>
      </div>

      {/* Password */}

      <div className="space-y-4">
        <h3 className="text-xl font-semibold">
          Change Password
        </h3>

        <input
          type="password"
          placeholder="Current Password"
          value={currentPassword}
          onChange={(e) =>
            setCurrentPassword(
              e.target.value
            )
          }
          className="
            w-full
            border
            rounded-2xl
            p-4
          "
        />

        <input
          type="password"
          placeholder="New Password"
          value={newPassword}
          onChange={(e) =>
            setNewPassword(
              e.target.value
            )
          }
          className="
            w-full
            border
            rounded-2xl
            p-4
          "
        />

        <input
          type="password"
          placeholder="Confirm New Password"
          value={confirmPassword}
          onChange={(e) =>
            setConfirmPassword(
              e.target.value
            )
          }
          className="
            w-full
            border
            rounded-2xl
            p-4
          "
        />
      </div>

      {/* Save */}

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
        "
      >
        {loading
          ? "Saving..."
          : "Save Changes"}
      </button>

      {/* Danger Zone */}

      <div
        className="
          border-t
          pt-8
        "
      >
        <h3 className="text-xl font-bold text-red-600">
          Danger Zone
        </h3>

        <p className="text-gray-600 mt-2 mb-5">
          Permanently delete your account.
        </p>

        <Link
          href="/profile/delete"
          className="
            inline-block
            bg-red-600
            hover:bg-red-700
            text-white
            px-5
            py-3
            rounded-xl
          "
        >
          Delete Account
        </Link>
      </div>
    </form>
  );
}