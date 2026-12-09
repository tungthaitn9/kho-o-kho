"use client";

import { motion, useMotionValue, useSpring } from "motion/react";
import type { ComponentProps } from "react";

/** Nút "từ tính": hơi bị hút theo con trỏ khi rê gần. */
export function MagneticButton({ className, children, ...rest }: ComponentProps<typeof motion.button>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 250, damping: 15 });
  const sy = useSpring(y, { stiffness: 250, damping: 15 });

  return (
    <motion.button
      type="button"
      style={{ x: sx, y: sy }}
      onPointerMove={(e) => {
        const r = e.currentTarget.getBoundingClientRect();
        x.set((e.clientX - r.left - r.width / 2) * 0.35);
        y.set((e.clientY - r.top - r.height / 2) * 0.35);
      }}
      onPointerLeave={() => {
        x.set(0);
        y.set(0);
      }}
      whileTap={{ scale: 0.92 }}
      className={className}
      {...rest}
    >
      {children}
    </motion.button>
  );
}
