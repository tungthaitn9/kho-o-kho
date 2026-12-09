"use client";

import { AnimatePresence, motion } from "motion/react";
import { useRef, useState } from "react";
import { createPortal } from "react-dom";
import { JarArt } from "@/components/art/JarArt";
import { useCart } from "@/components/cart/CartProvider";
import { AnimatedPrice } from "@/components/ui/AnimatedPrice";
import { formatVnd } from "@/lib/site";
import type { Product } from "@/lib/types";

type Flyer = { id: number; from: DOMRect; to: DOMRect };

export function BuyBox({ product }: { product: Product }) {
  const { add } = useCart();
  const [sku, setSku] = useState((product.variants.find((v) => v.isDefault) ?? product.variants[0]).sku);
  const [qty, setQty] = useState(1);
  const [flyers, setFlyers] = useState<Flyer[]>([]);
  const btnRef = useRef<HTMLButtonElement>(null);
  const v = product.variants.find((x) => x.sku === sku)!;

  const onAdd = (src?: HTMLElement | null) => {
    add({ sku: v.sku, slug: product.slug, name: product.name, label: v.label, price: v.price, accent: product.accent }, qty);
    const target = document.getElementById("cart-icon");
    const from = (src ?? btnRef.current)?.getBoundingClientRect();
    if (target && from && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setFlyers((f) => [...f, { id: Date.now(), from, to: target.getBoundingClientRect() }]);
    }
  };

  const discount = v.compareAtPrice ? Math.round((1 - v.price / v.compareAtPrice) * 100) : 0;

  return (
    <div>
      <div className="flex items-end gap-3">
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
          whileTap={{ scale: 0.95 }}
          onClick={(e) => onAdd(e.currentTarget)}
          className="h-14 flex-1 rounded-full bg-accent px-8 font-semibold text-ink transition-colors duration-700 hover:brightness-110"
        >
          Thêm vào giỏ — {formatVnd(v.price * qty)}
        </motion.button>
      </div>

      {/* Thanh mua dính đáy trên mobile */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-cream/10 bg-ink/95 p-3 md:hidden">
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-semibold">{product.name}</p>
          <p className="text-xs text-cream/60">{v.label} · {formatVnd(v.price)}</p>
        </div>
        <button type="button" onClick={(e) => onAdd(e.currentTarget)} className="h-12 rounded-full bg-accent px-6 font-semibold text-ink">
          Thêm vào giỏ
        </button>
      </div>

      {flyers.length > 0 &&
        createPortal(
          <AnimatePresence>
            {flyers.map((f) => (
              <motion.div
                key={f.id}
                className="pointer-events-none fixed left-0 top-0 z-[70] h-20 w-16"
                initial={{ x: f.from.left + f.from.width / 2 - 32, y: f.from.top - 40, scale: 1, opacity: 1 }}
                animate={{
                  x: [f.from.left + f.from.width / 2 - 32, (f.from.left + f.to.left) / 2, f.to.left + f.to.width / 2 - 32],
                  y: [f.from.top - 40, Math.min(f.from.top, f.to.top) - 140, f.to.top - 20],
                  scale: [1, 1.1, 0.25],
                  rotate: [0, -20, 20],
                  opacity: [1, 1, 0.4],
                }}
                transition={{ duration: 0.85, ease: [0.5, 0, 0.3, 1] }}
                onAnimationComplete={() => setFlyers((all) => all.filter((x) => x.id !== f.id))}
              >
                <JarArt name={product.name} accent={product.accent} accentDeep={product.accentDeep} className="h-full w-full" />
              </motion.div>
            ))}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  );
}
