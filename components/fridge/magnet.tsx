import { X } from "@phosphor-icons/react/dist/ssr";

import { pantryItem } from "@/lib/pantry";
import { tiltFor } from "@/lib/tilt";
import { cn } from "@/lib/cn";

/** One thing in the fridge, as a magnet. With onRemove it gets a small × to take it off. */
export function Magnet({
  item,
  onRemove,
  onClick,
  ghost,
  animate,
  className,
}: {
  item: string;
  onRemove?: () => void;
  onClick?: () => void;
  /** Outlined, for suggestions you haven't added yet. */
  ghost?: boolean;
  animate?: boolean;
  className?: string;
}) {
  const p = pantryItem(item);
  const label = p?.label ?? item;
  const style = { "--tilt": tiltFor(item, 3) } as React.CSSProperties;
  const cls = cn("magnet text-[0.95rem]", ghost && "is-ghost", animate && "magnet-in", className);

  if (onClick) {
    return (
      <button type="button" onClick={onClick} data-cat={p?.category} className={cn(cls, "pr-3")} style={style}>
        {ghost ? <span aria-hidden>+</span> : null}
        {label}
      </button>
    );
  }
  return (
    <span data-cat={p?.category} className={cls} style={style}>
      {label}
      {onRemove ? (
        <button
          type="button"
          onClick={onRemove}
          aria-label={`Take ${label} off the fridge`}
          className="-my-1 flex size-6 items-center justify-center rounded-md opacity-70 hover:bg-black/10 hover:opacity-100"
        >
          <X size={13} weight="bold" />
        </button>
      ) : null}
    </span>
  );
}
