import Link from "next/link";
import { ProductVisual } from "@/components/art/ProductVisual";
import { Reveal } from "@/components/ui/Reveal";
import { SpiceMeter } from "@/components/ui/SpiceMeter";
import { defaultVariantOf } from "@/lib/product-utils";
import { formatVnd } from "@/lib/site";
import type { Product } from "@/lib/types";

/** Lưới sản phẩm: link thật (thẻ <a>) tới mọi trang chi tiết — quan trọng cho SEO. */
export function ProductGrid({
  products,
  title = "Tất cả vị khô",
  headingLevel = "h2",
}: {
  products: Product[];
  title?: string;
  headingLevel?: "h1" | "h2";
}) {
  const H = headingLevel;
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8" aria-labelledby="grid-title">
      <Reveal>
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent transition-colors duration-700">Thực đơn</p>
        <H id="grid-title" className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-6xl">
          {title}
        </H>
      </Reveal>
      <ul className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p, i) => {
          const v = defaultVariantOf(p);
          return (
            <li key={p.slug}>
              <Reveal delay={(i % 3) * 0.08}>
                <Link
                  href={`/san-pham/${p.slug}`}
                  className="group relative block overflow-hidden rounded-[28px] p-6 transition-transform duration-500 hover:-translate-y-2"
                  style={{ background: `linear-gradient(160deg, ${p.accent}, ${p.accentDeep} 70%)` }}
                >
                  <div className="flex items-start justify-between">
                    {p.badge ? (
                      <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">{p.badge}</span>
                    ) : (
                      <span />
                    )}
                    <SpiceMeter level={p.spiceLevel} />
                  </div>
                  <div className="mx-auto my-4 h-64 w-48 transition-transform duration-700 ease-out group-hover:-rotate-6 group-hover:scale-110">
                    <ProductVisual product={p} sizes="200px" />
                  </div>
                  <h3 className="font-display text-2xl font-extrabold">{p.name}</h3>
                  <p className="mt-1 text-sm text-cream/80">{p.flavor}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <p>
                      <span className="font-display text-xl font-extrabold">{formatVnd(v.price)}</span>
                      <span className="text-sm text-cream/70"> / {v.label}</span>
                    </p>
                    <span className="grid h-10 w-10 place-items-center rounded-full bg-cream text-ink transition-transform group-hover:rotate-[-45deg]">
                      →
                    </span>
                  </div>
                </Link>
              </Reveal>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
