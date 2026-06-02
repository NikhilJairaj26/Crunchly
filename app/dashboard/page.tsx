import { redirect } from "next/navigation";

import { getSession } from "@/lib/session";

export default async function DashboardPage() {
  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  return (
    <div>
      <h1>Dashboard</h1>

      <p>Welcome {session.user?.name}</p>

      <p>{session.user?.email}</p>
    </div>
  );
}