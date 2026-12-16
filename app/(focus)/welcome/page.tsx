import type { Metadata } from "next";

import { Welcome } from "@/components/onboarding/welcome";
import { safeNext } from "@/lib/safe-next";
import { requireViewer } from "@/lib/session";
import { getKitchen, suggestedCooks } from "@/lib/services/users";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const { next } = await searchParams;
  const viewer = await requireViewer("/welcome");
  const [kitchen, cooks] = await Promise.all([getKitchen(viewer.id), suggestedCooks(viewer.id, 5)]);
  return <Welcome name={viewer.name.split(" ")[0]} kitchen={kitchen} cooks={cooks} next={next && next !== "/" ? safeNext(next) : "/fridge"} />;
}
