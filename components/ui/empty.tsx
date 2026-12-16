export function Empty({ title, children, action }: { title: string; children?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-wash px-6 py-12 text-center">
      <p className="display text-[2rem] leading-none text-balance">{title}</p>
      {children ? <p className="mx-auto mt-3 max-w-sm text-pretty text-ink-2">{children}</p> : null}
      {action ? <div className="mt-6 flex justify-center">{action}</div> : null}
    </div>
  );
}
