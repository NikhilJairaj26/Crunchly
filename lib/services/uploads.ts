import "server-only";
import { v2 as cloudinary } from "cloudinary";

import { ApiError } from "@/lib/api/errors";
import { env } from "@/lib/env";

export type UploadKind = "cover" | "step" | "avatar" | "message";

/**
 * Returns signed parameters so the browser/app uploads straight to Cloudinary.
 * The folder is locked to the user, which is what assertOwnImage() checks later.
 */
export function signUpload(userId: string, kind: UploadKind) {
  if (!env.cloudinary) {
    throw new ApiError(503, "uploads_disabled", "Image uploads aren't configured on this server.");
  }
  const timestamp = Math.round(Date.now() / 1000);
  const folder = `crunchly/u/${userId}/${kind}`;
  const params = {
    timestamp,
    folder,
    allowed_formats: "jpg,jpeg,png,webp,heic",
    // Downscale on ingest so nobody can store 50MP originals.
    transformation: kind === "avatar" ? "c_fill,g_face,w_400,h_400" : "c_limit,w_2000,h_2000",
  };
  const signature = cloudinary.utils.api_sign_request(params, env.cloudinary.apiSecret);
  return {
    url: `https://api.cloudinary.com/v1_1/${env.cloudinary.cloudName}/image/upload`,
    fields: { ...params, timestamp: String(timestamp), api_key: env.cloudinary.apiKey, signature },
    maxBytes: 8 * 1024 * 1024,
  };
}
