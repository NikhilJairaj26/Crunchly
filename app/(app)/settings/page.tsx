import type { Metadata } from "next";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";

import { SettingsForms } from "@/components/settings/settings-forms";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/db";
import { account, user } from "@/lib/db/schema";
import { env } from "@/lib/env";
import { requireViewer } from "@/lib/session";
import { blockedUsers } from "@/lib/services/users";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-5xl">
      <h1 className="display mb-2 text-[2.5rem] leading-none">Settings</h1>
      <p className="mb-10 text-ink-2">Your profile, your kitchen, and how CrunchLy looks.</p>
      <Suspense fallback={<Skeleton className="h-96" />}>
        <Settings />
      </Suspense>
    </div>
  );
}

async function Settings() {
  const viewer = await requireViewer("/settings");
  const [me, credential, blocked] = await Promise.all([
    db.query.user.findFirst({ where: eq(user.id, viewer.id) }),
    db.query.account.findFirst({ where: and(eq(account.userId, viewer.id), eq(account.providerId, "credential")), columns: { id: true } }),
    blockedUsers(viewer.id),
  ]);
  if (!me) return null;
  return (
    <SettingsForms
      me={{
        id: me.id,
        name: me.name,
        username: me.username ?? "",
        email: me.email,
        image: me.image,
        bio: me.bio,
        location: me.location,
        website: me.website,
        hasPassword: Boolean(credential),
        gear: me.kitchenGear,
        diet: me.diet,
      }}
      blocked={blocked}
      emailEnabled={Boolean(env.resendKey)}
      uploadsEnabled={Boolean(env.cloudinary)}
    />
  );
}
