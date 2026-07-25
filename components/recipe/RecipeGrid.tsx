type Props = {
  children: React.ReactNode;
  dense?: boolean;
  list?: boolean;
  columns?: 2 | 3;
};

export default function RecipeGrid({
  children,
  dense = false,
  list = false,
  columns,
}: Props) {
  if (list) {
    return (
      <div className="space-y-8">
        {children}
      </div>
    );
  }

  if (dense) {
    return (
      <div className="grid grid-cols-1 gap-8 xl:grid-cols-2 2xl:grid-cols-3 items-start">
        {children}
      </div>
    );
  }

  if (columns === 2) {
    return (
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-2">
        {children}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 xl:grid-cols-3">
      {children}
    </div>
  );
}
