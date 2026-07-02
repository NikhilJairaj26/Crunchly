import Link from "next/link";

type Props = {
    href: string;
    children: React.ReactNode;
};

export default function DashboardButton({
    href,
    children,
}: Props) {
    return (
        <Link
            href={href}
            className="
                inline-flex
                items-center
                justify-center

                rounded-full

                bg-amber-600
                hover:bg-amber-700

                text-white
                font-semibold

                px-6
                py-3

                transition-all
                duration-300
            "
        >
            {children}
        </Link>
    );
}