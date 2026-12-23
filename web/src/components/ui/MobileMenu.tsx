"use client";

import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef } from "react";

/** Menu cho điện thoại: nút ☰ trên đầu trang, bấm ra bảng link thả xuống. Phải nằm trong <header> (fixed). */
export function MobileMenu({
  links,
  open,
  setOpen,
}: {
  links: { href: string; label: string }[];
  open: boolean;
  setOpen: (v: boolean) => void;
}) {
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      button.current?.focus();
    };
    // xoay ngang / kéo rộng ra cỡ máy tính thì menu thường đã hiện, đóng bảng này lại
    const wide = window.matchMedia("(min-width: 768px)");
    window.addEventListener("keydown", onKey);
    window.addEventListener("popstate", close);
    wide.addEventListener("change", close);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", close);
      wide.removeEventListener("change", close);
    };
  }, [open, setOpen]);

  const bar = "absolute left-0 h-[1.8px] w-5 rounded-full bg-current transition-[transform,top,opacity] duration-300";

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? "Đóng menu" : "Mở menu"}
        className="grid size-11 shrink-0 place-items-center rounded-full border border-cream/15 bg-ink/70 md:hidden"
      >
        <span aria-hidden className="relative block h-3.5 w-5">
          <span className={`${bar} ${open ? "top-1.5 rotate-45" : "top-0"}`} />
          <span className={`${bar} top-1.5 ${open ? "opacity-0" : ""}`} />
          <span className={`${bar} ${open ? "top-1.5 -rotate-45" : "top-3"}`} />
        </span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            key="backdrop"
            aria-hidden
            onClick={() => setOpen(false)}
            className="fixed inset-0 -z-10 touch-none bg-black/70 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          />
        )}
        {open && (
          <motion.nav
            key="panel"
            id="mobile-menu"
            aria-label="Menu điện thoại"
            className="absolute inset-x-3 top-[calc(100%+4px)] max-h-[calc(100dvh-96px)] overflow-y-auto rounded-3xl border border-cream/10 bg-ink-2 p-2 shadow-2xl shadow-black/60 md:hidden"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
          >
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between rounded-2xl px-4 py-3.5 text-lg font-semibold active:bg-cream/10"
              >
                {l.label}
                <span aria-hidden className="text-accent">→</span>
              </Link>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
}
