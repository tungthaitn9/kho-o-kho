"use client";

import { usePathname } from "next/navigation";
import { AnimatePresence } from "motion/react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { TetLauncher } from "./TetLauncher";
import { TET_DAY, TetScene, type Phase } from "./TetScene";

/** Khách để yên bao lâu thì màn Tết bắt đầu */
const IDLE_MS = 20_000;
/** Diễn xong thì phải để yên lâu hơn mới diễn lại */
const AGAIN_MS = 90_000;
/** Hết mùa Tết thì thôi (rằm tháng Giêng Đinh Mùi) */
const SEASON_END = new Date("2027-02-21T00:00:00+07:00");
const OFF_KEY = "tet-fx-off";
const noop = () => () => {};
const inSeason = () => Date.now() < SEASON_END.getTime();

/**
 * Hiệu ứng Tết khi khách để yên trang: ngựa Bính Ngọ phi vào chào năm cũ, pháo hoa, rồi dê Đinh Mùi
 * nhảy vào ngậm lì xì. Thử ngay bằng cách thêm `?tet` vào cuối địa chỉ trang.
 * Không chạy ở trang quản trị, khi đang mở hộp thoại, khi khách bật giảm chuyển động hoặc đã chọn tắt.
 */
export function TetIdle() {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase | null>(null);
  const [afterTet, setAfterTet] = useState(false);
  const last = useRef(0);
  const wait = useRef(IDLE_MS);
  const kicked = useRef(false);
  /** khách tự bấm đèn lồng để xem: cuộn trang không làm tắt */
  const [manual, setManual] = useState(false);
  const playing = phase !== null;
  const admin = pathname.startsWith("/admin");
  const season = useSyncExternalStore(noop, inSeason, () => false);

  const start = useCallback((byHand = false) => {
    setAfterTet(Date.now() >= TET_DAY.getTime());
    setManual(byHand);
    setPhase("horse-in");
  }, []);

  // đếm thời gian để yên
  useEffect(() => {
    if (admin) return;
    const off = () => {
      try {
        return localStorage.getItem(OFF_KEY) === "1";
      } catch {
        return false;
      }
    };
    if (off() || Date.now() > SEASON_END.getTime() || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    last.current = Date.now();
    const poke = () => (last.current = Date.now());
    const evs = ["pointermove", "pointerdown", "keydown", "scroll", "wheel", "touchstart"] as const;
    evs.forEach((e) => window.addEventListener(e, poke, { passive: true }));

    // thêm ?tet vào địa chỉ để xem ngay
    const now = !kicked.current && new URLSearchParams(window.location.search).has("tet");
    const kick = now
      ? window.setTimeout(() => {
          kicked.current = true;
          start();
        }, 1500)
      : undefined;

    const tick = window.setInterval(() => {
      if (playing || document.hidden || off()) return;
      if (document.querySelector("dialog[open], [aria-modal='true']")) return poke();
      if (Date.now() - last.current >= wait.current) start();
    }, 1000);

    return () => {
      evs.forEach((e) => window.removeEventListener(e, poke));
      window.clearInterval(tick);
      window.clearTimeout(kick);
    };
  }, [admin, playing, start]);

  // khách thao tác lại (cuộn, bấm phím, bấm chỗ khác) thì cho dê rời sân; rê chuột thì không,
  // để khách còn di chuột tới bấm vào dê
  useEffect(() => {
    if (!phase || phase === "leave") return;
    const bye = (e: Event) => {
      if (manual && e.type !== "keydown" && e.type !== "pointerdown") return;
      if (manual && e instanceof KeyboardEvent && e.key !== "Escape") return;
      if (e.target instanceof Element && e.target.closest("[data-tet-ui]")) return;
      if (document.querySelector('[aria-label="Lì xì đầu năm"]')) return;
      setPhase("leave");
    };
    const evs = ["scroll", "wheel", "touchmove", "keydown", "pointerdown"] as const;
    // chờ một nhịp để cú bấm/cuộn vừa kích hoạt (nếu có) không tắt luôn
    const t = window.setTimeout(() => evs.forEach((e) => window.addEventListener(e, bye, { passive: true })), 400);
    return () => {
      window.clearTimeout(t);
      evs.forEach((e) => window.removeEventListener(e, bye));
    };
  }, [phase, manual]);

  // đổi trang thì dừng
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dừng màn diễn khi đổi trang
    setPhase(null);
  }, [pathname]);

  if (admin || !season) return null;
  if (!phase) {
    // đèn lồng nhỏ ở góc: bấm là xem ngay, kể cả khi khách đã tắt chế độ tự hiện
    return (
      <AnimatePresence>
        <TetLauncher key="launcher" onOpen={() => start(true)} />
      </AnimatePresence>
    );
  }
  return (
    <TetScene
      phase={phase}
      setPhase={setPhase}
      afterTet={afterTet}
      onDone={() => {
        setPhase(null);
        last.current = Date.now();
        wait.current = AGAIN_MS;
      }}
      onNever={() => {
        try {
          localStorage.setItem(OFF_KEY, "1");
        } catch {}
      }}
    />
  );
}
