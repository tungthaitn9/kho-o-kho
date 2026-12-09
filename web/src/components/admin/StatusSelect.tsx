"use client";

import clsx from "clsx";
import { useTransition } from "react";
import { setOrderStatus } from "@/app/admin/actions";
import { ORDER_STATUSES, statusOf } from "@/lib/admin";

/** Đổi trạng thái đơn ngay khi chọn. */
export function StatusSelect({ id, status }: { id: string; status: string }) {
  const [pending, start] = useTransition();
  return (
    <select
      aria-label="Trạng thái đơn"
      defaultValue={status}
      disabled={pending}
      onChange={(e) => {
        const fd = new FormData();
        fd.set("id", id);
        fd.set("status", e.target.value);
        start(() => setOrderStatus(fd));
      }}
      className={clsx(
        "cursor-pointer rounded-full border-0 py-1 pr-7 pl-3 text-xs font-semibold transition-opacity disabled:opacity-50",
        statusOf(status).tone,
      )}
    >
      {ORDER_STATUSES.map((s) => (
        <option key={s.value} value={s.value} className="bg-ink text-cream">
          {s.label}
        </option>
      ))}
    </select>
  );
}
