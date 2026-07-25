type Props = {
  children: React.ReactNode;
  dense?: boolean;
};

export default function RecipeGrid({
  children,
  dense = false,
}: Props) {
  return (
    <div
      className={
        dense
          ? "grid grid-cols-1 gap-8 xl:grid-cols-2 2xl:grid-cols-3 items-start"
          : "grid grid-cols-1 gap-8 lg:grid-cols-2 xl:grid-cols-3"
      }
    >
      {children}
    </div>
  );
}
