import type { Metadata } from "next";

import { SettingsForm } from "@/components/admin/settings-form";
import { buttonClass } from "@/components/ui/button";
import { getSettings } from "@/lib/services/settings";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

export default async function AdminSettings() {
  await requireAdmin();
  return (
    <>
      <h1 className="display mb-8 text-4xl">Settings</h1>
      <SettingsForm initial={await getSettings()} />
      <section aria-labelledby="backup" className="mt-14 max-w-xl">
        <h2 id="backup" className="display text-2xl">
          Backups
        </h2>
        <p className="mt-2 text-ink-2">
          One JSON file with every table, private chats and email addresses included, so keep it somewhere safe. Password hashes and sign-in sessions are left out. Neon also keeps its own history and can roll the
          database back to an earlier moment; how far back depends on your Neon plan.
        </p>
        <a href="/api/admin/export" download className={buttonClass("outline", "md", "mt-4")}>
          Download a backup
        </a>
      </section>
    </>
  );
}
