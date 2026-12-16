import { authedRoute } from "@/lib/api/handler";
import { badRequest } from "@/lib/api/errors";
import { limits } from "@/lib/api/rate-limit";
import { assertAiOn } from "@/lib/services/settings";
import { transcribe } from "@/lib/services/ai-recipe";

const MAX_BYTES = 12 * 1024 * 1024;

/** Voice note in, text out. The audio is not stored. */
export const POST = authedRoute(
  async ({ req }) => {
    await assertAiOn();
    const form = await req.formData().catch(() => null);
    const file = form?.get("audio");
    if (!(file instanceof Blob) || !file.size) throw badRequest("Record something first.");
    if (file.size > MAX_BYTES) throw badRequest("That recording is too long. Keep it under about 10 minutes.");
    if (!/^audio\//.test(file.type) && !/^video\/(webm|mp4)/.test(file.type)) throw badRequest("That isn't an audio recording.");
    return { text: await transcribe(new Uint8Array(await file.arrayBuffer())) };
  },
  { limit: limits.ai },
);
