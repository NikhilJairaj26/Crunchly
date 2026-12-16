import type { Metadata } from "next";
import { eq } from "drizzle-orm";

import { ProfileEditor } from "@/components/profile/profile-editor";
import { db } from "@/lib/db";
import { user } from "@/lib/db/schema";
import { env } from "@/lib/env";
import { requireViewer } from "@/lib/session";

export const metadata: Metadata = { title: "Edit profile", robots: { index: false } };

export default async function EditProfilePage() {
  const viewer = await requireViewer("/profile/edit");
  const me = await db.query.user.findFirst({ where: eq(user.id, viewer.id) });
  if (!me) return null;
  return (
    <ProfileEditor
      me={{
        name: me.name,
        username: me.username ?? "",
        image: me.image,
        bio: me.bio,
        location: me.location,
        website: me.website,
        gear: me.kitchenGear,
      }}
      uploadsEnabled={Boolean(env.cloudinary)}
    />
  );
}
