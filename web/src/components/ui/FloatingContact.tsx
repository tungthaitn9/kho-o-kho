"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useState } from "react";

/** Nút Zalo / gọi nổi. Trên mobile chỉ hiện khi đã cuộn qua màn hình đầu để không che Product Stage. */
export function FloatingContact({ zalo, tel }: { zalo: string; tel: string }) {
  const [show, setShow] = useState(true);

  useEffect(() => {
    const update = () => setShow(window.innerWidth >= 768 || window.scrollY > window.innerHeight * 0.7);
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  return (
    <AnimatePresence>
      {show && (zalo || tel) && (
        <motion.div
          data-accent-scope
          initial={{ opacity: 0, scale: 0.6, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.6, y: 20 }}
          className="fixed bottom-24 right-4 z-40 flex flex-col gap-3 md:bottom-28 md:right-5"
        >
          {zalo && (
          <a
            href={zalo}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Chat Zalo"
            className="grid h-12 w-12 place-items-center rounded-full bg-[#0068FF] text-xs font-bold text-white shadow-lg shadow-black/40 transition-transform hover:scale-110 md:h-13 md:w-13 md:text-sm"
          >
            Zalo
          </a>
          )}
          {tel && (
          <a
            href={tel}
            aria-label="Gọi hotline"
            className="grid h-12 w-12 place-items-center rounded-full bg-accent text-ink shadow-lg shadow-black/40 transition-[transform,background-color] duration-700 hover:scale-110 md:h-13 md:w-13"
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
              <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.6a1 1 0 0 1-.25 1l-2.2 2.2Z" />
            </svg>
          </a>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
}
