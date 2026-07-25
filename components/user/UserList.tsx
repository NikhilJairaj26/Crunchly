import UserCard from "@/components/user/UserCard";

type FollowUser = {
  id: number;
  username: string;
  bio: string | null;
  avatarUrl: string | null;
};

type Props = {
  title: string;
  description: string;
  users: FollowUser[];
  emptyMessage: string;
};

export default function UserList({
  title,
  description,
  users,
  emptyMessage,
}: Props) {
  return (
    <div className="max-w-4xl mx-auto px-6 py-8">
      <h1 className="text-4xl font-bold mb-2">
        {title}
      </h1>

      <p className="text-gray-500 mb-8">
        {description}
      </p>

      {users.length === 0 ? (
        <p className="text-gray-500">
          {emptyMessage}
        </p>
      ) : (
        <div className="space-y-4">
          {users.map((user) => (
            <UserCard
              key={user.id}
              username={user.username}
              bio={user.bio}
              avatarUrl={user.avatarUrl}
            />
          ))}
        </div>
      )}
    </div>
  );
}
