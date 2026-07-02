type DashboardChipProps = {
  children: React.ReactNode;
};

export default function DashboardChip({
  children,
}: DashboardChipProps) {
  return (
    <span
      className="
        inline-flex
        items-center
        rounded-full
        bg-amber-100
        px-4
        py-2
        text-sm
        font-semibold
        text-amber-700
      "
    >
      {children}
    </span>
  );
}