type Props = {
  children: React.ReactNode;
};

export default function RecipeContent({
  children,
}: Props) {
  return (
    <div
      className="
        flex
        flex-1
        flex-col

        gap-6

        p-6
      "
    >
      {children}
    </div>
  );
}