"use client";

import clsx from "clsx";
import { useFormStatus } from "react-dom";

/**
 * Công tắc Hiện/Ẩn sản phẩm (nằm trong form togglePublished).
 * Bấm là núm gạt sang ngay và xoay ngay trong núm đến khi lưu xong.
 */
export function PublishSwitch({ name, published }: { name: string; published: boolean }) {
  const { pending } = useFormStatus();
  const on = pending ? !published : published;
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-busy={pending || undefined}
      disabled={pending}
      aria-label={`Hiện ${name} trên web`}
      title={published ? "Bấm để ẩn khỏi web" : "Bấm để hiện lên web"}
      className={clsx("flex items-center gap-2 text-sm", pending && "cursor-wait")}
    >
      <span className={clsx("relative h-6 w-11 rounded-full transition-colors", on ? "bg-emerald-400" : "bg-cream/15")}>
        <span
          className={clsx(
            "absolute top-1 grid size-4 place-items-center rounded-full transition-all",
            on ? "left-6 bg-ink" : "left-1 bg-cream/60",
          )}
        >
          {pending && (
            <span
              aria-hidden
              className={clsx(
                "size-3 animate-spin rounded-full border-[1.5px] border-t-transparent",
                on ? "border-emerald-300" : "border-ink",
              )}
            />
          )}
        </span>
      </span>
      <span className={clsx("w-[4.5rem] whitespace-nowrap text-left transition-colors", on ? "text-emerald-300" : "text-muted")}>
        {on ? "Đang hiện" : "Đang ẩn"}
      </span>
    </button>
  );
}
