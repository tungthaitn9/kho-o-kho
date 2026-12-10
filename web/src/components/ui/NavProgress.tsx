"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";

/** armed: đã bấm, đang chờ qua độ trễ mới hiện thanh */
type Phase = "idle" | "armed" | "loading" | "done";

/* Đếm số khung chờ (Suspense fallback) đang hiện: còn khung chờ nghĩa là trang mới chưa tải xong.
   Next đổi địa chỉ ngay khi bắt đầu tải, nên không thể dựa vào địa chỉ để biết lúc xong. */
let waiting = 0;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((l) => l());
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => listeners.delete(l);
};

/** Đặt làm fallback của Suspense bọc nội dung trang: báo cho thanh chuyển trang biết trang chưa xong. */
export function PageWaiting() {
  useLayoutEffect(() => {
    waiting++;
    emit();
    return () => {
      waiting--;
      emit();
    };
  }, []);
  return <div className="min-h-[40vh]" />;
}

/**
 * Thanh sáng mảnh dưới header khi chuyển trang: bấm link nội bộ là chạy từ trái sang phải,
 * trang mới hiện thì chạy hết rồi mờ đi. Chỉ cho chuyển link; thao tác gửi form có loading riêng trong nút.
 */
export function NavProgress({
  delay = 0,
  minMs = 500,
  site = false,
}: {
  /** chỉ hiện thanh nếu trang mới chưa xong sau ngần này ms (trang bán hàng: tránh nháy khi mở tức thì) */
  delay?: number;
  /** đã hiện thì chạy tối thiểu ngần này ms để mắt kịp thấy (admin) */
  minMs?: number;
  /** thanh của trang bán hàng: bỏ qua khi đang ở admin (header bán hàng bị ẩn ở đó) */
  site?: boolean;
} = {}) {
  const pathname = usePathname();
  const search = useSearchParams()?.toString() ?? "";
  const [phase, setPhase] = useState<Phase>("idle");
  const [run, setRun] = useState(0); // đổi key để chạy lại hoạt ảnh từ đầu
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const pending = useSyncExternalStore(subscribe, () => waiting, () => 0);
  const here = pathname + (search ? `?${search}` : "");
  const shown = useRef(here); // địa chỉ của trang đang hiển thị
  const from = useRef(""); // địa chỉ lúc bắt đầu chuyển

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const startedAt = useRef(0);
  // trang mở quá nhanh thì vẫn cho thanh chạy tối thiểu minMs để mắt kịp thấy
  const finish = () => {
    const wait = Math.max(0, minMs - (performance.now() - startedAt.current));
    const done = () =>
      setPhase((p) => {
        if (p === "armed") {
          // xong trước khi kịp hiện thanh: không hiện gì cả
          clear();
          return "idle";
        }
        if (p !== "loading") return p;
        clear();
        timers.current.push(setTimeout(() => setPhase("idle"), 450));
        return "done";
      });
    if (wait > 0 && phaseRef.current === "loading") timers.current.push(setTimeout(done, wait));
    else done();
  };
  const phaseRef = useRef(phase);
  const finishRef = useRef(finish);
  useEffect(() => {
    finishRef.current = finish;
    phaseRef.current = phase;
  });

  // Bắt đầu: bấm vào link nội bộ dẫn tới trang khác, hoặc bấm lùi/tiến của trình duyệt
  useEffect(() => {
    const start = (pop: boolean) => {
      clear();
      // lùi/tiến: Next đã đổi địa chỉ trước cả sự kiện này, nên không so địa chỉ được
      from.current = pop ? "\u0000" : shown.current;
      const show = () => {
        startedAt.current = performance.now();
        setRun((n) => n + 1);
        setPhase("loading");
      };
      if (delay > 0) {
        setPhase("armed");
        timers.current.push(setTimeout(show, delay));
      } else show();
      timers.current.push(setTimeout(() => setPhase("idle"), 15000)); // phòng khi trang không đổi
      // lùi/tiến thường hiện ngay (Next giữ sẵn trang cũ): không còn gì chờ thì chạy hết luôn
      if (pop) timers.current.push(setTimeout(() => waiting === 0 && finishRef.current(), 80));
    };
    const onPop = () => {
      if (site && document.querySelector("[data-admin]")) return;
      start(true);
    };
    const onClick = (e: MouseEvent) => {
      // không xét e.defaultPrevented: <Link> của Next luôn chặn mặc định để tự chuyển trang
      if (site && document.querySelector("[data-admin]")) return;
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || !a.href || a.hasAttribute("download") || (a.target && a.target !== "_self")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname && url.search === location.search) return; // cùng trang / chỉ đổi #
      start(false);
    };
    document.addEventListener("click", onClick);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("click", onClick);
      window.removeEventListener("popstate", onPop);
      clear();
    };
  }, [delay, site]);

  // Kết thúc: đã sang địa chỉ mới và không còn khung chờ nào (nội dung trang mới đã hiện)
  useEffect(() => {
    shown.current = here;
    if (here === from.current || pending > 0) return;
    finishRef.current();
  }, [here, pending]);

  if (phase === "idle" || phase === "armed") return null;
  return (
    <div aria-hidden className="pointer-events-none absolute inset-x-0 -bottom-px z-10 h-[3px] overflow-hidden">
      <div key={run} className={phase === "loading" ? "nav-progress" : "nav-progress nav-progress-done"}>
        <span className="nav-progress-shine" />
      </div>
    </div>
  );
}
