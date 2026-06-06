import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

import ProfileForm from "@/app/profile/ProfileForm";

export default async function EditProfilePage() {
  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: Number(session.user.id),
    },
    select: {
      username: true,
      bio: true,
      avatarUrl: true,
    },
  });

  if (!user) {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-3xl mx-auto px-6 py-10">
      <h1 className="text-4xl font-bold mb-2">
        Edit Profile
      </h1>

      <p className="text-gray-500 mb-8">
        Customize how people see you on CrunchLy
      </p>

      <ProfileForm
        username={user.username}
        initialBio={user.bio ?? ""}
        initialAvatarUrl={
          user.avatarUrl ?? ""
        }
      />
    </div>
  );
}