import type { Product } from "@/lib/types";

export function Reviews({ products, title = "Khách nói gì?" }: { products: Product[]; title?: string }) {
  const items = products.flatMap((p) => p.reviews.map((r) => ({ ...r, product: p.name, accent: p.accent, verified: p.reviewsVerified })));
  if (!items.length) return null;
  const isSample = items.some((i) => !i.verified);
  const row = [...items, ...items];

  return (
    <section className="py-24" aria-labelledby="reviews-title">
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        <h2 id="reviews-title" className="font-display text-4xl font-extrabold tracking-tight md:text-6xl">
          {title}
        </h2>
        {isSample && (
          <p className="mt-2 text-xs text-cream/40">Đang hiển thị đánh giá mẫu — sẽ thay bằng đánh giá thật từ Supabase.</p>
        )}
      </div>
      <div className="marquee mt-10 overflow-hidden [mask-image:linear-gradient(90deg,transparent,#000_8%,#000_92%,transparent)]">
        <ul className="animate-marquee flex w-max gap-5 px-5 [animation-duration:60s]">
          {row.map((r, i) => (
            <li key={i} aria-hidden={i >= items.length} className="w-[320px] shrink-0 rounded-[24px] border border-cream/10 bg-ink-2 p-6">
              <p className="text-[#F2B705]" aria-label={`${r.rating} trên 5 sao`}>
                {"★".repeat(r.rating)}
                <span className="text-cream/20">{"★".repeat(5 - r.rating)}</span>
              </p>
              <p className="mt-3 text-cream/85">“{r.content}”</p>
              <p className="mt-4 text-sm">
                <span className="font-semibold">{r.author}</span>
                <span className="text-cream/50"> · </span>
                <span style={{ color: r.accent }}>{r.product}</span>
              </p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
