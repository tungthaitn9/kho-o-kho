"use client";

import {
  AnimatePresence,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import Image from "next/image";
import { ViewTransition, useEffect, useRef, useState } from "react";
import { ProductVisual } from "@/components/art/ProductVisual";
import { Particles } from "@/components/stage/Particles";
import { DEFAULT_CONFIG } from "@/lib/stage";
import type { Product } from "@/lib/types";
import { JarArt } from "@/components/art/JarArt";
import { Lightbox, type LightboxItem } from "./Lightbox";

/** Mỗi slide hiện bao lâu (giây) rồi tự sang slide kế */
const SLIDE_SECONDS = 5;

/**
 * Ảnh lớn trang chi tiết. Slide đầu: hũ (nghiêng nhẹ theo chuột, hạt bay quanh; bấm để xem ảnh thực tế).
 * Các slide sau: ảnh thực tế của sản phẩm. Chấm đang xem dài ra và tự lấp đầy, đầy thì sang slide kế;
 * rê chuột / giữ tay / cuộn khỏi màn hình thì tạm dừng.
 */
export function HeroVisual({ product }: { product: Product }) {
  const reduce = useReducedMotion();
  const photos = product.images ?? [];
  const count = 1 + photos.length;
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [visible, setVisible] = useState(true);
  // ảnh đang mở toàn màn hình; số thứ tự trùng với slide (0 = hũ, 1.. = ảnh thực tế)
  const [viewing, setViewing] = useState<number | null>(null);
  const jarBg = `radial-gradient(80% 70% at 50% 45%, ${product.accent}, ${product.accentDeep} 60%, #0c0806)`;
  const viewItems: LightboxItem[] = [
    product.packshot
      ? {
          url: product.packshot,
          alt: `${product.name} — ${product.flavor}`,
          bg: jarBg,
        }
      : {
          url: "",
          alt: `${product.name} — ${product.flavor}`,
          bg: jarBg,
          art: (
            <JarArt
              name={product.name}
              flavor={product.flavor}
              weight={product.variants[0]?.label}
              accent={product.accent}
              accentDeep={product.accentDeep}
              shape={product.slug.startsWith("hop-qua") ? "box" : "jar"}
              className="h-full w-full"
            />
          ),
        },
    ...photos,
  ];
  const box = useRef<HTMLDivElement>(null);

  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 80, damping: 20 });
  const smy = useSpring(my, { stiffness: 80, damping: 20 });

  useEffect(() => {
    const el = box.current;
    if (!el || count < 2) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), {
      threshold: 0.3,
    });
    io.observe(el);
    return () => io.disconnect();
  }, [count]);

  const go = (d: number) => setIndex((i) => (i + d + count) % count);
  const paused = hover || !visible || !!reduce || viewing !== null;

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
      style={{
        background: `radial-gradient(90% 80% at 50% 45%, ${product.accent}, ${product.accentDeep} 60%, #0c0806)`,
      }}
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
            className="absolute inset-0 flex cursor-zoom-in touch-pan-y items-center justify-center"
            // vuốt ngang để chuyển slide; bấm (không vuốt) để xem ảnh thực tế toàn màn hình
            onPanEnd={
              count > 1
                ? (_, info) =>
                    Math.abs(info.offset.x) > 50 &&
                    go(info.offset.x < 0 ? 1 : -1)
                : undefined
            }
            onTap={() => setViewing(0)}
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
            onPanEnd={(_, info) =>
              Math.abs(info.offset.x) > 50 && go(info.offset.x < 0 ? 1 : -1)
            }
            // chạm/bấm (không vuốt) thì mở ảnh toàn màn hình
            onTap={() => setViewing(index)}
            style={{ cursor: "zoom-in" }}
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
            <div
              aria-hidden
              className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/70 via-black/25 to-transparent"
            />
          </motion.div>
        )}
      </AnimatePresence>

      {count > 1 && (
        <>
          {/* Chấm tiến trình: chấm đang xem dài ra thành viên thuốc, tự lấp đầy rồi sang slide kế */}
          <div className="absolute inset-x-0 bottom-4 z-20 flex justify-center">
            <div className="flex items-center gap-1 rounded-full bg-black/30 px-2 py-1.5 ring-1 ring-white/10 backdrop-blur-md">
              {Array.from({ length: count }, (_, i) => {
                const active = i === index;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={i === 0 ? "Xem hũ" : `Xem ảnh ${i}`}
                    aria-current={active}
                    className="group/dot grid h-4 cursor-pointer place-items-center px-0.5"
                  >
                    <span
                      className={
                        "relative block h-2 overflow-hidden rounded-full transition-all duration-500 ease-out " +
                        (active
                          ? "w-9 bg-cream/35"
                          : "w-2 bg-cream/45 group-hover/dot:bg-cream/80")
                      }
                    >
                      {active && (
                        <span
                          key={`${index}-${product.slug}`}
                          className="hero-fill absolute inset-0 origin-left rounded-full bg-cream"
                          style={{
                            animationDuration: `${SLIDE_SECONDS}s`,
                            animationPlayState: paused ? "paused" : "running",
                          }}
                          onAnimationEnd={() => go(1)}
                        />
                      )}
                    </span>
                  </button>
                );
              })}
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
                <rect
                  x="2"
                  y="1.5"
                  width="2.6"
                  height="9"
                  rx="1"
                  fill="currentColor"
                />
                <rect
                  x="7.4"
                  y="1.5"
                  width="2.6"
                  height="9"
                  rx="1"
                  fill="currentColor"
                />
              </svg>
            )}
            {index + 1}/{count}
          </span>
        )}
        <span className="truncate">
          {index === 0
            ? "Bấm để xem toàn màn hình"
            : photos[index - 1].alt || product.name}
        </span>
      </div>
      <button
        type="button"
        onClick={() => setViewing(index)}
        aria-label="Xem ảnh toàn màn hình"
        className="absolute right-4 top-4 z-20 grid size-10 place-items-center rounded-full bg-black/30 text-cream ring-1 ring-white/15 backdrop-blur-md transition hover:scale-110 hover:bg-black/45"
      >
        <svg
          viewBox="0 0 24 24"
          className="size-4"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
        </svg>
      </button>
      <Lightbox
        images={viewItems}
        name={product.name}
        index={viewing}
        onIndex={setViewing}
        onClose={() => {
          // đóng thì slide nhảy tới ảnh vừa xem
          if (viewing !== null) setIndex(viewing);
          setViewing(null);
        }}
      />
    </div>
  );
}

/** Slide hũ: nghiêng nhẹ theo chuột, hạt nguyên liệu bay quanh */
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
  const one = useMotionValue(1);
  const rotY = useTransform(smx, (v) => v * 14);
  const rotX = useTransform(smy, (v) => v * -10);

  return (
    <>
      {!reduce && (
        <Particles
          sceneKey={product.slug}
          kinds={product.particles}
          cfg={DEFAULT_CONFIG.particles}
          dir={1}
          mx={smx}
          my={smy}
          k={one}
        />
      )}
      <motion.div
        className="relative z-10 h-[72%] w-[60%]"
        style={{ perspective: 1000 }}
      >
        <div
          aria-hidden
          className="absolute inset-x-[5%] bottom-[-4%] h-[16%] bg-[radial-gradient(closest-side,rgba(0,0,0,.55),transparent)]"
        />
        <motion.div
          className="h-full w-full will-change-transform"
          style={{ rotateY: rotY, rotateX: rotX }}
        >
          <ViewTransition
            name={`jar-${product.slug}`}
            share="morph"
            default="none"
          >
            <div className="h-full w-full">
              <ProductVisual product={product} priority />
            </div>
          </ViewTransition>
        </motion.div>
      </motion.div>
    </>
  );
}
