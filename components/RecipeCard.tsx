import Link from "next/link";
import Image from "next/image";

type RecipeCardProps = {
  title: string;
  description: string | null;
  username: string;
  slug: string;
  imageUrl?: string | null;

  avatarUrl?: string | null;

  likesCount: number;
  commentsCount: number;
  savesCount: number;

  createdAt: Date;
  
};

export default function RecipeCard({
  title,
  description,
  username,
  slug,
  imageUrl,
  avatarUrl,
  likesCount,
  commentsCount,
  savesCount,
  createdAt,
}: RecipeCardProps) {

  const createdDate =
    new Date(createdAt).toLocaleDateString();

  return (
    <div
      className="
        bg-white
        rounded-3xl
        overflow-hidden
        border
        border-gray-100
        hover:shadow-xl
        transition-all
      "
    >
      {imageUrl && (
        <Link href={`/recipes/${slug}`}>
          <Image
            src={imageUrl}
            alt={title}
            width={800}
            height={600}
            className="
              w-full
              h-72
              object-cover
            "
          />
        </Link>
      )}

      <div className="p-5">

        <div className="flex items-center gap-3 mb-4">

          {avatarUrl ? (
            <Image
              src={avatarUrl}
              alt={username}
              width={40}
              height={40}
              className="rounded-full object-cover"
            />
          ) : (
            <div
              className="
                w-10
                h-10
                rounded-full
                bg-amber-100
                flex
                items-center
                justify-center
                font-bold
                text-amber-700
              "
            >
              {username.charAt(0).toUpperCase()}
            </div>
          )}

          <div>
            <Link
              href={`/users/${username}`}
              className="font-semibold hover:text-amber-700"
            >
              @{username}
            </Link>

          <p className="text-xs text-gray-400">
            {createdDate}
          </p>
          </div>
        </div>

        <Link href={`/recipes/${slug}`}>
          <h2
            className="
              text-2xl
              font-bold
              mb-2
              hover:text-amber-700
              transition
            "
          >
            {title}
          </h2>
        </Link>

        <p
          className="
            text-gray-600
            line-clamp-3
            mb-5
          "
        >
          {description}
        </p>

        <div
          className="
            border-t
            pt-4
            flex
            items-center
            justify-between
          "
        >
          <div className="flex gap-4 text-sm text-gray-500">

            <span>
              ❤️ {likesCount}
            </span>

            <span>
              💬 {commentsCount}
            </span>

            <span>
              🔖 {savesCount}
            </span>

          </div>

          <Link
            href={`/recipes/${slug}`}
            className="
              text-sm
              font-semibold
              text-amber-700
            "
          >
            View →
          </Link>
        </div>
      </div>
    </div>
  );
}