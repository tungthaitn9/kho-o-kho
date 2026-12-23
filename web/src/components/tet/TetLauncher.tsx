"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

const SPARKS = [
  { x: -16, y: 18, d: 0 },
  { x: 50, y: 10, d: 0.7 },
  { x: 54, y: 52, d: 1.4 },
  { x: -12, y: 60, d: 2.1 },
];

/**
 * Đèn lồng nhỏ (máy tính: góc trái dưới; điện thoại: treo trên đầu trang, giữa logo và giỏ hàng, để không che chữ): đung đưa, toả sáng, lấp lánh; thỉnh thoảng hé nhãn "Lì xì Tết".
 * Bấm vào để xem ngay màn Tết (ngựa → dê → lì xì với câu chúc).
 */
export function TetLauncher({ onOpen }: { onOpen: () => void }) {
  const [hint, setHint] = useState(false);

  // hé nhãn một lúc sau khi vào trang, rồi cứ ~25 giây lại hé một lần
  useEffect(() => {
    let off: number | undefined;
    const peek = () => {
      setHint(true);
      off = window.setTimeout(() => setHint(false), 3500);
    };
    const first = window.setTimeout(peek, 4000);
    const every = window.setInterval(peek, 25_000);
    return () => {
      window.clearTimeout(first);
      window.clearTimeout(off);
      window.clearInterval(every);
    };
  }, []);

  return (
    <motion.div
      className="fixed top-[9px] right-[158px] z-[51] md:top-auto md:right-auto md:bottom-28 md:left-5 md:z-40"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: -30, opacity: 0, transition: { duration: 0.25 } }}
      transition={{ type: "spring", stiffness: 180, damping: 12, delay: 0.6 }}
    >
      <button
        type="button"
        onClick={onOpen}
        onPointerEnter={() => setHint(true)}
        onPointerLeave={() => setHint(false)}
        aria-label="Mở hiệu ứng Tết và nhận lì xì"
        className="group relative block px-2.5 outline-none md:px-0 focus-visible:ring-2 focus-visible:ring-[#ffd166] rounded-full"
      >
        {/* quầng sáng */}
        <span aria-hidden className="tet-launch-glow absolute top-[42%] left-1/2 size-12 md:size-20 -translate-x-1/2 -translate-y-1/2 rounded-full" />
        {SPARKS.map((s, i) => (
          <span
            key={i}
            aria-hidden
            className="tet-launch-spark absolute hidden md:block size-1.5 rounded-full bg-[#ffe9a8]"
            style={{ left: s.x, top: s.y, animationDelay: `${s.d}s` }}
          />
        ))}
        <span className="tet-lantern relative block transition-transform duration-300 group-hover:scale-110 group-active:scale-95">
          <svg viewBox="0 0 80 150" className="h-[46px] w-auto drop-shadow-[0_6px_10px_rgb(0_0_0/0.5)] md:h-[96px]" aria-hidden>
            <line x1="40" y1="0" x2="40" y2="26" stroke="#ffd166" strokeWidth="3" />
            <rect x="27" y="22" width="26" height="11" rx="2" fill="#ffd166" />
            <ellipse cx="40" cy="70" rx="35" ry="39" fill="#d62828" />
            <ellipse cx="40" cy="70" rx="23" ry="39" fill="none" stroke="#a4161a" strokeWidth="2.5" />
            <ellipse cx="40" cy="70" rx="8" ry="39" fill="none" stroke="#a4161a" strokeWidth="2.5" />
            <ellipse cx="29" cy="54" rx="8" ry="14" fill="#ff6b6b" opacity="0.5" />
            <text x="40" y="80" textAnchor="middle" fontSize="28" fontWeight="800" fill="#ffd166" fontFamily="serif">
              Tết
            </text>
            <rect x="27" y="107" width="26" height="10" rx="2" fill="#ffd166" />
            <path d="M33 117 L31 146 M40 117 L40 148 M47 117 L49 146" stroke="#ffd166" strokeWidth="3" strokeLinecap="round" />
          </svg>
        </span>

        <AnimatePresence>
          {hint && (
            <motion.span
              className="pointer-events-none absolute top-full -right-24 mt-1.5 block whitespace-nowrap md:top-1/2 md:right-auto md:left-full md:mt-0 md:ml-2 md:-translate-y-1/2 rounded-full bg-gradient-to-b from-[#e63946] to-[#a4161a] px-3 py-1.5 text-xs font-bold text-[#ffe9a8] shadow-lg ring-1 ring-[#ffd166]/60"
              initial={{ opacity: 0, x: -8, scale: 0.8 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -6, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 400, damping: 24 }}
            >
              🧧 Bấm nhận lì xì Tết
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </motion.div>
  );
}
