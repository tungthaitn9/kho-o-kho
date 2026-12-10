"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { JarArt } from "@/components/art/JarArt";

/** Thông tin sản phẩm vừa thêm, để vẽ hũ bay vào giỏ */
export type CartFxItem = {
  name: string;
  label: string;
  qty: number;
  price: number;
  accent: string;
  accentDeep: string;
  image?: string;
};

type FlyDetail = CartFxItem & { from?: DOMRect };

export const CART_FLY = "cart:fly";
/** Header nghe sự kiện này (detail = số lượng) để nảy icon giỏ và tăng số khi hũ "rơi" vào */
export const CART_ARRIVE = "cart:arrive";

/** Gọi sau khi thêm vào giỏ: hũ bay từ `from` vào icon giỏ rồi nổ sáng ở đó */
export function flyToCart(item: CartFxItem, from?: Element | null) {
  window.dispatchEvent(new CustomEvent<FlyDetail>(CART_FLY, { detail: { ...item, from: from?.getBoundingClientRect() } }));
}

type Flight = { id: number; item: CartFxItem; xs: number[]; ys: number[]; to: { x: number; y: number } };
type Burst = { id: number; x: number; y: number; accent: string; qty: number };

const FLY_SECONDS = 0.95;
const SAMPLES = 28;

/** Điểm trên đường cong bậc hai: bay vút lên rồi chúi xuống icon giỏ */
function arc(from: { x: number; y: number }, to: { x: number; y: number }) {
  const peak = Math.min(from.y, to.y) - Math.max(120, Math.abs(to.x - from.x) * 0.25);
  const c = { x: from.x + (to.x - from.x) * 0.35, y: peak };
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = 0; i <= SAMPLES; i++) {
    const t = i / SAMPLES;
    const u = 1 - t;
    xs.push(u * u * from.x + 2 * u * t * c.x + t * t * to.x);
    ys.push(u * u * from.y + 2 * u * t * c.y + t * t * to.y);
  }
  return { xs, ys };
}

function Thumb({ item, className }: { item: CartFxItem; className?: string }) {
  return item.image ? (
    <span className={`relative block ${className ?? ""}`}>
      <Image src={item.image} alt="" fill sizes="96px" className="object-contain drop-shadow-[0_6px_12px_rgb(0_0_0/0.45)]" />
    </span>
  ) : (
    <JarArt name={item.name} accent={item.accent} accentDeep={item.accentDeep} className={className} />
  );
}

export function CartFx() {
  const [flights, setFlights] = useState<Flight[]>([]);
  const [bursts, setBursts] = useState<Burst[]>([]);
  const seq = useRef(0);
  const landTimers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const arrive = useCallback((item: CartFxItem, at?: { x: number; y: number }) => {
    const id = ++seq.current;
    window.dispatchEvent(new CustomEvent<number>(CART_ARRIVE, { detail: item.qty }));
    if (at) setBursts((b) => [...b, { id, x: at.x, y: at.y, accent: item.accent, qty: item.qty }]);
  }, []);

  /** Hũ chạm giỏ (một lần duy nhất, dù do hiệu ứng xong hay do hẹn giờ dự phòng) */
  const land = useCallback(
    (id: number, item: CartFxItem, to: { x: number; y: number }) => {
      const t = landTimers.current.get(id);
      if (t === undefined) return;
      clearTimeout(t);
      landTimers.current.delete(id);
      setFlights((all) => all.filter((x) => x.id !== id));
      arrive(item, document.hidden ? undefined : to);
    },
    [arrive],
  );

  useEffect(() => {
    const onFly = (e: Event) => {
      const d = (e as CustomEvent<FlyDetail>).detail;
      const { from, ...item } = d;
      const icon = document.getElementById("cart-icon")?.getBoundingClientRect();
      const to = icon ? { x: icon.left + icon.width / 2, y: icon.top + icon.height / 2 } : undefined;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!from || !to || reduce) return arrive(item, reduce ? undefined : to);
      const start = { x: from.left + from.width / 2, y: from.top + from.height / 2 };
      const { xs, ys } = arc(start, to);
      const id = ++seq.current;
      setFlights((f) => [...f, { id, item, xs, ys, to }]);
      // dự phòng: tab bị ẩn thì trình duyệt dừng hiệu ứng, vẫn phải cộng số vào giỏ
      landTimers.current.set(id, setTimeout(() => land(id, item, to), FLY_SECONDS * 1000 + 700));
    };
    window.addEventListener(CART_FLY, onFly);
    return () => window.removeEventListener(CART_FLY, onFly);
  }, [arrive, land]);

  return (
    <>
      {/* Hũ bay theo đường cong, kéo theo đuôi sao chổi */}
      {flights.map((f) => {
        const times = f.xs.map((_, i) => i / SAMPLES);
        return (
          <div key={f.id} aria-hidden className="pointer-events-none fixed inset-0 z-[70]">
            {[5, 4, 3, 2, 1].map((k) => (
              <motion.span
                key={k}
                className="absolute left-0 top-0 rounded-full"
                style={{
                  width: 18 - k * 2,
                  height: 18 - k * 2,
                  marginLeft: -(9 - k),
                  marginTop: -(9 - k),
                  background: `radial-gradient(circle, #fff8e8, ${f.item.accent} 60%, transparent 70%)`,
                  boxShadow: `0 0 ${14 - k}px ${f.item.accent}`,
                }}
                initial={{ x: f.xs[0], y: f.ys[0], opacity: 0 }}
                animate={{ x: f.xs, y: f.ys, opacity: [0, 0.9 - k * 0.12, 0.9 - k * 0.12, 0], scale: [1, 1, 0.4] }}
                transition={{ duration: FLY_SECONDS, ease: [0.55, 0, 0.35, 1], delay: k * 0.035, times }}
              />
            ))}
            <motion.div
              className="absolute left-0 top-0 -ml-9 -mt-11 h-[88px] w-[72px]"
              initial={{ x: f.xs[0], y: f.ys[0] }}
              animate={{
                x: f.xs,
                y: f.ys,
                scale: [1, 1.25, 1.1, 0.2],
                rotate: [0, -18, 12, 200],
                opacity: [1, 1, 1, 0.6],
              }}
              transition={{
                x: { duration: FLY_SECONDS, ease: [0.55, 0, 0.35, 1], times },
                y: { duration: FLY_SECONDS, ease: [0.55, 0, 0.35, 1], times },
                default: { duration: FLY_SECONDS, ease: "easeIn", times: [0, 0.25, 0.6, 1] },
              }}
              onAnimationComplete={() => land(f.id, f.item, f.to)}
              style={{ filter: `drop-shadow(0 0 18px ${f.item.accent})` }}
            >
              <Thumb item={f.item} className="h-full w-full" />
            </motion.div>
          </div>
        );
      })}

      {/* Nổ sáng tại icon giỏ: vòng sóng + tia lấp lánh + "+1" bay lên */}
      {bursts.map((b) => (
        <div
          key={b.id}
          aria-hidden
          className="pointer-events-none fixed z-[71]"
          style={{ left: b.x, top: b.y }}
        >
          <motion.span
            className="absolute -left-6 -top-6 size-12 rounded-full border-2"
            style={{ borderColor: b.accent, boxShadow: `0 0 20px ${b.accent}` }}
            initial={{ scale: 0.3, opacity: 1 }}
            animate={{ scale: 2.6, opacity: 0 }}
            transition={{ duration: 0.65, ease: "easeOut" }}
          />
          <motion.span
            className="absolute -left-6 -top-6 size-12 rounded-full bg-cream/40 blur-md"
            initial={{ scale: 0.2, opacity: 0.9 }}
            animate={{ scale: 1.6, opacity: 0 }}
            transition={{ duration: 0.45, ease: "easeOut" }}
          />
          {Array.from({ length: 12 }, (_, i) => {
            const a = (i / 12) * Math.PI * 2 + (i % 2) * 0.2;
            const r = i % 2 ? 46 : 64;
            return (
              <motion.span
                key={i}
                className="absolute -left-1 -top-1 size-2 rounded-full"
                style={{ background: i % 3 ? b.accent : "#fff6e4", boxShadow: `0 0 8px ${b.accent}` }}
                initial={{ x: 0, y: 0, scale: 1.2, opacity: 1 }}
                animate={{ x: Math.cos(a) * r, y: Math.sin(a) * r + 10, scale: 0, opacity: 0 }}
                transition={{ duration: 0.75, ease: [0.2, 0.8, 0.3, 1] }}
              />
            );
          })}
          <motion.span
            className="absolute -left-8 top-4 w-16 text-center font-display text-lg font-extrabold text-cream [text-shadow:0_2px_10px_rgb(0_0_0/0.6)]"
            initial={{ y: 0, opacity: 0, scale: 0.6 }}
            animate={{ y: 34, opacity: [0, 1, 1, 0], scale: 1 }}
            transition={{ duration: 1.1, ease: "easeOut" }}
            onAnimationComplete={() => setBursts((all) => all.filter((x) => x.id !== b.id))}
          >
            +{b.qty}
          </motion.span>
        </div>
      ))}

    </>
  );
}
