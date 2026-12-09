"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useState } from "react";
import { JarArt } from "@/components/art/JarArt";
import { Reveal } from "@/components/ui/Reveal";

const INSIDE = [
  { name: "Khô bò", accent: "#E0452B", deep: "#5A140A" },
  { name: "Khô gà", accent: "#8DBB2C", deep: "#1F3307" },
  { name: "Khô heo", accent: "#C9773A", deep: "#3A1B07" },
  { name: "Cá cơm", accent: "#F2B705", deep: "#4A3500" },
];

/** Hộp quà: bấm để lật xem bên trong. */
export function GiftCombo() {
  const [open, setOpen] = useState(false);

  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-8" aria-labelledby="gift-title">
      <div className="grid items-center gap-12 overflow-hidden rounded-[36px] bg-[linear-gradient(135deg,#5b1111,#2a0808)] p-8 md:grid-cols-2 md:p-14">
        <Reveal>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-[#E8B64C]">Quà Tết 2027</p>
          <h2 id="gift-title" className="mt-2 font-display text-4xl font-extrabold tracking-tight md:text-6xl">
            Hộp quà đặc sản <br /> 4 vị khô
          </h2>
          <p className="mt-5 max-w-md text-cream/75">
            Hộp cứng phủ nhũ vàng, lót giấy dó, kèm thiệp viết tay. In logo doanh nghiệp cho đơn từ 30 hộp.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/san-pham/hop-qua-tet-dac-san-kho"
              className="rounded-full bg-[#E8B64C] px-7 py-3.5 font-semibold text-ink transition-transform hover:scale-105"
            >
              Xem hộp quà
            </Link>
            <button
              type="button"
              onClick={() => setOpen((o) => !o)}
              className="rounded-full border border-cream/30 px-7 py-3.5 font-semibold hover:bg-cream/10"
              aria-pressed={open}
            >
              {open ? "Đóng hộp" : "Mở hộp xem bên trong"}
            </button>
          </div>
        </Reveal>

        <div className="relative mx-auto h-[380px] w-[300px] [perspective:1200px]" onClick={() => setOpen((o) => !o)}>
          <motion.div
            className="relative h-full w-full cursor-pointer [transform-style:preserve-3d]"
            animate={{ rotateY: open ? 180 : 0 }}
            transition={{ type: "spring", stiffness: 60, damping: 14 }}
          >
            <div className="absolute inset-0 [backface-visibility:hidden]">
              <JarArt name="Hộp quà Tết" accent="#E8B64C" accentDeep="#4A0E0E" shape="box" className="h-full w-full" />
            </div>
            <div className="absolute inset-0 grid grid-cols-2 gap-3 rounded-[18px] bg-[#F4EBDD] p-4 [backface-visibility:hidden] [transform:rotateY(180deg)]">
              {INSIDE.map((it, i) => (
                <motion.div
                  key={it.name}
                  initial={false}
                  animate={open ? { y: 0, opacity: 1 } : { y: 30, opacity: 0 }}
                  transition={{ delay: open ? 0.35 + i * 0.08 : 0 }}
                  className="rounded-xl bg-[#e9dcc6] p-1"
                >
                  <JarArt name={it.name} accent={it.accent} accentDeep={it.deep} weight="150g" className="h-full w-full" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
