"use client";

import clsx from "clsx";
import { useFormStatus } from "react-dom";

/** Công tắc Hiện/Ẩn sản phẩm (nằm trong form togglePublished). Bấm là chuyển ngay, mờ đi đến khi lưu xong. */
export function PublishSwitch({ name, published }: { name: string; published: boolean }) {
  const { pending } = useFormStatus();
  const on = pending ? !published : published; // hiện trước trạng thái mới cho cảm giác tức thì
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
      <span className={clsx("relative h-6 w-11 rounded-full transition-colors", on ? "bg-emerald-400" : "bg-cream/15", pending && "opacity-60")}>
        <span className={clsx("absolute top-1 size-4 rounded-full bg-ink transition-all", on ? "left-6" : "left-1 bg-cream/60")} />
      </span>
      <span className={clsx("w-14 text-left", pending ? "text-muted" : on ? "text-emerald-300" : "text-muted")}>
        {pending ? "Đang lưu…" : on ? "Đang hiện" : "Đang ẩn"}
      </span>
    </button>
  );
}
