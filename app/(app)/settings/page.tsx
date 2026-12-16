import type { Metadata } from "next";
import { Suspense } from "react";
import { and, eq } from "drizzle-orm";

import { SettingsForms } from "@/components/settings/settings-forms";
import { Skeleton } from "@/components/ui/skeleton";
import { db } from "@/lib/db";
import { account, user } from "@/lib/db/schema";
import { requireViewer } from "@/lib/session";
import { blockedUsers } from "@/lib/services/users";

export const metadata: Metadata = { title: "Settings", robots: { index: false } };

export default function SettingsPage() {
  return (
    <div className="max-w-4xl">
      <h1 className="display mb-10 text-3xl">Settings</h1>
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
      }}
      blocked={blocked}
    />
  );
}
