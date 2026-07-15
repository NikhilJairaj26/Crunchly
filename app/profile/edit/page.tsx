import { redirect } from "next/navigation";

import { prisma } from "@/lib/db/prisma";
import { getSession } from "@/lib/auth/session";

import ProfileTabs from "@/components/profile/ProfileTabs";

import {
  Container,
  Stack,
  PageSection,
  SectionHeader,
} from "@/components/theme";

export default async function EditProfilePage() {
  const session =
    await getSession();

  if (!session) {
    redirect("/login");
  }

  const user =
    await prisma.user.findUnique({
      where: {
        id: Number(
          session.user.id
        ),
      },

      select: {
        username: true,
        email: true,

        bio: true,
        avatarUrl: true,

        displayName: true,
        location: true,

        website: true,
        instagramUrl: true,
        youtubeUrl: true,
        tiktokUrl: true,
      },
    });

  if (!user) {
    redirect("/dashboard");
  }

    return (
    <Container width="lg" className="py-10">
      <Stack>
        <SectionHeader
          title="Settings"
          description="Manage your CrunchLy profile, account settings, social links and security."
        />

        <PageSection>
          <ProfileTabs user={user} />
        </PageSection>
      </Stack>
    </Container>
  );
}