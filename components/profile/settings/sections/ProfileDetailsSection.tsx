"use client";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";

type Props = {
  displayName: string;
  setDisplayName: (
    value: string
  ) => void;

  location: string;
  setLocation: (
    value: string
  ) => void;

  website: string;
  setWebsite: (
    value: string
  ) => void;

  instagramUrl: string;
  setInstagramUrl: (
    value: string
  ) => void;

  youtubeUrl: string;
  setYoutubeUrl: (
    value: string
  ) => void;

  tiktokUrl: string;
  setTiktokUrl: (
    value: string
  ) => void;

  bio: string;
  setBio: (
    value: string
  ) => void;
};

export default function GeneralSettingsTab({
  displayName,
  setDisplayName,

  location,
  setLocation,

  website,
  setWebsite,

  instagramUrl,
  setInstagramUrl,

  youtubeUrl,
  setYoutubeUrl,

  tiktokUrl,
  setTiktokUrl,

  bio,
  setBio,
}: Props) {
  return (
    <Card className="p-6 space-y-6">
      <div>
        <h2 className="text-xl font-semibold">
          Public Profile
        </h2>

        <p className="text-sm text-muted-foreground mt-1">
          Information visible on your
          CrunchLy profile.
        </p>
      </div>

      <div className="space-y-2">
        <Label>
          Display Name
        </Label>

        <Input
          value={displayName}
          onChange={(e) =>
            setDisplayName(
              e.target.value
            )
          }
          placeholder="Nikhil Jairaj"
        />
      </div>

      <div className="space-y-2">
        <Label>
          Location
        </Label>

        <Input
          value={location}
          onChange={(e) =>
            setLocation(
              e.target.value
            )
          }
          placeholder="Kerala, India"
        />
      </div>

      <div className="space-y-2">
        <Label>
          Website
        </Label>

        <Input
          value={website}
          onChange={(e) =>
            setWebsite(
              e.target.value
            )
          }
          placeholder="https://yourwebsite.com"
        />
      </div>

      <div className="space-y-2">
        <Label>
          Instagram URL
        </Label>

        <Input
          value={instagramUrl}
          onChange={(e) =>
            setInstagramUrl(
              e.target.value
            )
          }
          placeholder="https://instagram.com/username"
        />
      </div>

      <div className="space-y-2">
        <Label>
          YouTube URL
        </Label>

        <Input
          value={youtubeUrl}
          onChange={(e) =>
            setYoutubeUrl(
              e.target.value
            )
          }
          placeholder="https://youtube.com/@channel"
        />
      </div>

      <div className="space-y-2">
        <Label>
          TikTok URL
        </Label>

        <Input
          value={tiktokUrl}
          onChange={(e) =>
            setTiktokUrl(
              e.target.value
            )
          }
          placeholder="https://tiktok.com/@username"
        />
      </div>

      <div className="space-y-2">
        <Label>Bio</Label>

        <Textarea
          rows={5}
          maxLength={500}
          value={bio}
          onChange={(e) =>
            setBio(
              e.target.value
            )
          }
        />

        <p className="text-xs text-muted-foreground text-right">
          {bio.length}/500
        </p>
      </div>
    </Card>
  );
}