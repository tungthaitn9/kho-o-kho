"use client";

import clsx from "clsx";
import { LAYOUTS, type Layout } from "@/lib/stage";

/** Sơ đồ thu nhỏ của từng bố cục: khối tròn = hũ, gạch = chữ */
function Sketch({ layout }: { layout: Layout }) {
  const jar = "rounded-md bg-accent/80";
  const line = "h-1 rounded bg-cream/60";
  const text = (w = "w-10") => (
    <div className="space-y-1">
      <div className={clsx(line, "h-1.5", w)} />
      <div className={clsx(line, "w-7 opacity-60")} />
      <div className="h-1.5 w-5 rounded-full bg-cream/80" />
    </div>
  );
  switch (layout) {
    case "mirror":
      return (
        <div className="flex h-full items-center justify-around px-2">
          <div className={clsx(jar, "h-10 w-7")} />
          {text()}
        </div>
      );
    case "center":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-1.5">
          <div className={clsx(jar, "h-8 w-6")} />
          <div className={clsx(line, "h-1.5 w-12")} />
          <div className="h-1.5 w-5 rounded-full bg-cream/80" />
        </div>
      );
    case "coverflow":
      return (
        <div className="flex h-full flex-col items-center justify-center gap-1.5">
          <div className="flex items-center gap-2">
            <div className={clsx(jar, "h-5 w-4 opacity-40")} />
            <div className={clsx(jar, "h-8 w-6")} />
            <div className={clsx(jar, "h-5 w-4 opacity-40")} />
          </div>
          <div className={clsx(line, "h-1.5 w-12")} />
        </div>
      );
    case "orbit":
      return (
        <div className="relative flex h-full flex-col items-center justify-center gap-1">
          <div className="absolute left-1/2 top-[38%] h-7 w-[78%] -translate-x-1/2 -translate-y-1/2 rounded-[50%] border border-cream/25" />
          <div className="relative flex items-end gap-1.5">
            <div className={clsx(jar, "mb-1.5 h-4 w-3 opacity-40")} />
            <div className={clsx(jar, "mb-1 h-5 w-4 opacity-60")} />
            <div className={clsx(jar, "h-8 w-6")} />
            <div className={clsx(jar, "mb-1 h-5 w-4 opacity-60")} />
            <div className={clsx(jar, "mb-1.5 h-4 w-3 opacity-40")} />
          </div>
          <div className={clsx(line, "h-1.5 w-12")} />
        </div>
      );
    case "poster":
      return (
        <div className="relative h-full">
          <div className="absolute inset-x-0 top-3 text-center font-display text-[15px] font-extrabold leading-none text-cream/25">ABC</div>
          <div className={clsx(jar, "absolute left-1/2 top-2 h-11 w-8 -translate-x-1/2")} />
          <div className="absolute bottom-1.5 left-1.5 rounded bg-black/50 p-1">{text("w-7")}</div>
        </div>
      );
    default:
      return (
        <div className="flex h-full items-center justify-around px-2">
          {text()}
          <div className={clsx(jar, "h-10 w-7")} />
        </div>
      );
  }
}

export function LayoutPicker({ value, onChange }: { value: Layout; onChange: (v: Layout) => void }) {
  return (
    <div role="radiogroup" aria-label="Bố cục banner" className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {(Object.keys(LAYOUTS) as Layout[]).map((k) => (
        <button
          key={k}
          type="button"
          role="radio"
          aria-checked={value === k}
          onClick={() => onChange(k)}
          className={clsx(
            "rounded-xl border p-1.5 text-left transition-colors",
            value === k ? "border-cream bg-cream/10" : "border-cream/15 hover:border-cream/40",
          )}
        >
          <div className="h-16 rounded-lg bg-gradient-to-br from-accent-deep to-ink">
            <Sketch layout={k} />
          </div>
          <span className="mt-1.5 block text-xs font-semibold">{LAYOUTS[k].label}</span>
          <span className="block text-[11px] leading-tight text-muted">{LAYOUTS[k].desc}</span>
        </button>
      ))}
    </div>
  );
}
