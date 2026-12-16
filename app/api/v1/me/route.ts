import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { profileInput } from "@/lib/validation";
import { getProfile, updateProfile } from "@/lib/services/users";
import { unreadCount } from "@/lib/services/notifications";

export const GET = authedRoute(async ({ viewer }) => {
  const [profile, unread] = await Promise.all([
    getProfile(viewer.username ?? "", viewer.id),
    unreadCount(viewer.id),
  ]);
  return { profile, unreadNotifications: unread };
});

export const PATCH = authedRoute(
  async ({ req, viewer }) => {
    const input = await readJson(req, profileInput);
    await updateProfile(viewer.id, input);
    return getProfile(viewer.username ?? "", viewer.id);
  },
  { limit: limits.write },
);
