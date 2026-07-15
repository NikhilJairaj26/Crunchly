import Link from "next/link";

import {
  Container,
  Stack,
  PageSection,
  Panel,
  SectionHeader,
} from "@/components/theme";

export default function ProfileSettingsPage() {
  return (
    <Container className="py-8">
      <SectionHeader
        title="Settings"
        description="Manage your CrunchLy account and security."
      />
      <Stack>

        <PageSection>
          <Panel>
          <h2 className="font-semibold mb-4">
            Account
          </h2>

          <div className="space-y-3">
            <Link href="/profile/settings/username">
              Change Username
            </Link>

            <br />

            <Link href="/profile/settings/email">
              Change Email
            </Link>
          </div>
          </Panel>
        </PageSection>

        <PageSection>
          <Panel>
            <h2 className="font-semibold mb-4">
              Security
            </h2>

          <Link href="/profile/settings/password">
            Change Password
          </Link>
          </Panel>
        </PageSection>

        <PageSection>
          <Panel>
            <h2 className="font-semibold text-red-600 mb-4">
              Danger Zone
            </h2>

          <Link href="/profile/delete">
            Delete Account
          </Link>
          </Panel>
        </PageSection>

      </Stack>
    </Container>
  );
}