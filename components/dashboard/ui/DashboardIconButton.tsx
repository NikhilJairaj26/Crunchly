import Link from "next/link";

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
    <Link
      href={href}
      className="
        inline-flex
        items-center
        gap-3

        rounded-full

        bg-amber-600

        px-6
        py-3

        text-white

        font-semibold

        transition-all
        duration-300

        hover:bg-amber-700
      "
    >
      {icon}

      {children}
    </Link>
  );
}