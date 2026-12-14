"use client";

import { useEffect } from "react";
import { Spinner } from "./SubmitButton";

/** Thanh lưu dính đáy cột sửa: trạng thái, Hoàn tác, Lưu thay đổi. Còn thay đổi chưa lưu mà rời trang thì hỏi lại. */
export function SaveBar({
  saving,
  dirty,
  status,
  onUndo,
  onSave,
}: {
  saving: boolean;
  dirty: boolean;
  status: { ok: boolean; message: string } | null;
  onUndo: () => void;
  onSave: () => void;
}) {
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <div className="sticky bottom-0 -mx-1 mt-2 flex items-center gap-2 rounded-2xl border border-cream/10 bg-ink-2 p-2.5 shadow-[0_-4px_20px_rgba(0,0,0,.06)]">
      <span className="mr-auto pl-1 text-sm">
        {saving ? (
          <span className="text-muted">Đang lưu…</span>
        ) : dirty ? (
          <span className="font-medium text-amber-700">● Có thay đổi chưa lưu</span>
        ) : status ? (
          <span className={status.ok ? "text-emerald-700" : "text-red-600"}>{status.message}</span>
        ) : (
          <span className="text-muted">Đã lưu</span>
        )}
      </span>
      <button
        type="button"
        disabled={!dirty || saving}
        onClick={onUndo}
        className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-black/5 hover:text-cream disabled:opacity-40"
      >
        Hoàn tác
      </button>
      <button
        type="button"
        disabled={!dirty || saving}
        onClick={onSave}
        className="inline-flex items-center gap-2 rounded-lg bg-cream px-4 py-2 text-sm font-semibold text-ink shadow-sm hover:opacity-90 disabled:opacity-40"
      >
        {saving && <Spinner />}
        Lưu thay đổi
      </button>
    </div>
  );
}
