import type { ApiErrorBody } from "@/shared/types";
import { authClient } from "./auth";
import { API_URL } from "./config";

export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

/** JSON fetch against /api/v1, sending the stored session cookie. */
export async function api<T = unknown>(path: string, init: RequestInit & { json?: unknown } = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const cookie = await authClient.getCookie();
  let res: Response;
  try {
    res = await fetch(`${API_URL}/api/v1${path}`, {
      ...rest,
      headers: {
        accept: "application/json",
        ...(json !== undefined ? { "content-type": "application/json" } : {}),
        ...(cookie ? { cookie } : {}),
        ...headers,
      },
      body: json !== undefined ? JSON.stringify(json) : rest.body,
      credentials: "omit",
    });
  } catch {
    throw new RequestError(0, "You're offline. Check your connection.");
  }
  if (res.status === 204) return undefined as T;
  const body = (await res.json().catch(() => null)) as (T & Partial<ApiErrorBody>) | null;
  if (!res.ok) {
    throw new RequestError(res.status, body?.error?.message ?? "Something went wrong. Try again.", body?.error?.fields);
  }
  return body as T;
}

/** Upload a local image straight to Cloudinary with a server-signed request. */
export async function uploadImage(uri: string, kind: "cover" | "step" | "avatar" | "message", mimeType = "image/jpeg") {
  const signed = await api<{ url: string; fields: Record<string, string> }>("/uploads/sign", { method: "POST", json: { kind } });
  const form = new FormData();
  for (const [k, v] of Object.entries(signed.fields)) form.append(k, v);
  // React Native's FormData accepts { uri, name, type } for files.
  form.append("file", { uri, name: `upload.${mimeType.split("/")[1] ?? "jpg"}`, type: mimeType } as unknown as Blob);
  const res = await fetch(signed.url, { method: "POST", body: form });
  const data = (await res.json().catch(() => null)) as { secure_url?: string; error?: { message: string } } | null;
  if (!res.ok || !data?.secure_url) throw new RequestError(res.status, data?.error?.message ?? "Upload failed.");
  return data.secure_url;
}

/** Sends one file from the phone to our own API (a voice note, a fridge photo). */
export async function sendFile<T>(path: string, field: string, file: { uri: string; name: string; type: string }) {
  const form = new FormData();
  form.append(field, file as unknown as Blob);
  return api<T>(path, { method: "POST", body: form });
}

export const errorText = (e: unknown, fallback = "That didn't work. Try again.") => (e instanceof RequestError ? e.message : fallback);
