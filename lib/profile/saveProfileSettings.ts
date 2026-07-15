import { updateUsername } from "./updateUsername";
import { updateEmail } from "./updateEmail";
import { updatePassword } from "./updatePassword";
import { updateProfile } from "./updateProfile";
import { uploadAvatar } from "./uploadAvatar";

type SaveProfileSettingsProps = {
  avatar: File | null;
  initialAvatarUrl: string;

  username: string;
  initialUsername: string;

  email: string;
  initialEmail: string;

  bio: string;
  displayName: string;
  location: string;

  website: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;

  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export async function saveProfileSettings({
  avatar,
  initialAvatarUrl,

  username,
  initialUsername,

  email,
  initialEmail,

  bio,
  displayName,
  location,

  website,
  instagramUrl,
  youtubeUrl,
  tiktokUrl,

  currentPassword,
  newPassword,
  confirmPassword,
}: SaveProfileSettingsProps) {
  let avatarUrl = initialAvatarUrl;


  if (avatar) {
    const uploadResult =
      await uploadAvatar(avatar);

    if (!uploadResult.success) {
      throw new Error(
        uploadResult.data.error ??
          "Image upload failed"
      );
    }

    avatarUrl =
      uploadResult.data.imageUrl;
  }


  if (
    username.trim() !==
    initialUsername
  ) {
    const result =
      await updateUsername(username);

    if (!result.success) {
      throw new Error(
        result.data.error ??
          "Username update failed"
      );
    }
  }


  if (
    email.trim().toLowerCase() !==
    initialEmail.toLowerCase()
  ) {
    const result =
      await updateEmail(email);

    if (!result.success) {
      throw new Error(
        result.data.error ??
          "Email update failed"
      );
    }
  }


  const profileResult =
    await updateProfile({
      bio,
      avatarUrl,

      displayName,
      location,

      website,
      instagramUrl,
      youtubeUrl,
      tiktokUrl,
    });


  if (!profileResult.success) {
    throw new Error(
      profileResult.data.error ??
        "Profile update failed"
    );
  }


  if (
    currentPassword &&
    newPassword
  ) {
    if (
      newPassword !==
      confirmPassword
    ) {
      throw new Error(
        "Passwords do not match"
      );
    }


    const passwordResult =
      await updatePassword({
        currentPassword,
        newPassword,
      });


    if (!passwordResult.success) {
      throw new Error(
        passwordResult.data.error ??
          "Password update failed"
      );
    }
  }


  return {
    avatarUrl,
  };
}