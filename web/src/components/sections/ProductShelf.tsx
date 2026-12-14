"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  type MotionStyle,
} from "motion/react";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ProductVisual } from "@/components/art/ProductVisual";
import { useCart } from "@/components/cart/CartProvider";
import { flyToCart } from "@/components/cart/CartFx";
import { AnimatedPrice } from "@/components/ui/AnimatedPrice";
import { Reveal } from "@/components/ui/Reveal";
import { SpiceMeter } from "@/components/ui/SpiceMeter";
import { defaultVariantOf } from "@/lib/product-utils";
import { formatVnd } from "@/lib/site";
import type { ShelfSettings, ShelfWood } from "@/lib/stage";
import type { Product } from "@/lib/types";

/** Màu gỗ: mặt trên tấm kệ (tối → sáng), cạnh trước, khung tủ */
const WOOD: Record<ShelfWood, Record<string, string>> = {
  walnut: { "--top": "#4b2c19", "--hi": "#8a5a38", "--face": "#5a341e", "--deep": "#2a170c", "--frame": "#3a2114", "--frame-hi": "#6e4429" },
  oak: { "--top": "#9a7044", "--hi": "#dcb27a", "--face": "#b4864f", "--deep": "#6f4b28", "--frame": "#8a6036", "--frame-hi": "#c99a62" },
  ebony: { "--top": "#1d1614", "--hi": "#4a3b34", "--face": "#2a201c", "--deep": "#0d0907", "--frame": "#17110f", "--frame-hi": "#3e322c" },
};

const spring = { type: "spring", stiffness: 260, damping: 30 } as const;

/**
 * Kệ trưng bày trang chủ (admin → Kệ trưng bày).
 * Mỗi hàng của lưới là một tầng kệ: tấm gỗ + đèn hắt vẽ bằng nền lặp lại theo chiều cao hàng,
 * nên số cột đổi theo màn hình mà tầng kệ vẫn liền một dải.
 * Bấm một hũ → hũ bay từ kệ ra giữa màn hình (tự đo vị trí rồi bay, đóng lại thì bay về đúng chỗ),
 * nền mờ, hiện thông tin và nút thêm vào giỏ.
 */
export function ProductShelf({ products, settings }: { products: Product[]; settings: ShelfSettings }) {
  const [open, setOpen] = useState<string | null>(null);
  /** hũ đang bay về kệ sau khi đóng — giữ ẩn trên kệ tới khi bay xong */
  const [leaving, setLeaving] = useState<string | null>(null);
  const lastFocus = useRef<HTMLElement | null>(null);
  const index = products.findIndex((p) => p.slug === open);
  const current = index >= 0 ? products[index] : null;

  const show = (slug: string) => {
    if (!open) lastFocus.current = document.activeElement as HTMLElement;
    setOpen(slug);
  };
  const close = useCallback(() => {
    setOpen((s) => {
      setLeaving(s);
      return null;
    });
    requestAnimationFrame(() => lastFocus.current?.focus({ preventScroll: true }));
  }, []);
  const step = useCallback(
    (d: number) => setOpen((s) => {
      const i = products.findIndex((p) => p.slug === s);
      return products[(i + d + products.length) % products.length].slug;
    }),
    [products],
  );

  if (!products.length) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-16 md:px-8" aria-labelledby="shelf-title">
      <Reveal className="mx-auto max-w-2xl text-center">
        {settings.eyebrow && (
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-accent transition-colors duration-700">{settings.eyebrow}</p>
        )}
        <h2 id="shelf-title" className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-5xl">
          {settings.title}
        </h2>
        {settings.subtitle && <p className="mt-3 text-cream/70">{settings.subtitle}</p>}
      </Reveal>

        <div
          className="shelf-cabinet relative mt-10 rounded-[30px] p-3 md:p-4"
          style={{ ...WOOD[settings.wood], "--per": settings.perRow } as React.CSSProperties}
        >
          <div className="shelf-back relative overflow-hidden rounded-[20px] px-2 pt-3 pb-12 md:px-5">
            <div aria-hidden className="shelf-lamp" />
            <ul className="shelf-grid relative grid grid-cols-2 md:grid-cols-3 lg:grid-cols-[repeat(var(--per),minmax(0,1fr))]">
              {products.map((p, i) => (
                <ShelfItem key={p.slug} product={p} index={i} hidden={(open ?? leaving) === p.slug} onOpen={() => show(p.slug)} />
              ))}
            </ul>
          </div>
        </div>

        <AnimatePresence onExitComplete={() => setLeaving(null)}>
          {current && (
            <Spotlight
              key="spotlight"
              product={current}
              products={products}
              index={index}
              onClose={close}
              onStep={step}
              onPick={(slug) => setOpen(slug)}
            />
          )}
        </AnimatePresence>
    </section>
  );
}

/* ---------------- Một món trên kệ ---------------- */
function ShelfItem({ product: p, index, hidden, onOpen }: { product: Product; index: number; hidden: boolean; onOpen: () => void }) {
  const reduce = useReducedMotion();
  const rx = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const ry = useSpring(useMotionValue(0), { stiffness: 200, damping: 18 });
  const v = defaultVariantOf(p);

  const tilt = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    ry.set(((e.clientX - r.left) / r.width - 0.5) * 22);
    rx.set(-((e.clientY - r.top) / r.height - 0.5) * 14);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };

  return (
    <li className="shelf-cell relative">
      <motion.div
        className="h-full"
        initial={reduce ? false : { y: -70, opacity: 0 }}
        whileInView={{ y: 0, opacity: 1 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ type: "spring", stiffness: 380, damping: 17, delay: (index % 5) * 0.09 }}
      >
        <button
          type="button"
          onClick={onOpen}
          onPointerMove={tilt}
          onPointerLeave={reset}
          aria-label={`Xem cận cảnh ${p.name}`}
          className="group absolute inset-0 cursor-zoom-in rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-accent/70"
          style={{ perspective: 700 }}
        >
          {/* đèn rọi */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-[6%] top-0 bottom-5 opacity-40 transition-opacity duration-500 group-hover:opacity-100"
            style={{ background: `radial-gradient(55% 70% at 50% 0%, ${p.accent}55, transparent 72%)` }}
          />
          {p.badge && (
            <span className="absolute top-11 left-1 z-10 -rotate-6 rounded-full bg-cream px-2 py-0.5 text-[10px] font-bold text-ink shadow md:left-4 md:text-xs">
              {p.badge}
            </span>
          )}
          {/* bóng đổ trên mặt kệ */}
          <span
            aria-hidden
            className="pointer-events-none absolute bottom-[14px] left-1/2 h-4 w-[52%] -translate-x-1/2 rounded-[50%] bg-black/70 blur-md transition-all duration-500 group-hover:w-[38%] group-hover:opacity-50"
          />
          <motion.span
            className="absolute inset-x-[12%] top-12 bottom-[19px] block transition-transform duration-500 ease-out group-hover:-translate-y-3"
            style={{ rotateX: rx, rotateY: ry, transformStyle: "preserve-3d" } as MotionStyle}
          >
            <span data-shelf-jar={p.slug} className={`absolute inset-0 block ${hidden ? "invisible" : ""}`}>
              <ProductVisual product={p} sizes="(max-width: 768px) 40vw, 220px" className="h-full w-full drop-shadow-[0_14px_18px_rgb(0_0_0/0.45)]" />
            </span>
          </motion.span>
        </button>
        {/* thẻ giá treo ở mép kệ */}
        <span
          aria-hidden
          className={`shelf-tag pointer-events-none absolute top-[calc(100%-13px)] left-1/2 z-10 w-[78%] max-w-[190px] -translate-x-1/2 ${index % 2 ? "rotate-[1.5deg]" : "-rotate-[1.5deg]"}`}
        >
          <span className="block truncate text-[11px] font-semibold leading-tight md:text-xs">{p.name}</span>
          <span className="block font-display text-xs font-extrabold leading-tight text-[#b3261e] md:text-sm">{formatVnd(v.price)}</span>
        </span>
      </motion.div>
    </li>
  );
}

/* ---------------- Xem cận cảnh ---------------- */
function Spotlight({
  product: p,
  products,
  index,
  onClose,
  onStep,
  onPick,
}: {
  product: Product;
  products: Product[];
  index: number;
  onClose: () => void;
  onStep: (d: number) => void;
  onPick: (slug: string) => void;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    closeRef.current?.focus({ preventScroll: true });
    return () => {
      root.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      else if (e.key === "ArrowRight") onStep(1);
      else if (e.key === "ArrowLeft") onStep(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose, onStep]);

  const many = products.length > 1;
  const arrow =
    "absolute top-1/2 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full bg-black/35 text-xl text-cream backdrop-blur transition hover:bg-black/60";

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center md:items-center md:p-6" role="dialog" aria-modal="true" aria-label={p.name}>
      <motion.div
        className="absolute inset-0 bg-black/70 backdrop-blur-md"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onClick={onClose}
      />
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, background: `radial-gradient(60% 55% at 35% 45%, ${p.accent}40, transparent 70%)` }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6 }}
      />

      <div className="relative grid max-h-[94dvh] w-full max-w-5xl grid-rows-[auto_1fr] md:grid-cols-[1.1fr_1fr] md:grid-rows-1">
        {/* nền khung — tách riêng để hũ bay ra không bị mờ theo */}
        <motion.div
          className="absolute inset-0 rounded-t-[28px] border border-cream/10 bg-[#120b08] shadow-2xl md:rounded-[32px]"
          initial={{ opacity: 0, y: 40, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 30, scale: 0.97 }}
          transition={{ duration: 0.4, ease: [0.2, 0.8, 0.2, 1] }}
        />

        {/* sân khấu ảnh */}
        <motion.div
          className="relative h-[36dvh] touch-pan-y md:h-[min(640px,86dvh)]"
          onPanEnd={(_, info) => {
            if (many && Math.abs(info.offset.x) > 50 && Math.abs(info.offset.x) > Math.abs(info.offset.y)) onStep(info.offset.x < 0 ? 1 : -1);
          }}
        >
          <motion.div
            className="absolute inset-0 overflow-hidden rounded-t-[28px] md:rounded-l-[32px] md:rounded-tr-none"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, background: `radial-gradient(75% 65% at 50% 42%, ${p.accent}, ${p.accentDeep} 62%, #0c0806)` }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45 }}
          >
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/45 to-transparent" />
            <motion.div
              key={p.slug}
              aria-hidden
              className="absolute bottom-[9%] left-1/2 h-6 w-[46%] -translate-x-1/2 rounded-[50%] bg-black/60 blur-lg"
              initial={{ opacity: 0, scale: 0.6 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.25 }}
            />
          </motion.div>
          <ZoomStage product={p} />
          {many && (
            <>
              <button type="button" onClick={() => onStep(-1)} aria-label="Món trước" className={`${arrow} left-3`}>
                ‹
              </button>
              <button type="button" onClick={() => onStep(1)} aria-label="Món sau" className={`${arrow} right-3`}>
                ›
              </button>
            </>
          )}
        </motion.div>

        {/* thông tin */}
        <motion.div
          className="relative flex min-h-0 flex-col overflow-y-auto p-5 md:p-10"
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 20, transition: { duration: 0.15 } }}
          transition={{ duration: 0.45, delay: 0.12, ease: [0.2, 0.8, 0.2, 1] }}
        >
          <button
            ref={closeRef}
            type="button"
            onClick={onClose}
            aria-label="Đóng"
            className="absolute top-4 right-4 grid size-10 place-items-center rounded-full bg-cream/10 text-lg text-cream transition hover:rotate-90 hover:bg-cream/20"
          >
            ✕
          </button>
          <Details key={p.slug} product={p} position={`${index + 1} / ${products.length}`} />

          {many && (
            <div className="mt-6 border-t border-cream/10 pt-4">
              <p className="mb-2 text-xs text-muted">Cùng kệ <span className="md:hidden">· vuốt ảnh để đổi món</span></p>
              <ul className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
                {products.map((x) => (
                  <li key={x.slug} className="shrink-0">
                    <button
                      type="button"
                      onClick={() => onPick(x.slug)}
                      aria-label={x.name}
                      aria-current={x.slug === p.slug}
                      className={`relative block size-14 overflow-hidden rounded-xl p-1 transition ${
                        x.slug === p.slug ? "ring-2 ring-accent" : "opacity-60 hover:opacity-100"
                      }`}
                      style={{ background: `linear-gradient(160deg, ${x.accent}, ${x.accentDeep})` }}
                    >
                      <ProductVisual product={x} sizes="56px" />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}

type Flight = { slug: string; x: number; y: number; s: number };

/** Hũ lớn: bay từ chỗ của nó trên kệ ra giữa; rê chuột để soi kỹ như trang quần áo — phóng to đúng chỗ con trỏ. */
function ZoomStage({ product: p }: { product: Product }) {
  const reduce = useReducedMotion();
  const box = useRef<HTMLDivElement>(null);
  const [from, setFrom] = useState<Flight | null>(null);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);

  // đo chỗ hũ trên kệ so với khung lớn (trước khi vẽ, nên không bị nháy)
  useLayoutEffect(() => {
    const el = box.current;
    const src = document.querySelector(`[data-shelf-jar="${p.slug}"]`);
    let f: Flight = { slug: p.slug, x: 0, y: 0, s: 1 };
    if (el && src && !reduce) {
      const a = src.getBoundingClientRect();
      const b = el.getBoundingClientRect();
      if (b.height > 0 && a.height > 0) {
        f = { slug: p.slug, x: a.left + a.width / 2 - (b.left + b.width / 2), y: a.top + a.height / 2 - (b.top + b.height / 2), s: a.height / b.height };
      }
    }
     
    setFrom(f);
  }, [p.slug, reduce]);

  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
  };

  return (
    <div
      ref={box}
      className="absolute inset-x-[14%] top-[8%] bottom-[10%] z-10 md:cursor-zoom-in"
      onPointerMove={move}
      onPointerLeave={() => setZoom(null)}
    >
      {from?.slug === p.slug && (
      <motion.div
        key={p.slug}
        className="spotlight-jar absolute inset-0"
        initial={{ x: from.x, y: from.y, scale: from.s }}
        animate={{ x: 0, y: 0, scale: 1 }}
        exit={{ x: from.x, y: from.y, scale: from.s, transition: { type: "spring", stiffness: 300, damping: 32 } }}
        transition={spring}
      >
        <motion.div
          className="h-full w-full"
          animate={{ scale: zoom ? 1.9 : 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 26 }}
          style={{ transformOrigin: zoom ? `${zoom.x}% ${zoom.y}%` : "50% 50%" }}
        >
          <ProductVisual product={p} priority sizes="(max-width: 768px) 75vw, 460px" className="h-full w-full drop-shadow-[0_30px_30px_rgb(0_0_0/0.5)]" />
        </motion.div>
      </motion.div>
      )}
    </div>
  );
}

function Details({ product: p, position }: { product: Product; position: string }) {
  const { add } = useCart();
  const [sku, setSku] = useState(() => defaultVariantOf(p).sku);
  const [added, setAdded] = useState(0);
  const v = p.variants.find((x) => x.sku === sku) ?? defaultVariantOf(p);

  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1600);
    return () => clearTimeout(t);
  }, [added]);

  const onAdd = (btn: HTMLElement) => {
    add({ sku: v.sku, slug: p.slug, name: p.name, label: v.label, price: v.price, accent: p.accent });
    const jar = btn.closest("[role=dialog]")?.querySelector(".spotlight-jar");
    flyToCart(
      { name: p.name, label: v.label, qty: 1, price: v.price, accent: p.accent, accentDeep: p.accentDeep, image: p.packshot },
      jar ?? btn,
    );
    setAdded((n) => n + 1);
  };

  const item = {
    hidden: { opacity: 0, y: 14 },
    show: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.2, 0.8, 0.2, 1] as const } },
  };

  return (
    <motion.div initial="hidden" animate="show" variants={{ show: { transition: { staggerChildren: 0.06, delayChildren: 0.15 } } }}>
      <motion.p variants={item} className="pr-12 text-xs font-semibold uppercase tracking-[0.25em] text-muted">
        Món {position}
      </motion.p>
      <motion.div variants={item} className="mt-3 flex flex-wrap items-center gap-3">
        {p.badge && <span className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink">{p.badge}</span>}
        <SpiceMeter level={p.spiceLevel} />
      </motion.div>
      <motion.h3 variants={item} className="mt-2 font-display text-[1.75rem] font-extrabold leading-tight md:mt-3 md:text-5xl">
        {p.name}
      </motion.h3>
      <motion.p variants={item} className="mt-1 text-lg text-cream/80">
        {p.flavor}
      </motion.p>
      {p.shortDesc && (
        <motion.p variants={item} className="mt-3 line-clamp-2 text-sm leading-relaxed text-cream/65 md:mt-4 md:line-clamp-none">
          {p.shortDesc}
        </motion.p>
      )}

      {p.variants.length > 1 && (
        <motion.div variants={item} className="mt-5 flex flex-wrap gap-2" role="radiogroup" aria-label="Chọn khối lượng">
          {p.variants.map((x) => (
            <button
              key={x.sku}
              type="button"
              role="radio"
              aria-checked={x.sku === v.sku}
              onClick={() => setSku(x.sku)}
              className={`rounded-full border px-4 py-1.5 text-sm transition ${
                x.sku === v.sku ? "border-cream bg-cream font-semibold text-ink" : "border-cream/20 text-cream/80 hover:border-cream/50"
              }`}
            >
              {x.label}
            </button>
          ))}
        </motion.div>
      )}

      <motion.div variants={item} className="mt-4 flex items-end gap-3 md:mt-6">
        <AnimatedPrice value={v.price} className="font-display text-4xl font-extrabold" />
        {v.compareAtPrice && <s className="pb-1 text-cream/45">{formatVnd(v.compareAtPrice)}</s>}
        <span className="pb-1 text-sm text-cream/60">/ {v.label}</span>
      </motion.div>

      <motion.div variants={item} className="mt-4 flex flex-wrap gap-3 md:mt-6">
        <button
          type="button"
          onClick={(e) => onAdd(e.currentTarget)}
          className="flex-1 rounded-full bg-accent px-6 py-3.5 font-semibold text-ink transition hover:brightness-110 active:scale-[0.98]"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={added ? "done" : "add"}
              className="inline-block"
              initial={{ y: 10, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -10, opacity: 0 }}
              transition={{ duration: 0.18 }}
            >
              {added ? "Đã thêm vào giỏ ✓" : "Thêm vào giỏ"}
            </motion.span>
          </AnimatePresence>
        </button>
        <Link
          href={`/san-pham/${p.slug}`}
          className="rounded-full border border-cream/20 px-6 py-3.5 font-semibold text-cream transition hover:border-cream/60"
        >
          Xem chi tiết →
        </Link>
      </motion.div>
    </motion.div>
  );
}
