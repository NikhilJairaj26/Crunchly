import Link from "next/link";

type Props = {
  website: string | null;
  instagramUrl: string | null;
  youtubeUrl: string | null;
  tiktokUrl: string | null;
};

export default function ProfileSocialLinks({
  website,
  instagramUrl,
  youtubeUrl,
  tiktokUrl,
}: Props) {
  const hasLinks =
    website ||
    instagramUrl ||
    youtubeUrl ||
    tiktokUrl;

  if (!hasLinks) {
    return null;
  }

  return (
    <div
      className="
        bg-white
        border
        rounded-3xl
        p-6
        mb-8
      "
    >
      <h2 className="font-semibold mb-4">
        Links
      </h2>

      <div className="flex flex-wrap gap-3">

        {website && (
          <Link
            href={website}
            target="_blank"
            className="
              border
              rounded-full
              px-4
              py-2
            "
          >
            Website
          </Link>
        )}

        {instagramUrl && (
          <Link
            href={instagramUrl}
            target="_blank"
            className="
              border
              rounded-full
              px-4
              py-2
            "
          >
            Instagram
          </Link>
        )}

        {youtubeUrl && (
          <Link
            href={youtubeUrl}
            target="_blank"
            className="
              border
              rounded-full
              px-4
              py-2
            "
          >
            YouTube
          </Link>
        )}

        {tiktokUrl && (
          <Link
            href={tiktokUrl}
            target="_blank"
            className="
              border
              rounded-full
              px-4
              py-2
            "
          >
            TikTok
          </Link>
        )}

      </div>
    </div>
  );
}