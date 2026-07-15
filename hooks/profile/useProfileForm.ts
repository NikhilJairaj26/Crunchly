"use client";

import { useState } from "react";

type Props = {
  username: string;
  email: string;

  bio: string;
  avatarUrl: string;

  displayName: string;
  location: string;

  website: string;
  instagramUrl: string;
  youtubeUrl: string;
  tiktokUrl: string;
};

export function useProfileForm({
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
}: Props) {
  const [username, setUsername] =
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

  const [isLoading, setIsLoading] =
    useState(false);

  return {
    account: {
        username,
        setUsername,

        email,
        setEmail,
    },

    profile: {
        bio,
        setBio,

        displayName,
        setDisplayName,

        location,
        setLocation,

        website,
        setWebsite,

        instagramUrl,
        setInstagramUrl,

        youtubeUrl,
        setYoutubeUrl,

        tiktokUrl,
        setTiktokUrl,
    },

    avatar: {
        avatar,
        setAvatar,

        previewUrl,
        setPreviewUrl,
    },

    password: {
        currentPassword,
        setCurrentPassword,

        newPassword,
        setNewPassword,

        confirmPassword,
        setConfirmPassword,
    },

    status: {
        isLoading,
        setIsLoading,
    },
    };
}