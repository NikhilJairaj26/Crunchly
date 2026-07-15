import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";
import { notFound, redirect } from "next/navigation";

import RecipeEditor from "@/components/recipe/editor/RecipeEditor";

import {
  Container,
  Stack,
  PageSection,
  Panel,
  SectionHeader,
} from "@/components/theme";

type Props = {
  params: Promise<{
    slug: string;
  }>;
};

export default async function EditRecipePage({
  params,
}: Props) {
  const { slug } = await params;

  const session = await getSession();

  if (!session) {
    redirect("/api/auth/signin");
  }

  const recipe =
    await prisma.recipePost.findUnique({
      where: {
        slug,
      },
    });

  if (!recipe) {
    notFound();
  }

  if (
    recipe.userId !==
    Number(session.user.id)
  ) {
    redirect("/dashboard");
  }

  return (
    <Container width="md" className="py-8">
      <Stack>
        <PageSection>
          <Panel>
            <SectionHeader
              title="Edit Recipe"
              description="Update your recipe and keep it fresh for the CrunchLy community."
            />

            <RecipeEditor
              mode="edit"
              recipe={recipe}
            />
          </Panel>
        </PageSection>
      </Stack>
    </Container>
  );
}