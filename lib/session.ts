import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function getSession() {
  const session = await getServerSession(authOptions);

  console.log("GET SESSION:", session);

  return session;
}