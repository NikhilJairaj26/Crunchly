import type { Metadata } from "next";
import Link from "next/link";

import { AdminNav } from "@/components/admin/nav";
import { Logo } from "@/components/shell/logo";
import { openReportCount } from "@/lib/services/admin";
import { requireAdmin } from "@/lib/session";

export const metadata: Metadata = { title: { default: "Admin", template: "%s, admin" }, robots: { index: false, follow: false } };

// No Suspense above the check, so anyone else gets a real 404 and nothing is streamed before it.
// Layouts don't re-run on every navigation, so each page checks again for itself.
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return (
    <div className="mx-auto max-w-[1100px] px-4 pb-20 sm:px-6">
      <header className="sticky top-0 z-30 -mx-4 mb-8 border-b border-line bg-counter/95 px-4 backdrop-blur sm:-mx-6 sm:px-6">
        <div className="flex items-center justify-between pt-4">
          <Link href="/admin" aria-label="Admin overview">
            <Logo />
          </Link>
          <Link href="/" className="font-semibold text-ink-2 hover:text-ink">
            Back to the site
          </Link>
        </div>
        <AdminNav openReports={await openReportCount()} />
      </header>
      <main id="main">{children}</main>
    </div>
  );
}
