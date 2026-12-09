export const ORDER_STATUSES = [
  { value: "new", label: "Đơn mới", tone: "bg-accent text-ink" },
  { value: "confirmed", label: "Đã xác nhận", tone: "bg-amber-300 text-ink" },
  { value: "shipping", label: "Đang giao", tone: "bg-sky-300 text-ink" },
  { value: "done", label: "Hoàn tất", tone: "bg-emerald-400 text-ink" },
  { value: "cancelled", label: "Đã huỷ", tone: "bg-cream/15 text-muted" },
] as const;

export type OrderStatus = (typeof ORDER_STATUSES)[number]["value"];

export const statusOf = (v: string) => ORDER_STATUSES.find((s) => s.value === v) ?? ORDER_STATUSES[0];

const dtf = new Intl.DateTimeFormat("vi-VN", {
  dateStyle: "short",
  timeStyle: "short",
  timeZone: "Asia/Ho_Chi_Minh",
});
export const formatDateTime = (iso: string) => dtf.format(new Date(iso));
