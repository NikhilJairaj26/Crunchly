export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-dashed border-line px-6 py-14 text-center">
      <p className="display text-2xl">{title}</p>
      {children ? <p className="mx-auto mt-2 max-w-sm text-ink-2">{children}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
