import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { getSession } from "@/lib/session";

import ProfileForm from "@/app/profile/ProfileForm";

export default async function EditProfilePage() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: {
      id: Number(session.user.id),
    },
    select: {
      username: true,
      email: true,
      bio: true,
      avatarUrl: true,
    },
  });

  if (!user) {
    redirect("/dashboard");
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-10">
      <div className="mb-8">
        <h1 className="text-4xl font-bold">
          Edit Profile
        </h1>

        <p className="text-gray-500 mt-2">
          Update your profile information,
          email address, avatar and bio.
        </p>
      </div>

      <ProfileForm
        username={user.username}
        initialEmail={user.email}
        initialBio={user.bio ?? ""}
        initialAvatarUrl={
          user.avatarUrl ?? ""
        }
      />
    </div>
  );
}