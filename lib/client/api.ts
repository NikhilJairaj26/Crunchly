import type { ApiErrorBody } from "@/lib/types";

export class RequestError extends Error {
  constructor(
    public status: number,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

/** Small JSON fetch wrapper for the /api/v1 endpoints, used by client components. */
type Init = RequestInit & { json?: unknown };

export const api = <T = unknown>(path: string, init?: Init) => call<T>("/api/v1", path, init);

/** The same, for the admin panel's own endpoints. */
export const adminApi = <T = unknown>(path: string, init?: Init) => call<T>("/api/admin", path, init);

async function call<T>(base: string, path: string, init: Init = {}): Promise<T> {
  const { json, headers, ...rest } = init;
  const res = await fetch(`${base}${path}`, {
    ...rest,
    headers: { ...(json !== undefined ? { "content-type": "application/json" } : {}), ...headers },
    body: json !== undefined ? JSON.stringify(json) : rest.body,
    credentials: "same-origin",
  });
  if (res.status === 204) return undefined as T;
  const body = (await res.json().catch(() => null)) as (T & Partial<ApiErrorBody>) | null;
  if (!res.ok) {
    if (res.status === 401 && typeof window !== "undefined") {
      // Session expired mid-action: a full navigation also clears stale client state.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.href = `/login?next=${encodeURIComponent(window.location.pathname)}`;
    }
    throw new RequestError(
      res.status,
      body?.error?.message ?? "Something went wrong. Try again.",
      body?.error?.fields,
    );
  }
  return body as T;
}

/** Upload an image straight to Cloudinary using a server-signed request. */
export async function uploadImage(file: File, kind: "cover" | "step" | "avatar" | "message"): Promise<string> {
  const signed = await api<{ url: string; fields: Record<string, string>; maxBytes: number }>("/uploads/sign", {
    method: "POST",
    json: { kind },
  });
  if (file.size > signed.maxBytes) throw new RequestError(400, "That image is over 8 MB. Pick a smaller one.");
  const form = new FormData();
  for (const [k, v] of Object.entries(signed.fields)) form.append(k, v);
  form.append("file", file);
  const res = await fetch(signed.url, { method: "POST", body: form });
  const data = (await res.json().catch(() => null)) as { secure_url?: string; error?: { message: string } } | null;
  if (!res.ok || !data?.secure_url) throw new RequestError(res.status, data?.error?.message ?? "Upload failed.");
  return data.secure_url;
}
