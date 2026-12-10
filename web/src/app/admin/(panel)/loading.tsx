/** Hiện ngay khi chuyển giữa các trang admin, trong lúc máy chủ lấy dữ liệu. */
export default function Loading() {
  return (
    <div role="status" aria-label="Đang tải" className="animate-pulse space-y-4">
      <div className="h-9 w-56 rounded-lg bg-cream/10" />
      <div className="grid gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-20 rounded-2xl bg-cream/5" />
        ))}
      </div>
    </div>
  );
}
