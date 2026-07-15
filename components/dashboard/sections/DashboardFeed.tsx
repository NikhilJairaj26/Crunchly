type Props = {
  children: React.ReactNode;
};

export default function DashboardFeed({
  children,
}: Props) {
  return (
    <main
      className="
        flex
        flex-col

        gap-20
      "
    >
      {children}
    </main>
  );
}