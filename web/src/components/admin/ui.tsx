import clsx from "clsx";

export const inputCls =
  "w-full rounded-lg border border-cream/15 bg-ink-2 px-3 py-2 text-[15px] text-cream shadow-[0_1px_1px_rgba(0,0,0,.03)] transition-[border-color,box-shadow] placeholder:text-muted/60 hover:border-cream/25 focus:border-accent focus:outline-none focus:ring-[3px] focus:ring-accent/15";

export function Field({
  label,
  hint,
  children,
  className,
}: {
  label: string;
  hint?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <label className={clsx("block", className)}>
      <span className="mb-1.5 block text-sm font-medium text-cream/90">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

export function Card({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={clsx("rounded-2xl border border-cream/[.08] bg-ink-2 shadow-[0_1px_2px_rgba(0,0,0,.04),0_1px_8px_rgba(0,0,0,.03)]", className)}>{children}</div>
  );
}

export function PageTitle({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <h1 className="font-display text-2xl font-extrabold tracking-tight md:text-[28px]">{children}</h1>
      {aside}
    </div>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <Card className="p-10 text-center text-muted">{children}</Card>;
}
