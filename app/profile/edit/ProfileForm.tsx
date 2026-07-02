"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import GeneralSettingsTab from "@/components/profile/settings/GeneralSettingsTab";
import EmailSettingsTab from "@/components/profile/settings/EmailSettingsTab";
import PasswordSettingsTab from "@/components/profile/settings/PasswordSettingsTab";

type ProfileFormProps = {
  username: string;
  initialEmail: string;

  initialBio: string;
  initialAvatarUrl: string;

  initialDisplayName: string;
  initialLocation: string;

  initialWebsite: string;
  initialInstagramUrl: string;
  initialYoutubeUrl: string;
  initialTiktokUrl: string;
};

export default function ProfileForm({
  username: initialUsername,
  initialEmail,

  initialBio,
  initialAvatarUrl,

  initialDisplayName,
  initialLocation,

  initialWebsite,
  initialInstagramUrl,
  initialYoutubeUrl,
  initialTiktokUrl,
}: ProfileFormProps) {
  const router = useRouter();

  const [username] =
    useState(initialUsername);

  const [email, setEmail] =
    useState(initialEmail);

  const [bio, setBio] =
    useState(initialBio);

  const [displayName, setDisplayName] =
    useState(initialDisplayName);

  const [location, setLocation] =
    useState(initialLocation);

  const [website, setWebsite] =
    useState(initialWebsite);

  const [instagramUrl, setInstagramUrl] =
    useState(initialInstagramUrl);

  const [youtubeUrl, setYoutubeUrl] =
    useState(initialYoutubeUrl);

  const [tiktokUrl, setTiktokUrl] =
    useState(initialTiktokUrl);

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
          "Verification email sent"
        );
      }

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

            displayName,
            location,

            website,
            instagramUrl,
            youtubeUrl,
            tiktokUrl,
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
      className="space-y-8"
    >
      <div className="flex flex-col items-center gap-4">
        {previewUrl ? (
          <Image
            src={previewUrl}
            alt="Avatar"
            width={140}
            height={140}
            className="
              rounded-full
              object-cover
              border
            "
          />
        ) : (
          <div
            className="
              w-[140px]
              h-[140px]
              rounded-full
              border
              flex
              items-center
              justify-center
              text-4xl
              font-bold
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

      <GeneralSettingsTab
        displayName={displayName}
        setDisplayName={
          setDisplayName
        }
        location={location}
        setLocation={setLocation}
        website={website}
        setWebsite={setWebsite}
        instagramUrl={instagramUrl}
        setInstagramUrl={
          setInstagramUrl
        }
        youtubeUrl={youtubeUrl}
        setYoutubeUrl={
          setYoutubeUrl
        }
        tiktokUrl={tiktokUrl}
        setTiktokUrl={
          setTiktokUrl
        }
        bio={bio}
        setBio={setBio}
      />

      <EmailSettingsTab
        email={email}
        setEmail={setEmail}
      />

      <PasswordSettingsTab
        currentPassword={
          currentPassword
        }
        setCurrentPassword={
          setCurrentPassword
        }
        newPassword={newPassword}
        setNewPassword={
          setNewPassword
        }
        confirmPassword={
          confirmPassword
        }
        setConfirmPassword={
          setConfirmPassword
        }
      />

      <Button
        type="submit"
        disabled={loading}
        className="w-full"
      >
        {loading
          ? "Saving..."
          : "Save Changes"}
      </Button>
    </form>
  );
}

