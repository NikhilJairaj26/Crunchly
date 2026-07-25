import Link from "next/link";

import { Button } from "@/components/ui/button";

type DashboardIconButtonProps = {
  href: string;
  icon: React.ReactNode;
  children: React.ReactNode;
};

export default function DashboardIconButton({
  href,
  icon,
  children,
}: DashboardIconButtonProps) {
  return (
    <Button variant="pill" size="pill" asChild>
      <Link href={href}>
        {icon}
        {children}
      </Link>
    </Button>
  );
}
