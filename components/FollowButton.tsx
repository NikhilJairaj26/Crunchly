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
      className="border rounded px-4 py-2 mt-4"
    >
      {following
        ? "Following"
        : "Follow"}
    </button>
  );
}