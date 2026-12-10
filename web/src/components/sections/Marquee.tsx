import clsx from "clsx";
import { DEFAULT_MARQUEE, MARQUEE_SECONDS, type MarqueeSettings } from "@/lib/stage";

/** Dải chữ chạy dưới banner. Nội dung, tốc độ, độ nghiêng sửa trong Admin → Hiệu ứng → "Dải chữ chạy". */
export function Marquee({ settings = DEFAULT_MARQUEE }: { settings?: MarqueeSettings }) {
  if (!settings.show || settings.items.length === 0) return null;
  // lặp đủ dài để dải luôn phủ kín màn hình rộng, kể cả khi chỉ có 1–2 dòng
  const repeat = Math.max(2, Math.ceil(8 / settings.items.length));
  const row = Array.from({ length: repeat }, () => settings.items).flat();
  const seconds = Math.round((MARQUEE_SECONDS[settings.speed] * row.length) / 12);
  return (
    <div
      data-accent-scope
      className={clsx(
        "marquee relative overflow-hidden border-y border-black/10 bg-accent py-4 text-ink transition-colors duration-700",
        settings.tilt && "-rotate-1",
      )}
    >
      <div
        className="animate-marquee flex w-max gap-10 whitespace-nowrap font-display text-xl font-extrabold uppercase md:text-2xl"
        style={{ animationDuration: `${Math.max(8, seconds)}s` }}
      >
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
