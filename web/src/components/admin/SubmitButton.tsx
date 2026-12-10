"use client";

import clsx from "clsx";
import { useFormStatus } from "react-dom";

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={clsx("inline-block size-3.5 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent", className)}
    />
  );
}

/**
 * Nút gửi form (server action) tự báo đang xử lý: khoá nút, hiện vòng xoay và chữ "Đang …".
 * Dùng được trong form dựng ở server. Chỉ nút của form đang gửi đổi trạng thái.
 */
export function SubmitButton({
  children,
  pendingText,
  className,
  disabled,
  ...rest
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { pendingText?: React.ReactNode }) {
  const { pending } = useFormStatus();
  return (
    <button
      {...rest}
      disabled={disabled || pending}
      aria-busy={pending || undefined}
      className={clsx(className, pending && "cursor-wait")}
    >
      {pending ? (
        <span className="inline-flex items-center justify-center gap-2">
          <Spinner />
          {pendingText ?? children}
        </span>
      ) : (
        children
      )}
    </button>
  );
}
