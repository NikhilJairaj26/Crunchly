import { useId } from "react";

import { cn } from "@/lib/cn";

const control =
  "w-full rounded-[var(--radius-field)] border border-line bg-paper px-3.5 text-[0.9375rem] text-ink placeholder:text-ink-3 transition-colors outline-none focus:border-basil focus:ring-2 focus:ring-basil/20 aria-invalid:border-beet disabled:opacity-60";

export function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(control, "h-11", className)} {...props} />;
}

export function Textarea({ className, ...props }: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-24 py-2.5 leading-relaxed", className)} {...props} />;
}

export function Select({ className, ...props }: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return <select className={cn(control, "h-11 appearance-none pr-8", className)} {...props} />;
}

type FieldProps = {
  label: string;
  hint?: string;
  error?: string;
  /** The recipe helper guessed this: show a "Check this" note and a highlight. */
  check?: boolean;
  className?: string;
  children: (props: { id: string; "aria-invalid"?: boolean; "aria-describedby"?: string }) => React.ReactNode;
};

/** Label + control + hint/error, wired up for screen readers. */
export function Field({ label, hint, error, check, className, children }: FieldProps) {
  const id = useId();
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  return (
    <div className={cn("flex flex-col gap-1.5", check && "[&_input]:border-saffron [&_input]:ring-2 [&_input]:ring-saffron/30 [&_textarea]:border-saffron [&_textarea]:ring-2 [&_textarea]:ring-saffron/30", className)}>
      <label htmlFor={id} className="flex items-center gap-2 text-sm font-semibold text-ink">
        {label}
        {check ? <CheckNote /> : null}
      </label>
      {children({ id, "aria-invalid": error ? true : undefined, "aria-describedby": describedBy })}
      {error ? (
        <p id={`${id}-error`} className="text-sm text-beet">
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-ink-3">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Small marker next to anything the recipe helper had to guess. */
export function CheckNote() {
  return <span className="font-hand rounded-[3px] bg-saffron/40 px-1.5 pt-0.5 text-[0.92rem] leading-none font-normal text-ink">check this</span>;
}
