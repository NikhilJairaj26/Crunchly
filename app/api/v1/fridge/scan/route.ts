import { authedRoute } from "@/lib/api/handler";
import { badRequest } from "@/lib/api/errors";
import { limits } from "@/lib/api/rate-limit";
import { assertAiOn } from "@/lib/services/settings";
import { scanFridgePhoto } from "@/lib/services/scan";

const MAX_BYTES = 4 * 1024 * 1024;

/** Reads ingredients off a fridge photo. The photo is not stored. */
export const POST = authedRoute(
  async ({ req }) => {
    await assertAiOn();
    const form = await req.formData().catch(() => null);
    const file = form?.get("photo");
    if (!(file instanceof Blob) || !file.size) throw badRequest("Attach a photo.");
    if (file.size > MAX_BYTES) throw badRequest("That photo is too large. Try one under 4 MB.");
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) throw badRequest("Use a JPEG, PNG or WebP photo.");
    return scanFridgePhoto(new Uint8Array(await file.arrayBuffer()));
  },
  { limit: limits.scan },
);
