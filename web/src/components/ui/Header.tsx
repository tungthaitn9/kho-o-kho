"use client";

import Link from "next/link";
import { motion, useAnimationControls } from "motion/react";
import { Suspense, useEffect, useState } from "react";
import { CART_ARRIVE, CART_FLY } from "@/components/cart/CartFx";
import { useCart } from "@/components/cart/CartProvider";
import { site } from "@/lib/site";
import { MobileMenu } from "./MobileMenu";
import { NavProgress } from "./NavProgress";

const NAV = [
  { href: "/san-pham", label: "Sản phẩm" },
  { href: "/#quy-trinh", label: "Quy trình" },
  { href: "/san-pham/hop-qua-tet-dac-san-kho", label: "Quà Tết" },
  { href: "/lien-he", label: "Liên hệ" },
];
const MOBILE_NAV = [{ href: "/", label: "Trang chủ" }, ...NAV];

export function Header() {
  const { count } = useCart();
  const controls = useAnimationControls();
  const [scrolled, setScrolled] = useState(false);
  const [menu, setMenu] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // số trên giỏ chỉ tăng khi hũ bay tới nơi; lúc đó icon giỏ nảy lên
  const [inFlight, setInFlight] = useState(0);
  const shown = Math.max(0, count - inFlight);
  useEffect(() => {
    const onFly = (e: Event) => setInFlight((n) => n + (e as CustomEvent<{ qty: number }>).detail.qty);
    const onArrive = (e: Event) => {
      setInFlight((n) => Math.max(0, n - (e as CustomEvent<number>).detail));
      controls.start({ scale: [1, 1.3, 0.88, 1.06, 1], rotate: [0, -10, 7, -3, 0], transition: { duration: 0.65 } });
    };
    window.addEventListener(CART_FLY, onFly);
    window.addEventListener(CART_ARRIVE, onArrive);
    return () => {
      window.removeEventListener(CART_FLY, onFly);
      window.removeEventListener(CART_ARRIVE, onArrive);
    };
  }, [controls]);

  return (
    <header
      data-accent-scope
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color] duration-500 ${scrolled ? "border-b border-cream/10 bg-ink/90" : "border-b border-transparent"}`}
    >
      <Suspense>
        <NavProgress site delay={150} minMs={0} />
      </Suspense>
      <div className={`mx-auto flex max-w-7xl items-center justify-between px-5 transition-[padding] duration-500 md:px-8 ${scrolled ? "py-2.5" : "py-4"}`}>
        <Link href="/" className="group flex items-center gap-2" aria-label={`${site.name} — trang chủ`}>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-accent text-ink transition-colors duration-700">
            <svg viewBox="0 0 24 24" className="h-5 w-5" aria-hidden>
              <path d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3-1-3 0-6 1-9z" fill="currentColor" />
            </svg>
          </span>
          <span className="whitespace-nowrap font-display text-lg font-extrabold tracking-tight max-[359px]:hidden">{site.name}</span>
        </Link>

        <nav className="hidden items-center gap-8 text-sm text-cream/80 md:flex" aria-label="Điều hướng chính">
          {NAV.map((l) => (
            <Link key={l.href} href={l.href} className="hover:text-cream">{l.label}</Link>
          ))}
        </nav>

        <div className="flex items-center gap-2">
        <motion.div animate={controls} id="cart-icon">
          <Link
            href="/gio-hang"
            className="relative flex h-11 items-center gap-2 rounded-full border border-cream/15 bg-ink/70 px-4 text-sm hover:border-accent"
            aria-label={`Giỏ hàng, ${count} sản phẩm`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
              <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8Z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            <span className="hidden sm:inline">Giỏ hàng</span>
            <motion.span
              key={shown}
              initial={{ scale: shown ? 1.6 : 1 }}
              animate={{ scale: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
              className="grid min-w-6 place-items-center rounded-full bg-accent px-1.5 text-xs font-bold text-ink transition-colors duration-700"
            >
              {shown}
            </motion.span>
          </Link>
        </motion.div>
        <MobileMenu links={MOBILE_NAV} open={menu} setOpen={setMenu} />
        </div>
      </div>
    </header>
  );
}
