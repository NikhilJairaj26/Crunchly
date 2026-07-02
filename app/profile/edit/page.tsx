import { redirect } from "next/navigation";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

import ProfileTabs from "@/components/profile/ProfileTabs";

export default async function EditProfilePage() {
  const session =
    await getSession();

  if (!session) {
    redirect("/login");
  }

  const user =
    await prisma.user.findUnique({
      where: {
        id: Number(
          session.user.id
        ),
      },

      select: {
        username: true,
        email: true,

        bio: true,
        avatarUrl: true,

        displayName: true,
        location: true,

        website: true,
        instagramUrl: true,
        youtubeUrl: true,
        tiktokUrl: true,
      },
    });

  if (!user) {
    redirect("/dashboard");
  }

  return (
    <div className="container max-w-5xl py-10">
      <div className="mb-8">
        <h1
          className="
            text-4xl
            font-bold
            tracking-tight
          "
        >
          Settings
        </h1>

        <p
          className="
            text-muted-foreground
            mt-2
          "
        >
          Manage your CrunchLy
          profile, account settings,
          social links and security.
        </p>
      </div>

      <ProfileTabs
        user={user}
      />
    </div>
  );
}