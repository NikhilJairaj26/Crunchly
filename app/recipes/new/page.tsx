import { redirect } from "next/navigation";

import RecipeEditor from "@/components/recipe/editor/RecipeEditor";

import {
  Container,
  Stack,
  PageSection,
  Panel,
  SectionHeader,
} from "@/components/theme";

import { getSession } from "@/lib/auth/session";

export default async function NewRecipePage() {
  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  return (
    <Container width="md" className="py-8">
      <Stack>
        <PageSection>
          <Panel>
            <SectionHeader
              title="Create Recipe"
              description="Share your recipe with the CrunchLy community."
            />
            <RecipeEditor mode="create" />
          </Panel>
        </PageSection>
      </Stack>
    </Container>
  );
}