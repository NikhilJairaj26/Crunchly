import "server-only";
import { cache } from "react";
import { eq } from "drizzle-orm";

import { ApiError } from "@/lib/api/errors";
import { db } from "@/lib/db";
import { siteSettings } from "@/lib/db/schema";
import { audit } from "./admin";

export type SiteSettings = { notice: string | null; signupsOpen: boolean; aiEnabled: boolean; minAppVersion: string };

const DEFAULTS: SiteSettings = { notice: null, signupsOpen: true, aiEnabled: true, minAppVersion: "1.0.0" };

/** The site's switches, read once per request. */
export const getSettings = cache(async (): Promise<SiteSettings> => {
  const row = await db.query.siteSettings.findFirst({ where: eq(siteSettings.id, 1) });
  return row ? { notice: row.notice, signupsOpen: row.signupsOpen, aiEnabled: row.aiEnabled, minAppVersion: row.minAppVersion } : DEFAULTS;
});

export async function saveSettings(adminId: string, input: SiteSettings) {
  await db.transaction(async (tx) => {
    const [before] = await tx.select().from(siteSettings).where(eq(siteSettings.id, 1));
    await tx
      .insert(siteSettings)
      .values({ id: 1, ...input })
      .onConflictDoUpdate({ target: siteSettings.id, set: { ...input, updatedAt: new Date() } });
    const was = before ?? DEFAULTS;
    const changed = (Object.keys(input) as (keyof SiteSettings)[]).filter((k) => input[k] !== was[k]).map((k) => `${k}: ${input[k] ?? "none"}`);
    if (changed.length) await audit(tx, adminId, { action: "settings", detail: changed.join(", ").slice(0, 300) });
  });
}

export async function assertAiOn() {
  if (!(await getSettings()).aiEnabled) throw new ApiError(503, "ai_off", "The recipe helper is switched off for now. Typing still works.");
}
