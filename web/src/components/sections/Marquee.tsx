const ITEMS = [
  "Sấy than thủ công",
  "Không chất bảo quản độc hại",
  "Ship toàn quốc 2–4 ngày",
  "Đổi trả trong 7 ngày",
  "Đã tự công bố sản phẩm",
  "Hũ kín — mở là ăn",
];

export function Marquee() {
  const row = [...ITEMS, ...ITEMS];
  return (
    <div data-accent-scope className="marquee relative -rotate-1 overflow-hidden border-y border-black/10 bg-accent py-4 text-ink transition-colors duration-700">
      <div className="animate-marquee flex w-max gap-10 whitespace-nowrap font-display text-xl font-extrabold uppercase md:text-2xl">
        {[0, 1].map((k) => (
          <div key={k} className="flex gap-10" aria-hidden={k === 1}>
            {row.map((t, i) => (
              <span key={i} className="flex items-center gap-10">
                {t} <span aria-hidden>✦</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
