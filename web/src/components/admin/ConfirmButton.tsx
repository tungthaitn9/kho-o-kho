"use client";

/** Nút gửi form có hỏi xác nhận trước (dùng cho thao tác xoá). */
export function ConfirmButton({ message, children }: { message: string; children: React.ReactNode }) {
  return (
    <button
      onClick={(e) => {
        if (!confirm(message)) e.preventDefault();
      }}
      className="rounded-full px-3 py-1.5 text-sm text-muted hover:text-accent"
    >
      {children}
    </button>
  );
}
