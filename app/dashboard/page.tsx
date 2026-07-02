import Dashboard from "@/components/dashboard/Dashboard";

import { getFeedRecipes } from "@/lib/recipes/feed";
import { getSession } from "@/lib/auth/session";

export default async function DashboardPage() {
  const session = await getSession();

  const recipes = await getFeedRecipes(
    session?.user?.id
  );

  return <Dashboard recipes={recipes} />;
}