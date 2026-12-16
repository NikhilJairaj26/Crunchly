export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="post px-6 py-12 text-center" style={{ "--tilt": "-0.5deg" } as React.CSSProperties}>
      <p className="display text-2xl">{title}</p>
      {children ? <p className="mx-auto mt-2 max-w-sm text-ink-2">{children}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
