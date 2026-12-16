"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { cn } from "@/lib/cn";

const PAGES = [
  ["/admin", "Overview"],
  ["/admin/reports", "Reports"],
  ["/admin/users", "Cooks"],
  ["/admin/content", "Content"],
  ["/admin/settings", "Settings"],
] as const;

export function AdminNav({ openReports }: { openReports: number }) {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="scrollbar-none flex gap-5 overflow-x-auto">
      {PAGES.map(([href, label]) => {
        const on = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={on ? "page" : undefined} className={cn("flex items-center gap-1.5 border-b-[3px] py-3 font-bold whitespace-nowrap", on ? "border-ink" : "border-transparent text-ink-2 hover:text-ink")}>
            {label}
            {href === "/admin/reports" && openReports ? <span className="min-w-5 rounded-full bg-beet px-1.5 text-center text-xs leading-5 text-paper tabular">{openReports}</span> : null}
          </Link>
        );
      })}
    </nav>
  );
}
