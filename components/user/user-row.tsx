import Link from "next/link";

import type { UserSummary } from "@/lib/types";
import { Avatar } from "@/components/ui/avatar";
import { FollowButton } from "./follow-button";

export function UserRow({
  user,
  following,
  signedIn,
  showFollow = true,
}: {
  user: UserSummary;
  following?: boolean;
  signedIn: boolean;
  showFollow?: boolean;
}) {
  return (
    <div className="flex items-center gap-3">
      <Link href={`/u/${user.username}`} className="flex min-w-0 flex-1 items-center gap-3">
        <Avatar name={user.name} username={user.username} image={user.image} size={44} />
        <span className="min-w-0">
          <span className="block truncate font-semibold">{user.name}</span>
          <span className="block truncate text-sm text-ink-3">@{user.username}</span>
        </span>
      </Link>
      {showFollow ? <FollowButton username={user.username} following={Boolean(following)} signedIn={signedIn} size="sm" /> : null}
    </div>
  );
}
