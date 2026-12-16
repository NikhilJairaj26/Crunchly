import type { Metadata } from "next";

import { FridgeBoard } from "@/components/fridge/fridge-board";
import type { DietKey } from "@/lib/kitchen";
import { currentViewer } from "@/lib/session";
import { getFridge, matchFridge } from "@/lib/services/fridge";
import { getKitchen } from "@/lib/services/users";

export const metadata: Metadata = {
  title: "Your fridge",
  description: "Put what you have on the fridge and see what you can cook tonight.",
};

export default async function FridgePage() {
  const viewer = await currentViewer();
  if (!viewer) return <FridgeBoard signedIn={false} initialItems={[]} initialMatches={[]} kitchenSet={false} />;

  const [items, kitchen] = await Promise.all([getFridge(viewer.id), getKitchen(viewer.id)]);
  const matches = await matchFridge(items, { viewerId: viewer.id, gear: kitchen.gear, diet: kitchen.diet as DietKey });
  return (
    <FridgeBoard
      signedIn
      initialItems={items}
      initialMatches={matches}
      kitchenSet={kitchen.gear.length > 0 || kitchen.diet !== "any"}
    />
  );
}
