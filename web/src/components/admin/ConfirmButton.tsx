"use client";

import { useFormStatus } from "react-dom";
import { Spinner } from "./SubmitButton";

/** Nút gửi form có hỏi xác nhận trước (dùng cho thao tác xoá); đang xoá thì khoá nút và báo. */
export function ConfirmButton({
  message,
  children,
  pendingText = "Đang xoá…",
}: {
  message: string;
  children: React.ReactNode;
  pendingText?: React.ReactNode;
}) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      aria-busy={pending || undefined}
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
      className="inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm text-muted hover:text-accent disabled:cursor-wait disabled:text-accent"
    >
      {pending && <Spinner />}
      {pending ? pendingText : children}
    </button>
  );
}
