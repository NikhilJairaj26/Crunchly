"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { api, RequestError } from "@/lib/client/api";

type Props = {
  username: string;
  following: boolean;
  signedIn: boolean;
  size?: "sm" | "md";
  onChange?: (following: boolean, followerCount?: number) => void;
};

export function FollowButton({ username, following: initial, signedIn, size = "md", onChange }: Props) {
  const [following, setFollowing] = useState(initial);
  const [pending, start] = useTransition();
  const router = useRouter();

  function toggle() {
    if (!signedIn) {
      router.push(`/login?next=${encodeURIComponent(window.location.pathname)}`);
      return;
    }
    const next = !following;
    setFollowing(next);
    start(async () => {
      try {
        const res = await api<{ followerCount: number }>(`/users/${username}/follow`, { method: next ? "PUT" : "DELETE" });
        onChange?.(next, res.followerCount);
      } catch (e) {
        setFollowing(!next);
        toast.error(e instanceof RequestError ? e.message : "Couldn't update that.");
      }
    });
  }

  return (
    <Button variant={following ? "outline" : "primary"} size={size} onClick={toggle} disabled={pending} aria-pressed={following}>
      {following ? "Following" : "Follow"}
    </Button>
  );
}
