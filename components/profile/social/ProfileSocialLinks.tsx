import Link from "next/link";

import KitchenCard from "@/components/theme/KitchenCard";
import {
  sectionTitle,
  body,
} from "@/components/theme/typography";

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
  const links = [
    {
      label: "Website",
      href: website,
    },
    {
      label: "Instagram",
      href: instagramUrl,
    },
    {
      label: "YouTube",
      href: youtubeUrl,
    },
    {
      label: "TikTok",
      href: tiktokUrl,
    },
  ].filter((link) => link.href);

  if (links.length === 0) {
    return null;
  }

  return (
    <KitchenCard className="mb-8">
      <h2 className={`${sectionTitle} mb-6`}>
        Links
      </h2>

      <div
        className="
          grid
          grid-cols-2
          md:grid-cols-4
          gap-4
        "
      >
        {links.map((link) => (
          <Link
            key={link.label}
            href={link.href!}
            target="_blank"
            rel="noopener noreferrer"
            className="
              flex
              items-center
              justify-center

              rounded-2xl

              border
              border-kitchen-border

              bg-kitchen-surface

              px-5
              py-4

              transition-all
              duration-200

              hover:-translate-y-0.5
              hover:border-kitchen-primary
              hover:shadow-[var(--kitchen-shadow-md)]
            "
          >
            <span className={body}>
              {link.label}
            </span>
          </Link>
        ))}
      </div>
    </KitchenCard>
  );
}