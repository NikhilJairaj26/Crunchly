import Image from "next/image";
import Link from "next/link";

type Props = {
  username: string;
  avatarUrl?: string | null;
};

export default function RecipeChef({
  username,
  avatarUrl,
}: Props) {
  return (
    <Link
      href={`/users/${username}`}
      className="
        flex
        items-center
        gap-3

        group
      "
    >
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={username}
          width={46}
          height={46}
          className="
            rounded-full
            object-cover
            ring-2
            ring-amber-100
          "
        />
      ) : (
        <div
          className="
            flex
            h-11
            w-11
            items-center
            justify-center

            rounded-full

            bg-amber-100

            font-semibold
            text-amber-700
          "
        >
          {username.charAt(0).toUpperCase()}
        </div>
      )}

      <div>
        <p
          className="
            font-semibold
            text-stone-900

            transition-colors

            group-hover:text-amber-700
          "
        >
          @{username}
        </p>

        <p
          className="
            text-sm
            text-stone-500
          "
        >
          Chef
        </p>
      </div>
    </Link>
  );
}