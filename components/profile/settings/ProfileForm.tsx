"use client";

import { saveProfileSettings } from "@/lib/profile/saveProfileSettings";
import { useProfileForm } from "@/hooks/profile/useProfileForm";

import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";

import GeneralSettingsTab from "@/components/profile/settings/sections/ProfileDetailsSection";
import EmailSettingsTab from "@/components/profile/settings/sections/EmailSettingsSection";
import PasswordSettingsTab from "@/components/profile/settings/sections/PasswordSettingsSection";
import ProfileAvatarUpload from "@/components/profile/settings/ProfileAvatarUpload";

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

  const {
    account,
    profile,
    avatar,
    password,
    status,
  } = useProfileForm({
    username: initialUsername,
    email: initialEmail,

    bio: initialBio,
    avatarUrl: initialAvatarUrl,

    displayName: initialDisplayName,
    location: initialLocation,

    website: initialWebsite,
    instagramUrl: initialInstagramUrl,
    youtubeUrl: initialYoutubeUrl,
    tiktokUrl: initialTiktokUrl,
  });

  async function handleSubmit(
    e: React.FormEvent
  ) {
    e.preventDefault();

    status.setIsLoading(true);

    try {
      await saveProfileSettings({
        avatar: avatar.avatar,
        initialAvatarUrl,

        username: account.username,
        initialUsername,

        email: account.email,
        initialEmail,

        bio: profile.bio,
        displayName: profile.displayName,
        location: profile.location,

        website: profile.website,
        instagramUrl: profile.instagramUrl,
        youtubeUrl: profile.youtubeUrl,
        tiktokUrl: profile.tiktokUrl,

        currentPassword:
          password.currentPassword,

        newPassword:
          password.newPassword,

        confirmPassword:
          password.confirmPassword,
      });

      password.setCurrentPassword("");
      password.setNewPassword("");
      password.setConfirmPassword("");

      toast.success(
        "Profile updated successfully"
      );

      router.refresh();
    } catch (error) {
      console.error(error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong"
      );
    } finally {
      status.setIsLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-8"
    >
      <ProfileAvatarUpload
        username={account.username}
        previewUrl={avatar.previewUrl}
        setAvatar={avatar.setAvatar}
        setPreviewUrl={avatar.setPreviewUrl}
      />

      <GeneralSettingsTab
        displayName={
          profile.displayName
        }
        setDisplayName={
          profile.setDisplayName
        }
        location={profile.location}
        setLocation={
          profile.setLocation
        }
        website={profile.website}
        setWebsite={
          profile.setWebsite
        }
        instagramUrl={
          profile.instagramUrl
        }
        setInstagramUrl={
          profile.setInstagramUrl
        }
        youtubeUrl={
          profile.youtubeUrl
        }
        setYoutubeUrl={
          profile.setYoutubeUrl
        }
        tiktokUrl={
          profile.tiktokUrl
        }
        setTiktokUrl={
          profile.setTiktokUrl
        }
        bio={profile.bio}
        setBio={profile.setBio}
      />

      <EmailSettingsTab
        email={account.email}
        setEmail={account.setEmail}
      />

      <PasswordSettingsTab
        currentPassword={
          password.currentPassword
        }
        setCurrentPassword={
          password.setCurrentPassword
        }
        newPassword={
          password.newPassword
        }
        setNewPassword={
          password.setNewPassword
        }
        confirmPassword={
          password.confirmPassword
        }
        setConfirmPassword={
          password.setConfirmPassword
        }
      />

      <Button
        type="submit"
        disabled={status.isLoading}
        className="w-full"
      >
        {status.isLoading
          ? "Saving..."
          : "Save Changes"}
      </Button>
    </form>
  );
}

