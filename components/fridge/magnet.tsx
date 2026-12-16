import { X } from "@phosphor-icons/react/dist/ssr";

import { pantryItem } from "@/lib/pantry";
import { cn } from "@/lib/cn";

type Props = {
  item: string;
  onRemove?: () => void;
  onClick?: () => void;
  /** Plain, for suggestions you haven't added yet. */
  ghost?: boolean;
  animate?: boolean;
  className?: string;
};

/** One thing in the fridge, as a magnet. With onRemove it gets a small × to take it off. */
export function Magnet({ item, onRemove, onClick, ghost, animate, className }: Props) {
  const p = pantryItem(item);
  const label = p?.label ?? item;
  const cls = cn("magnet", ghost && "is-ghost", animate && "magnet-in", className);

  if (onClick) {
    return (
      <button type="button" onClick={onClick} data-cat={p?.category} className={cn(cls, "pr-3")}>
        {ghost ? <span aria-hidden>+</span> : null}
        {label}
      </button>
    );
  }
  return (
    <span data-cat={p?.category} className={cls}>
      {label}
      {onRemove ? (
        <button type="button" onClick={onRemove} aria-label={`Take ${label} off the fridge`} className="-my-1 flex size-7 items-center justify-center rounded-md opacity-80 hover:bg-black/15 hover:opacity-100">
          <X size={13} weight="bold" />
        </button>
      ) : null}
    </span>
  );
}
