"use client";

import { useEffect } from "react";

/** Đặt màu nhấn toàn trang theo sản phẩm đang xem. */
export function AccentSetter({ accent, accentDeep }: { accent: string; accentDeep: string }) {
  useEffect(() => {
    const s = document.documentElement.style;
    s.setProperty("--accent", accent);
    s.setProperty("--accent-deep", accentDeep);
  }, [accent, accentDeep]);
  return null;
}
