import Link from "next/link";
import Image from "next/image";

type Props = {
  username: string;
  bio: string | null;
  avatarUrl?: string | null;
};

export default function UserCard({
  username,
  bio,
  avatarUrl,
}: Props) {
  return (
    <div className="bg-white border rounded-3xl p-5 flex items-center gap-4">
      {avatarUrl ? (
        <Image
          src={avatarUrl}
          alt={username}
          width={64}
          height={64}
          className="rounded-full object-cover"
        />
      ) : (
        <div className="w-16 h-16 rounded-full bg-amber-100 flex items-center justify-center font-bold text-amber-700">
          {username.charAt(0).toUpperCase()}
        </div>
      )}

      <div className="flex-1">
        <Link
          href={`/users/${username}`}
          className="font-semibold hover:text-amber-700"
        >
          @{username}
        </Link>

        <p className="text-sm text-gray-500 mt-1">
          {bio || "No bio yet"}
        </p>
      </div>
    </div>
  );
}