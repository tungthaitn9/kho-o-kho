"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { ViewTransition } from "react";
import { ProductVisual } from "@/components/art/ProductVisual";
import { Particles } from "@/components/stage/Particles";
import { DEFAULT_CONFIG } from "@/lib/stage";
import type { Product } from "@/lib/types";

/** Ảnh lớn trang chi tiết: kéo ngang để xoay hũ, nghiêng theo chuột, hạt nguyên liệu bay quanh. */
export function HeroVisual({ product }: { product: Product }) {
  const reduce = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 80, damping: 20 });
  const smy = useSpring(my, { stiffness: 80, damping: 20 });
  const spin = useMotionValue(0);
  const one = useMotionValue(1);
  const rotY = useTransform([smx, spin] as const, ([x, s]: number[]) => x * 14 + s);
  const rotX = useTransform(smy, (v) => v * -10);

  return (
    <div
      className="relative flex aspect-[4/5] items-center justify-center overflow-clip rounded-[36px]"
      style={{ background: `radial-gradient(90% 80% at 50% 45%, ${product.accent}, ${product.accentDeep} 60%, #0c0806)` }}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== "mouse") return;
        const r = e.currentTarget.getBoundingClientRect();
        mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
        my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
      }}
      onPointerLeave={() => {
        mx.set(0);
        my.set(0);
      }}
    >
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
      <p className="absolute bottom-4 left-0 right-0 text-center text-xs text-cream/60">Kéo ngang để xoay hũ</p>
    </div>
  );
}
