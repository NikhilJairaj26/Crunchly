import { getSession } from "@/lib/session";
import { redirect } from "next/navigation";

import ProfileForm from "@/components/ProfileForm";

export default async function EditProfilePage() {
  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  return (
    <div className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">
        Edit Profile
      </h1>

      <ProfileForm />
    </div>
  );
}