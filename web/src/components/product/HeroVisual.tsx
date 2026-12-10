"use client";

import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, type MotionValue } from "motion/react";
import Image from "next/image";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { ProductVisual } from "@/components/art/ProductVisual";
import { Particles } from "@/components/stage/Particles";
import { DEFAULT_CONFIG } from "@/lib/stage";
import type { Product } from "@/lib/types";

/** Mỗi slide hiện bao lâu (giây) rồi tự sang slide kế */
const SLIDE_SECONDS = 5;

/**
 * Ảnh lớn trang chi tiết. Slide đầu: hũ (kéo ngang để xoay, nghiêng theo chuột, hạt bay quanh).
 * Các slide sau: ảnh thực tế của sản phẩm. Viền sáng chạy một vòng quanh khung thì sang slide kế;
 * rê chuột / giữ tay / cuộn khỏi màn hình thì tạm dừng.
 */
export function HeroVisual({ product }: { product: Product }) {
  const reduce = useReducedMotion();
  const photos = product.images ?? [];
  const count = 1 + photos.length;
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(true);
  const [size, setSize] = useState({ w: 0, h: 0 }); // để vẽ viền sáng đúng theo khung bo góc
  const box = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 80, damping: 20 });
  const smy = useSpring(my, { stiffness: 80, damping: 20 });

  useEffect(() => {
    const el = box.current;
    if (!el || count < 2) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.3 });
    io.observe(el);
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => {
      io.disconnect();
      ro.disconnect();
    };
  }, [count]);

  const go = (d: number) => setIndex((i) => (i + d + count) % count);
  const paused = hover || !visible || !!reduce;

  return (
    <div
      ref={box}
      role={count > 1 ? "region" : undefined}
      aria-roledescription={count > 1 ? "trình chiếu" : undefined}
      aria-label={count > 1 ? `Ảnh ${product.name}` : undefined}
      tabIndex={count > 1 ? 0 : undefined}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      className="group/hero @container relative flex aspect-[4/5] items-center justify-center overflow-clip rounded-[36px] outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
      style={{ background: `radial-gradient(90% 80% at 50% 45%, ${product.accent}, ${product.accentDeep} 60%, #0c0806)` }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setHover(true)}
      onPointerDown={() => setHover(true)}
      onPointerUp={(e) => e.pointerType !== "mouse" && setHover(false)}
      onPointerCancel={() => setHover(false)}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse" || index !== 0) return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
        my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        setHover(false);
        mx.set(0);
        my.set(0);
      }}
    >
      <AnimatePresence initial={false} mode="popLayout">
        {index === 0 ? (
          <motion.div
            key="jar"
            className="absolute inset-0 flex items-center justify-center"
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.04 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          >
            <JarSlide product={product} reduce={!!reduce} smx={smx} smy={smy} />
          </motion.div>
        ) : (
          <motion.div
            key={photos[index - 1].url}
            className="absolute inset-0 touch-pan-y overflow-hidden"
            // vuốt ngang trên ảnh để chuyển ảnh (trên hũ thì vuốt là xoay hũ)
            onPanEnd={(_, info) => Math.abs(info.offset.x) > 50 && go(info.offset.x < 0 ? 1 : -1)}
            initial={{ opacity: 0, filter: "blur(14px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, filter: "blur(10px)" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* zoom chậm suốt thời gian hiện ảnh (Ken Burns), dừng theo slide */}
            <div
              className="hero-kenburns absolute inset-0"
              style={{
                animationDuration: `${SLIDE_SECONDS + 1}s`,
                animationPlayState: paused ? "paused" : "running",
                transformOrigin: index % 2 ? "30% 40%" : "70% 60%",
              }}
            >
              <Image
                src={photos[index - 1].url}
                alt={photos[index - 1].alt}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover"
                priority={index === 1}
              />
            </div>
            <div aria-hidden className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/70 via-black/25 to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>

      {count > 1 && (
        <>
          {/* Viền sáng chạy một vòng quanh khung ảnh: chạy hết vòng thì sang slide kế */}
          {size.w > 0 && (
            <svg
              aria-hidden
              className="pointer-events-none absolute inset-0 z-30 overflow-visible"
              width={size.w}
              height={size.h}
              viewBox={`0 0 ${size.w} ${size.h}`}
            >
              <rect x="1.5" y="1.5" width={size.w - 3} height={size.h - 3} rx="34.5" fill="none" stroke="rgb(255 255 255 / 0.12)" strokeWidth="1.5" />
              <rect
                key={`${index}-${product.slug}`}
                x="1.5"
                y="1.5"
                width={size.w - 3}
                height={size.h - 3}
                rx="34.5"
                fill="none"
                pathLength={100}
                strokeWidth="3"
                strokeLinecap="round"
                className="hero-ring"
                style={{
                  animationDuration: `${SLIDE_SECONDS}s`,
                  animationPlayState: paused ? "paused" : "running",
                }}
                onAnimationEnd={() => go(1)}
              />
            </svg>
          )}

          {/* Chấm: chấm đang xem dài ra thành viên thuốc */}
          <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center">
            <div className="flex items-center gap-1 rounded-full bg-black/30 px-2 py-1.5 ring-1 ring-white/10 backdrop-blur-md">
              {Array.from({ length: count }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-label={i === 0 ? "Xem hũ" : `Xem ảnh ${i}`}
                  aria-current={i === index}
                  className="group/dot grid h-4 cursor-pointer place-items-center px-0.5"
                >
                  <span
                    className={
                      "block h-1.5 rounded-full transition-all duration-500 ease-out " +
                      (i === index
                        ? "w-5 bg-cream shadow-[0_0_8px_rgb(255_236_200/0.8)]"
                        : "w-1.5 bg-cream/40 group-hover/dot:bg-cream/80")
                    }
                  />
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={() => go(-1)}
            aria-label="Ảnh trước"
            className="absolute left-3 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-2xl text-cream opacity-0 backdrop-blur transition-opacity group-hover/hero:opacity-100 focus-visible:opacity-100"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => go(1)}
            aria-label="Ảnh sau"
            className="absolute right-3 top-1/2 z-20 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-black/30 text-2xl text-cream opacity-0 backdrop-blur transition-opacity group-hover/hero:opacity-100 focus-visible:opacity-100"
          >
            ›
          </button>
        </>
      )}

      {/* Chú thích + số thứ tự, nằm trên dải ảnh */}
      <div
        className={
          "pointer-events-none absolute inset-x-0 z-20 flex items-center justify-center gap-2 px-6 text-center text-xs text-cream/85 [text-shadow:0_1px_8px_rgb(0_0_0/0.7)] " +
          (count > 1 ? "bottom-14" : "bottom-4")
        }
      >
        {count > 1 && (
          <span className="flex items-center gap-1 rounded-full bg-black/30 px-2 py-0.5 font-display text-[10px] font-bold tracking-wider tabular-nums backdrop-blur">
            {paused && !reduce && (
              <svg viewBox="0 0 12 12" className="size-2" aria-hidden>
                <rect x="2" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" />
                <rect x="7.4" y="1.5" width="2.6" height="9" rx="1" fill="currentColor" />
              </svg>
            )}
            {index + 1}/{count}
          </span>
        )}
        <span className="truncate">{index === 0 ? "Kéo ngang để xoay hũ" : photos[index - 1].alt || product.name}</span>
      </div>
    </div>
  );
}

/** Slide hũ: kéo ngang để xoay, nghiêng theo chuột, hạt nguyên liệu bay quanh */
function JarSlide({
  product,
  reduce,
  smx,
  smy,
}: {
  product: Product;
  reduce: boolean;
  smx: MotionValue<number>;
  smy: MotionValue<number>;
}) {
  const spin = useMotionValue(0);
  const one = useMotionValue(1);
  const rotY = useTransform([smx, spin] as const, ([x, s]: number[]) => x * 14 + s);
  const rotX = useTransform(smy, (v) => v * -10);

  return (
    <>
      {!reduce && <Particles sceneKey={product.slug} kinds={product.particles} cfg={DEFAULT_CONFIG.particles} dir={1} mx={smx} my={smy} k={one} />}
      <motion.div
        className="relative z-10 h-[72%] w-[60%] cursor-grab touch-pan-y active:cursor-grabbing"
        style={{ perspective: 1000 }}
        onPan={(_, info) => spin.set(Math.max(-35, Math.min(35, info.offset.x / 4)))}
        onPanEnd={() => spin.set(0)}
      >
        <div aria-hidden className="absolute inset-x-[5%] bottom-[-4%] h-[16%] bg-[radial-gradient(closest-side,rgba(0,0,0,.55),transparent)]" />
        <motion.div className="h-full w-full will-change-transform" style={{ rotateY: rotY, rotateX: rotX }}>
          <ViewTransition name={`jar-${product.slug}`} share="morph" default="none">
            <div className="h-full w-full">
              <ProductVisual product={product} priority />
            </div>
          </ViewTransition>
        </motion.div>
      </motion.div>
    </>
  );
}
