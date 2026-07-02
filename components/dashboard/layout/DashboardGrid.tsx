type Props = {
  children: React.ReactNode;
};

export default function DashboardGrid({
  children,
}: Props) {
  return (
    <section
      className="
        grid

        grid-cols-1

        gap-8

        xl:grid-cols-2

        2xl:grid-cols-3

        items-start
      "
    >
      {children}
    </section>
  );
}