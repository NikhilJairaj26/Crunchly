type Props = {
  children: React.ReactNode;
};

export default function NavbarContainer({
  children,
}: Props) {
  return (
    <div
      className="
        max-w-7xl
        mx-auto
        px-6
        py-4
        flex
        items-center
        justify-between
        gap-6
      "
    >
      {children}
    </div>
  );
}