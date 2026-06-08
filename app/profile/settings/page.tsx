import Link from "next/link";

export default function ProfileSettingsPage() {
  return (
    <div className="max-w-3xl mx-auto p-6">
      <h1 className="text-4xl font-bold mb-8">
        Settings
      </h1>

      <div className="space-y-6">

        <div className="border rounded-xl p-6">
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
        </div>

        <div className="border rounded-xl p-6">
          <h2 className="font-semibold mb-4">
            Security
          </h2>

          <Link href="/profile/settings/password">
            Change Password
          </Link>
        </div>

        <div className="border rounded-xl p-6">
          <h2 className="font-semibold text-red-600 mb-4">
            Danger Zone
          </h2>

          <Link href="/profile/settings/delete">
            Delete Account
          </Link>
        </div>

      </div>
    </div>
  );
}