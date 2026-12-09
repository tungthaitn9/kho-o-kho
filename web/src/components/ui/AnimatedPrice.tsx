"use client";

import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "motion/react";
import { useEffect } from "react";

const fmt = new Intl.NumberFormat("vi-VN");

/** Giá chạy số khi thay đổi. */
export function AnimatedPrice({ value, className }: { value: number; className?: string }) {
  const mv = useMotionValue(value);
  const text = useTransform(mv, (v) => fmt.format(Math.round(v / 1000) * 1000) + "₫");
  const reduce = useReducedMotion();

  useEffect(() => {
    if (reduce) {
      mv.set(value);
      return;
    }
    const c = animate(mv, value, { duration: 0.7, ease: [0.2, 0.8, 0.2, 1] });
    return () => c.stop();
  }, [value, mv, reduce]);

  return <motion.span className={className}>{text}</motion.span>;
}
