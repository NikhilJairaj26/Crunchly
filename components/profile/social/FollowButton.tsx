"use client";

import { useState } from "react";

type Props = {
  username: string;
  isFollowing: boolean;
};

export default function FollowButton({
  username,
  isFollowing,
}: Props) {
  const [following, setFollowing] =
    useState(isFollowing);

  const [loading, setLoading] =
    useState(false);

  async function toggleFollow() {
    if (loading) return;

    setLoading(true);

    try {
      const response = await fetch(
        `/api/users/${username}/follow`,
        {
          method: "POST",
        }
      );

      const data =
        await response.json();

      setFollowing(data.following);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      onClick={toggleFollow}
      disabled={loading}
      className={
        following
          ? `
            bg-slate-100
            text-slate-700
            px-5
            py-2.5
            rounded-full
            font-medium
          `
          : `
            bg-amber-600
            hover:bg-amber-700
            text-white
            px-5
            py-2.5
            rounded-full
            font-medium
          `
      }
    >
      {loading
        ? "..."
        : following
        ? "Following"
        : "Follow"}
    </button>
  );
}