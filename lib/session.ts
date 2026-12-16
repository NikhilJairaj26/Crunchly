import "server-only";
import { io } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { getViewer, type Viewer } from "@/lib/api/handler";

/** Current signed-in user for Server Components (null when signed out). */
export async function currentViewer(): Promise<Viewer | null> {
  // Everything after this (session lookup, database reads, timestamps) is per-request.
  await io();
  return getViewer(await headers());
}

export async function requireViewer(next: string): Promise<Viewer> {
  const viewer = await currentViewer();
  if (!viewer) redirect(`/login?next=${encodeURIComponent(next)}`);
  return viewer;
}
