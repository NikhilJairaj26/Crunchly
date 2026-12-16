import { z } from "zod";

import { adminRoute, readJson } from "@/lib/api/handler";
import { act } from "@/lib/services/admin";

const target = z.object({ type: z.enum(["recipe", "comment", "user", "question", "answer", "conversation"]), id: z.string().min(1).max(64) });
const body = z.object({
  action: z.enum(["dismiss", "hide", "unhide", "delete", "ban", "unban", "feature", "unfeature", "make_admin", "remove_admin", "reset_onboarding"]),
  target,
  about: target.optional(),
});

export const POST = adminRoute(async ({ req, viewer }) => act(viewer.id, await readJson(req, body)));
