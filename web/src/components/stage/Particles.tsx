"use client";

import { AnimatePresence, motion, type MotionValue, useTransform } from "motion/react";
import { memo } from "react";
import { IngredientIcon } from "@/components/art/IngredientIcon";
import type { StageConfig } from "@/lib/stage";
import type { Ingredient } from "@/lib/types";

/** Vị trí cố định quanh hũ (đơn vị %), độ sâu dùng cho parallax, kích thước px. */
// Tối đa 6 hạt: mỗi hạt là một lớp GPU di chuyển theo chuột — đo trên Intel UHD 630, 10 hạt làm tụt ~10 FPS.
const ANCHORS = [
  { x: -42, y: -30, d: 0.9, s: 64, r: -20 },
  { x: 36, y: -36, d: 0.5, s: 44, r: 30 },
  { x: 44, y: 6, d: 1, s: 70, r: 60 },
  { x: -46, y: 18, d: 0.6, s: 48, r: -50 },
  { x: 22, y: 40, d: 0.7, s: 52, r: -80 },
  { x: -30, y: -48, d: 0.35, s: 30, r: 45 },
];
type Anchor = (typeof ANCHORS)[number];
type Fx = StageConfig["particles"]["enter"];

const EASE_IN = [0.55, 0, 0.9, 0.4] as const;

function variants(a: Anchor, i: number, fx: Fx, far: boolean) {
  const rest = { x: 0, y: 0, rotate: a.r, scale: 1, opacity: far ? 0.45 : 1 };
  const springIn = { type: "spring" as const, stiffness: 70, damping: 13, delay: 0.18 + i * 0.035 };
  switch (fx) {
    case "rain":
      return {
        enter: () => ({ x: -a.x * 1.5, y: -520 - a.d * 200, rotate: a.r - 90, scale: 0.8, opacity: 0 }),
        center: { ...rest, transition: { ...springIn, stiffness: 60, damping: 11, delay: 0.1 + i * 0.07 } },
        exit: () => ({ y: 600, rotate: a.r + 120, opacity: 0, transition: { duration: 0.6, ease: EASE_IN, delay: i * 0.03 } }),
      };
    case "pop":
      return {
        enter: () => ({ x: -a.x * 4, y: -a.y * 4, rotate: a.r - 90, scale: 0, opacity: 0 }),
        center: { ...rest, transition: { type: "spring" as const, stiffness: 160, damping: 11, delay: 0.3 + i * 0.04 } },
        exit: () => ({ x: -a.x * 4, y: -a.y * 4, scale: 0, opacity: 0, transition: { duration: 0.3, delay: i * 0.01 } }),
      };
    case "rise":
      return {
        enter: () => ({ y: 420 + a.d * 150, rotate: a.r + 90, scale: 0.6, opacity: 0 }),
        center: { ...rest, transition: { ...springIn, stiffness: 55, damping: 14 } },
        exit: () => ({ y: -520, rotate: a.r - 90, opacity: 0, transition: { duration: 0.7, ease: EASE_IN, delay: i * 0.02 } }),
      };
    default:
      return {
        enter: (d: number) => ({ x: d * 320 + a.x * 4, y: -260, rotate: a.r - 180, scale: 0.3, opacity: 0 }),
        center: { ...rest, transition: springIn },
        exit: (d: number) => ({
          y: 420 + a.d * 200,
          x: -d * 120,
          rotate: a.r + 220,
          opacity: 0,
          transition: { duration: 0.7, ease: EASE_IN, delay: i * 0.015 },
        }),
      };
  }
}

/**
 * Hiệu năng: chỉ animate transform/opacity, không dùng filter (blur/drop-shadow).
 * Lúc đứng yên không chạy animation nào, trừ khi mẫu bật "trôi nhẹ".
 * Hạt "xa" (d < 0.4) ẩn trên mobile để giảm số lớp.
 */
function Particle({
  kind,
  i,
  dir,
  cfg,
  mx,
  my,
  k,
}: {
  kind: Ingredient;
  i: number;
  dir: number;
  cfg: StageConfig["particles"];
  mx: MotionValue<number>;
  my: MotionValue<number>;
  k: MotionValue<number>;
}) {
  const a = ANCHORS[i];
  const far = a.d < 0.4;
  const px = useTransform(() => mx.get() * 40 * a.d * k.get());
  const py = useTransform(() => my.get() * 40 * a.d * k.get());
  const size = Math.round(a.s * cfg.size);

  return (
    <motion.div
      className={`pointer-events-none absolute will-change-transform ${far ? "max-md:hidden" : ""}`}
      style={{ left: `${50 + a.x}%`, top: `${50 + a.y}%`, width: size, height: size, x: px, y: py, zIndex: a.d > 0.6 ? 30 : 0 }}
    >
      <motion.div
        className="h-full w-full"
        custom={dir}
        variants={variants(a, i, cfg.enter, far)}
        initial="enter"
        animate="center"
        exit="exit"
      >
        <div className={cfg.drift ? "particle-drift h-full w-full" : "h-full w-full"} style={{ animationDelay: `${-i * 0.9}s` }}>
          <IngredientIcon kind={kind} className="h-full w-full" />
        </div>
      </motion.div>
    </motion.div>
  );
}

/** memo: banner cập nhật hũ trước, hạt bay cập nhật ở nhịp sau — không vẽ lại khi props không đổi */
export const Particles = memo(function Particles({
  sceneKey,
  kinds,
  cfg,
  dir,
  mx,
  my,
  k,
}: {
  sceneKey: string;
  kinds: Ingredient[];
  cfg: StageConfig["particles"];
  dir: number;
  mx: MotionValue<number>;
  my: MotionValue<number>;
  /** hệ số parallax theo mẫu */
  k: MotionValue<number>;
}) {
  const count = kinds.length ? cfg.count : 0;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0">
      <AnimatePresence custom={dir}>
        {ANCHORS.slice(0, count).map((_, i) => (
          <Particle key={`${sceneKey}-${i}`} kind={kinds[i % kinds.length]} i={i} dir={dir} cfg={cfg} mx={mx} my={my} k={k} />
        ))}
      </AnimatePresence>
    </div>
  );
});
