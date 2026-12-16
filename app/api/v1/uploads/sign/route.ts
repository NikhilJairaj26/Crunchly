import { z } from "zod";

import { authedRoute, readJson } from "@/lib/api/handler";
import { limits } from "@/lib/api/rate-limit";
import { signUpload } from "@/lib/services/uploads";

const body = z.object({ kind: z.enum(["cover", "step", "avatar", "message"]) });

export const POST = authedRoute(
  async ({ req, viewer }) => {
    const { kind } = await readJson(req, body);
    return signUpload(viewer.id, kind);
  },
  { limit: limits.upload },
);
