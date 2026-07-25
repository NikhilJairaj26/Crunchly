"use client";

import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";

import ProfileForm from "@/components/profile/settings/ProfileForm";
import DangerZoneTab from "@/components/profile/settings/sections/DangerZoneSection";

type Props = {
  user: {
    username: string;
    email: string;

    bio: string | null;
    avatarUrl: string | null;

    displayName: string | null;
    location: string | null;

    website: string | null;
    instagramUrl: string | null;
    youtubeUrl: string | null;
    tiktokUrl: string | null;
  };
};

export default function ProfileTabs({
  user,
}: Props) {
  return (
    <Tabs
      defaultValue="profile"
      className="w-full"
    >
      <TabsList className="mb-8">
        <TabsTrigger value="profile">
          Profile
        </TabsTrigger>

        <TabsTrigger value="danger">
          Danger Zone
        </TabsTrigger>
      </TabsList>

      <TabsContent value="profile">
        <ProfileForm
          username={user.username}
          initialEmail={user.email}
          initialBio={user.bio ?? ""}
          initialAvatarUrl={
            user.avatarUrl ?? ""
          }
          initialDisplayName={
            user.displayName ?? ""
          }
          initialLocation={
            user.location ?? ""
          }
          initialWebsite={
            user.website ?? ""
          }
          initialInstagramUrl={
            user.instagramUrl ?? ""
          }
          initialYoutubeUrl={
            user.youtubeUrl ?? ""
          }
          initialTiktokUrl={
            user.tiktokUrl ?? ""
          }
        />
      </TabsContent>

      <TabsContent value="danger">
        <DangerZoneTab />
      </TabsContent>
    </Tabs>
  );
}