import { Container, Stack } from "@/components/theme";

import { getFeedRecipes } from "@/lib/recipes/feed";
import { getSession } from "@/lib/auth/session";

import Hero from "@/components/home/Hero";
import FeaturedRecipes from "@/components/home/FeaturedRecipes";

export default async function HomePage() {
  const session = await getSession();

  const featuredRecipes = await getFeedRecipes(
    session?.user?.id,
    6
  );

  return (
    <main>
      <Container>
        <Stack>
          <Hero />
          <FeaturedRecipes recipes={featuredRecipes} />
        </Stack>
      </Container>
    </main>
  );
}
