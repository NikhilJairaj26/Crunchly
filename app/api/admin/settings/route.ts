import { z } from "zod";

import { adminRoute, readJson } from "@/lib/api/handler";
import { saveSettings } from "@/lib/services/settings";

const body = z.object({
  notice: z
    .string()
    .trim()
    .max(200)
    .nullable()
    .transform((v) => v || null),
  signupsOpen: z.boolean(),
  aiEnabled: z.boolean(),
  minAppVersion: z.string().regex(/^\d+\.\d+\.\d+$/, "Use a version like 1.2.0."),
});

export const PUT = adminRoute(async ({ req, viewer }) => saveSettings(viewer.id, await readJson(req, body)));
