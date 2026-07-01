type Props = {
  children: React.ReactNode;
};

export default function NavbarBackground({ children }: Props) {
  return (
    <nav
      className="
        sticky
        top-0
        z-50
        border-b
        border-dashed
        border-stone-300
        bg-stone-50
      "
    >
      {children}
    </nav>
  );
}