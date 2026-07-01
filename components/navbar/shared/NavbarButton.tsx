"use client";

type Props = {
  children: React.ReactNode;
  onClick?: () => void;
};

export default function NavbarButton({
  children,
  onClick,
}: Props) {
  return (
    <button
      onClick={onClick}
      className="
        relative
        flex
        items-center
        justify-center
        transition-all
        duration-300
      "
    >
      {children}
    </button>
  );
}