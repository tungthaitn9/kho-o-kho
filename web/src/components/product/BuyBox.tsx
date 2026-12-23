"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { flyToCart } from "@/components/cart/CartFx";
import { useCart } from "@/components/cart/CartProvider";
import { AnimatedPrice } from "@/components/ui/AnimatedPrice";
import { formatVnd } from "@/lib/site";
import type { Product } from "@/lib/types";

export function BuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const [sku, setSku] = useState((product.variants.find((v) => v.isDefault) ?? product.variants[0]).sku);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(0); // >0: nút đổi thành "Đã thêm" một lúc (mỗi lần bấm tăng 1)
  const btnRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!added) return;
    const t = setTimeout(() => setAdded(0), 1800);
    return () => clearTimeout(t);
  }, [added]);
  const v = product.variants.find((x) => x.sku === sku)!;

  const onAdd = (src?: HTMLElement | null) => {
    add({ sku: v.sku, slug: product.slug, name: product.name, label: v.label, price: v.price, accent: product.accent }, qty);
    flyToCart(
      { name: product.name, label: v.label, qty, price: v.price, accent: product.accent, accentDeep: product.accentDeep, image: product.packshot },
      src ?? btnRef.current,
    );
    setAdded((n) => n + 1);
  };

  const discount = v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0;

  return (
    <div>
      <div className="flex flex-wrap items-end gap-x-3 gap-y-1">
        <AnimatedPrice value={v.price} className="font-display text-5xl font-extrabold" />
        {v.compareAtPrice && <s className="pb-1.5 text-cream/50">{formatVnd(v.compareAtPrice)}</s>}
        {discount > 0 && (
          <span className="mb-2 rounded-full bg-accent px-2.5 py-0.5 text-xs font-bold text-ink">-{discount}%</span>
        )}
      </div>

      <fieldset className="mt-7">
        <legend className="text-sm font-semibold text-cream/80">Quy cách</legend>
        <div className="mt-3 flex flex-wrap gap-3">
          {product.variants.map((x) => {
            const active = x.sku === sku;
            return (
              <label
                key={x.sku}
                className={`relative cursor-pointer rounded-2xl border px-5 py-3 transition-colors ${active ? "border-accent" : "border-cream/15 hover:border-cream/40"}`}
              >
                <input type="radio" name="variant" value={x.sku} checked={active} onChange={() => setSku(x.sku)} className="sr-only" />
                {active && (
                  <motion.span layoutId="variant-pill" className="absolute inset-0 -z-10 rounded-2xl bg-accent/15" transition={{ type: "spring", stiffness: 300, damping: 28 }} />
                )}
                <span className="block font-semibold">{x.label}</span>
                <span className="text-sm text-cream/60">{formatVnd(x.price)}</span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-7 flex flex-wrap items-center gap-3">
        <div className="flex h-14 items-center rounded-full border border-cream/20">
          <button type="button" aria-label="Giảm số lượng" onClick={() => setQty((q) => Math.max(1, q - 1))} className="h-full w-12 text-xl hover:text-accent">
            −
          </button>
          <span className="w-8 text-center font-semibold tabular-nums" aria-live="polite">{qty}</span>
          <button type="button" aria-label="Tăng số lượng" onClick={() => setQty((q) => Math.min(99, q + 1))} className="h-full w-12 text-xl hover:text-accent">
            +
          </button>
        </div>
        <motion.button
          ref={btnRef}
          type="button"
          whileTap={{ scale: 0.94 }}
          onClick={(e) => onAdd(e.currentTarget)}
          className="relative h-14 flex-1 overflow-hidden rounded-full bg-accent px-8 font-semibold text-ink transition-colors duration-700 hover:brightness-110"
        >
          {/* vệt sáng quét qua nút khi bấm */}
          {added > 0 && (
            <motion.span
              key={added}
              aria-hidden
              className="pointer-events-none absolute inset-y-0 -left-1/3 w-1/3 -skew-x-12 bg-gradient-to-r from-transparent via-white/70 to-transparent"
              initial={{ x: "0%" }}
              animate={{ x: "450%" }}
              transition={{ duration: 0.7, ease: "easeOut" }}
            />
          )}
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span
              key={added ? "ok" : "add"}
              className="relative flex items-center justify-center gap-2"
              initial={{ y: 22, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -22, opacity: 0 }}
              transition={{ type: "spring", stiffness: 500, damping: 32 }}
            >
              {added ? (
                <>
                  <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.35, delay: 0.1 }} />
                  </svg>
                  Đã thêm vào giỏ
                </>
              ) : (
                <>Thêm vào giỏ — {formatVnd(v.price * qty)}</>
              )}
            </motion.span>
          </AnimatePresence>
        </motion.button>
      </div>

      {/* Thanh mua dính đáy trên mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-cream/10 bg-ink/95 p-3 md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{product.name}</p>
          <p className="text-xs text-cream/60">{v.label} · {formatVnd(v.price)}</p>
        </div>
        <button type="button" onClick={(e) => onAdd(e.currentTarget)} className="h-12 shrink-0 rounded-full bg-accent px-5 font-semibold text-ink">
          Thêm vào giỏ
        </button>
      </div>

    </div>
  );
}
