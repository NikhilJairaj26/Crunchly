import DashboardGlass from "./DashboardGlass";

type Props = {
  children: React.ReactNode;
  className?: string;
};

export default function DashboardPanel({
  children,
  className = "",
}: Props) {
  return (
    <DashboardGlass
      className={`
        px-8
        py-8

        md:px-10
        md:py-10

        transition-all
        duration-300

        ${className}
      `}
    >
      {children}
    </DashboardGlass>
  );
}