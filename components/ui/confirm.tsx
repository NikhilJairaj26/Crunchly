"use client";

import { useEffect, useRef } from "react";

import { Button } from "./button";

type Props = {
  open: boolean;
  onClose: () => void;
  title: string;
  body?: React.ReactNode;
  confirmLabel: string;
  danger?: boolean;
  pending?: boolean;
  onConfirm: () => void;
  children?: React.ReactNode;
};

/** Native <dialog>: focus trapping, Escape and backdrop come for free. */
export function ConfirmDialog({ open, onClose, title, body, confirmLabel, danger = true, pending, onConfirm, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
      className="m-auto w-[min(26rem,calc(100vw-2rem))] rounded-[var(--radius-card)] bg-paper p-0 text-ink backdrop:bg-ink/40 backdrop:backdrop-blur-[2px]"
    >
      <div className="p-6">
        <h2 className="display text-2xl">{title}</h2>
        {body ? <div className="mt-2 text-ink-2">{body}</div> : null}
        {children}
        <div className="mt-6 flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose} type="button">
            Cancel
          </Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} pending={pending} type="button">
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
