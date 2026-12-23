"use client";

import Link from "next/link";
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type PanInfo,
  type Variants,
} from "motion/react";
import { ViewTransition, memo, useCallback, useDeferredValue, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { ProductVisual } from "@/components/art/ProductVisual";
import { flyToCart } from "@/components/cart/CartFx";
import { useCart } from "@/components/cart/CartProvider";
import { AnimatedPrice } from "@/components/ui/AnimatedPrice";
import { MagneticButton } from "@/components/ui/MagneticButton";
import { SpiceMeter } from "@/components/ui/SpiceMeter";
import {
  DEFAULT_CONFIG,
  DEFAULT_SETTINGS,
  stageBackground,
  stageWord,
  type JarMove,
  type Layout,
  type StageConfig,
  type StageSettings,
} from "@/lib/stage";
import { applyQuality, qualityStore } from "@/lib/stage-quality";
import type { Product } from "@/lib/types";
import { Particles } from "./Particles";

const EASE = [0.2, 0.8, 0.2, 1] as const;
const EASE_IN = [0.55, 0, 0.9, 0.4] as const;

/** Thumbnail không đổi giữa các cảnh — memo để React không vẽ lại 6 hình SVG mỗi lần chuyển. */
const ThumbVisual = memo(function ThumbVisual({ product }: { product: Product }) {
  return <ProductVisual product={product} />;
});

/* ---------- bố cục tổng ---------- */
type LayoutCls = {
  /** tâm nền theo chiều ngang (%) */
  focus: number;
  ring: string;
  title: string;
  grid: string;
  jarCol: string;
  jarBox: string;
  textCol: string;
  centered: boolean;
  liveMin: string;
  name: string;
  desc: boolean;
};
const SPLIT: LayoutCls = {
  focus: 68,
  ring: "left-1/2 top-[30%] md:left-[68%] md:top-1/2",
  title: "top-[16%] md:top-[12%]",
  grid: "grid-rows-[auto_1fr] pt-20 md:grid-cols-[1fr_1.1fr] md:grid-rows-1 md:pt-0",
  jarCol: "order-1 py-2 md:order-2 md:py-0",
  jarBox: "h-[36svh] w-[min(62vw,300px)] md:h-[62svh] md:w-[min(34vw,440px)]",
  textCol: "order-2 justify-start pb-28 md:order-1 md:justify-center md:pb-24",
  centered: false,
  liveMin: "min-h-[230px] md:min-h-[320px]",
  name: "text-4xl sm:text-5xl md:text-7xl",
  desc: true,
};
const CENTER: LayoutCls = {
  focus: 50,
  ring: "left-1/2 top-[36%]",
  title: "top-[14%] md:top-[9%]",
  grid: "grid-rows-[1fr_auto] pt-20 pb-24 md:pb-28",
  jarCol: "order-1 min-h-0",
  jarBox: "h-[32svh] w-[min(58vw,260px)] md:h-[44svh] md:w-[min(26vw,340px)]",
  textCol: "order-2 items-center text-center",
  centered: true,
  liveMin: "min-h-[190px] md:min-h-[200px]",
  name: "text-4xl md:text-6xl",
  desc: false,
};
const LAYOUT_CLS: Record<Layout, LayoutCls> = {
  split: SPLIT,
  mirror: {
    ...SPLIT,
    focus: 32,
    ring: "left-1/2 top-[30%] md:left-[32%] md:top-1/2",
    grid: "grid-rows-[auto_1fr] pt-20 md:grid-cols-[1.1fr_1fr] md:grid-rows-1 md:pt-0",
    jarCol: "order-1 py-2 md:py-0",
    textCol: "order-2 justify-start pb-28 md:justify-center md:pb-24 md:pl-10",
  },
  center: CENTER,
  coverflow: CENTER,
  orbit: {
    ...CENTER,
    title: "top-[12%] md:top-[8%]",
    jarCol: "order-1 min-h-0 w-full md:pt-4",
  },
  poster: {
    ...CENTER,
    ring: "left-1/2 top-[36%] md:top-[45%]",
    title: "top-[24%] md:top-[30%]",
    grid: "grid-rows-[1fr_auto] pt-20 pb-24 md:block md:pb-0",
    jarCol: "order-1 min-h-0 md:absolute md:inset-0 md:pt-6",
    jarBox: "h-[34svh] w-[min(60vw,280px)] md:h-[64svh] md:w-[min(32vw,420px)]",
    textCol:
      "order-2 md:absolute md:bottom-28 md:left-8 md:w-[400px] md:rounded-3xl md:border md:border-white/10 md:bg-black/40 md:p-6",
    centered: false,
    liveMin: "",
    name: "text-3xl md:text-4xl",
  },
};

/** Hũ mờ hai bên ở bố cục "Băng chuyền" — bấm để chuyển */
function SideJar({ product, side, onClick }: { product: Product; side: -1 | 1; onClick: () => void }) {
  return (
    <AnimatePresence initial={false}>
      <motion.button
        key={product.slug}
        type="button"
        onClick={onClick}
        aria-label={`Xem ${product.name}`}
        className={`absolute top-1/2 z-0 h-[18svh] w-[24vw] -translate-y-1/2 md:h-[30svh] md:w-[min(15vw,200px)] ${
          side < 0 ? "left-[-6%] md:left-[10%]" : "right-[-6%] md:right-[10%]"
        }`}
        initial={{ opacity: 0, x: side * 90, scale: 0.7 }}
        animate={{ opacity: 0.4, x: 0, scale: 0.85 }}
        exit={{ opacity: 0, x: side * -60, scale: 0.7 }}
        whileHover={{ opacity: 0.75, scale: 0.9 }}
        transition={{ duration: 0.6, ease: EASE }}
      >
        <ThumbVisual product={product} />
      </motion.button>
    </AnimatePresence>
  );
}

/* ---------- bố cục "Vòng xoay": các hũ xếp trên vòng tròn 3D ---------- */
/** Số chỗ tối thiểu trên vòng: ít sản phẩm thì lặp lại cho vòng đầy, nhìn thấy nhiều hũ phía sau */
const ORBIT_MIN_SLOTS = 12;

const NARROW_Q = "(max-width: 767px)";
const subscribeNarrow = (cb: () => void) => {
  const m = matchMedia(NARROW_Q);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

type OrbitLook = { falloff: number; fade: number; spread: number };
/** desktop / điện thoại: độ thu nhỏ, độ mờ theo chiều sâu và độ dạt ra hai bên của hũ cạnh */
const LOOK_WIDE: OrbitLook = { falloff: 14, fade: 5, spread: 0.8 };
const LOOK_NARROW: OrbitLook = { falloff: 20, fade: 6, spread: 0.55 };

/**
 * Vị trí một hũ trên vòng (nhìn từ trên xuống): càng xa càng nhỏ, càng mờ và nằm càng cao.
 * Làm tròn để máy chủ và trình duyệt ra cùng một chuỗi style (tránh lệch khi hydrate).
 */
/**
 * Cỡ lớn nhất một hũ đạt tới (hũ đang xem). Hũ được dựng sẵn ở đúng cỡ này rồi chỉ THU NHỎ (scale ≤ 1):
 * ảnh luôn được vẽ ở độ nét đầy đủ một lần, không bao giờ phải phóng to quá cỡ gốc → không phải vẽ lại
 * ảnh giữa lúc xoay (nguyên nhân hũ chính bị mờ rồi "bật" nét, trông như khựng).
 */
const ORBIT_MAX_SCALE = 1.28;

function orbitPose(slot: number, step: number, angle: number, look: OrbitLook) {
  const r = (v: number) => Math.round(v * 1000) / 1000;
  const t = ((slot * step - angle) * Math.PI) / 180;
  const sin = r(Math.sin(t)) + 0;
  const depth = r((Math.cos(t) + 1) / 2) + 0;
  // hũ cạnh bên nhỏ hẳn, hũ xa nhất rất nhỏ; hũ chính được phóng thêm để nổi bật
  const scale = ((1 / (1 + (1 - depth) * look.falloff)) * (1 + 0.28 * depth ** 14)) / ORBIT_MAX_SCALE;
  const y = -(1 - depth) * 0.5;
  const x = Math.sign(sin) * Math.abs(sin) ** look.spread;
  return {
    sin,
    x,
    y,
    scale,
    transform: `translateX(calc(var(--r) * ${x.toFixed(4)})) translateY(calc(var(--r) * ${y.toFixed(4)})) scale(${scale.toFixed(4)})`,
    opacity: String(Math.round((0.15 + 0.85 * depth ** look.fade) * 100) / 100),
    zIndex: String(Math.round(depth * 100)),
    // mấy hũ sát lưng vòng chỉ là chấm mờ: ẩn hẳn cho trình duyệt đỡ vẽ
    visibility: depth < 0.1 ? "hidden" : "visible",
  };
}

const OrbitItem = memo(function OrbitItem({
  product,
  slot,
  priority,
  initial,
  setRef,
  onPick,
}: {
  product: Product;
  slot: number;
  priority: boolean;
  /** style lúc dựng trang; sau đó vòng tự điều khiển (Web Animations) */
  initial: { outer: React.CSSProperties; inner: React.CSSProperties };
  setRef: (slot: number, outer: HTMLElement | null, inner: HTMLElement | null) => void;
  onPick: (slot: number) => void;
}) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    setRef(slot, outer.current, inner.current);
    return () => setRef(slot, null, null);
  }, [slot, setRef]);
  // lớp ngoài: đặt tâm + thứ tự trước/sau; lớp trong: vị trí, cỡ, độ mờ (chạy trên GPU)
  return (
    <span
      ref={outer}
      className="absolute left-1/2 top-[52%] aspect-[3/4] h-[74%] max-w-[46vw] -translate-x-1/2 -translate-y-1/2 md:top-[56%] md:h-[78%]"
      style={initial.outer}
    >
      <button
        ref={inner}
        type="button"
        onClick={() => onPick(slot)}
        aria-label={`Xem ${product.name}`}
        tabIndex={-1}
        className="absolute -inset-[14%] block will-change-transform"
        style={initial.inner}
      >
        <div aria-hidden className="absolute inset-x-[8%] bottom-[-5%] h-[14%] bg-[radial-gradient(closest-side,rgba(0,0,0,.5),transparent)]" />
        <ProductVisual product={product} priority={priority} />
      </button>
    </span>
  );
});

/** thời gian xoay 1 lượt và đường cong chậm dần (giống lò xo cũ nhưng tính sẵn được) */
const SPIN_MS = 900;
const spinEase = (p: number) => 1 - (1 - p) ** 3;

function OrbitRing({
  products,
  index,
  dir,
  reduce,
  onPick,
  onDragEnd,
}: {
  products: Product[];
  index: number;
  dir: number;
  reduce: boolean;
  onPick: (i: number, d: -1 | 1) => void;
  onDragEnd: (e: unknown, info: PanInfo) => void;
}) {
  const n = products.length;
  // điện thoại: phối cảnh sâu hơn để hũ phía sau nhỏ và mờ hẳn, hũ đang xem nổi bật
  const narrow = useSyncExternalStore(subscribeNarrow, () => matchMedia(NARROW_Q).matches, () => false);
  // Lặp danh sách cho đủ chỗ; hũ ở chỗ j là products[j % n], nên mỗi lần chuyển 1 sản phẩm = quay 1 chỗ
  const slots = n * Math.max(1, Math.ceil(ORBIT_MIN_SLOTS / n));
  const step = 360 / slots;
  const last = useRef(index);
  // hàm bấm ổn định (không đổi mỗi lần render) để các hũ không phải vẽ lại khi chuyển cảnh
  const pickRef = useRef(onPick);
  useEffect(() => {
    pickRef.current = onPick;
  });
  const look = narrow ? LOOK_NARROW : LOOK_WIDE;

  /*
   * Xoay vòng bằng Web Animations: mỗi lượt đổi món tính sẵn toàn bộ đường đi của từng hũ (vị trí, cỡ, độ mờ)
   * rồi giao cho GPU chạy. Hũ chính phóng to / hũ cạnh thu nhỏ vẫn mượt kể cả khi JavaScript đang bận
   * dựng chữ, hạt bay của cảnh mới. Chỉ thứ tự trước/sau (z-index) là do trình duyệt đổi, rất nhẹ.
   */
  const outers = useRef<(HTMLElement | null)[]>([]);
  const inners = useRef<(HTMLElement | null)[]>([]);
  const setRef = useCallback((slot: number, o: HTMLElement | null, i: HTMLElement | null) => {
    outers.current[slot] = o;
    inners.current[slot] = i;
  }, []);
  const [initial] = useState(() =>
    Array.from({ length: slots }, (_, j) => {
      const q = orbitPose(j, step, index * step, look);
      return { outer: { zIndex: q.zIndex, visibility: q.visibility }, inner: { transform: q.transform, opacity: q.opacity } } as {
        outer: React.CSSProperties;
        inner: React.CSSProperties;
      };
    }),
  );
  const angleRef = useRef(index * step);
  const run = useRef<{ from: number; to: number; t0: number } | null>(null);
  const anims = useRef<Animation[]>([]);
  const current = useCallback(() => {
    const r = run.current;
    if (!r) return angleRef.current;
    const p = Math.min(1, (performance.now() - r.t0) / SPIN_MS);
    return r.from + (r.to - r.from) * spinEase(p);
  }, []);
  // đặt trạng thái đứng yên (cũng là trạng thái cuối nằm dưới animation)
  const place = useCallback(
    (a: number) => {
      for (let j = 0; j < slots; j++) {
        const o = outers.current[j];
        const i = inners.current[j];
        if (!o || !i) continue;
        const q = orbitPose(j, step, a, look);
        o.style.zIndex = q.zIndex;
        o.style.visibility = q.visibility;
        i.style.transform = q.transform;
        i.style.opacity = q.opacity;
      }
    },
    [slots, step, look],
  );
  const spin = useCallback(
    (to: number) => {
      const from = current();
      anims.current.forEach((x) => x.cancel());
      anims.current = [];
      angleRef.current = to;
      run.current = null;
      place(to);
      if (reduce || Math.abs(to - from) < 0.01) return;
      run.current = { from, to, t0: performance.now() };
      // bán kính vòng ra px (giống --r trong CSS) để keyframe chỉ có số cụ thể → chạy được trên GPU
      const w = window.innerWidth;
      const R = narrow ? 0.52 * w : Math.min(0.44 * w, 700);
      const N = 30;
      for (let j = 0; j < slots; j++) {
        const o = outers.current[j];
        const i = inners.current[j];
        if (!o || !i) continue;
        const move: Keyframe[] = [];
        const order: Keyframe[] = [];
        let seen = false;
        for (let k = 0; k <= N; k++) {
          const q = orbitPose(j, step, from + (to - from) * spinEase(k / N), look);
          move.push({
            offset: k / N,
            opacity: q.opacity,
            transform: `translate3d(${(R * q.x).toFixed(2)}px, ${(R * q.y).toFixed(2)}px, 0) scale(${q.scale.toFixed(4)})`,
          });
          order.push({ offset: k / N, zIndex: q.zIndex, visibility: q.visibility });
          if (q.visibility === "visible") seen = true;
        }
        if (!seen) continue; // hũ nằm khuất suốt lượt xoay: khỏi chạy
        anims.current.push(i.animate(move, { duration: SPIN_MS, easing: "linear" }));
        anims.current.push(o.animate(order, { duration: SPIN_MS, easing: "linear" }));
      }
    },
    [current, place, reduce, narrow, slots, step, look],
  );
  // đổi cỡ màn hình / kiểu điện thoại–máy tính: đặt lại ngay vị trí đúng
  useEffect(() => {
    place(angleRef.current);
    const onResize = () => spin(angleRef.current);
    addEventListener("resize", onResize);
    return () => removeEventListener("resize", onResize);
  }, [place, spin]);
  useEffect(() => () => anims.current.forEach((x) => x.cancel()), []);

  const pick = useCallback(
    (slot: number) => {
      const side = orbitPose(slot, step, current(), look).sin < 0 ? -1 : 1;
      pickRef.current(slot % n, side);
    },
    [n, step, current, look],
  );

  // Xoay theo hướng vừa bấm: → quay tới, ← quay lui
  useEffect(() => {
    const from = last.current;
    last.current = index;
    if (from === index) return;
    let delta = (index - from + n) % n;
    if (dir < 0 && delta > 0) delta -= n;
    spin(angleRef.current + delta * step);
  }, [index, dir, n, step, spin]);

  return (
    <motion.div
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.15}
      onDragEnd={onDragEnd}
      className="relative z-10 h-[36svh] w-full cursor-grab touch-pan-y [--r:52vw] active:cursor-grabbing md:h-full md:min-h-[50svh] md:[--r:min(44vw,700px)]"
    >
      <div className="absolute inset-0">
        {Array.from({ length: slots }, (_, j) => (
          <OrbitItem
            key={j}
            product={products[j % n]}
            slot={j}
            priority={j === 0}
            initial={initial[j]}
            setRef={setRef}
            onPick={pick}
          />
        ))}
      </div>
    </motion.div>
  );
}

/* ---------- hũ sản phẩm ---------- */
const JAR_FROM: Record<JarMove, (d: number) => Record<string, number>> = {
  fly: (d) => ({ x: d * 380, y: -160, rotate: d * 18, scale: 0.7, opacity: 0 }),
  zoom: () => ({ scale: 0.2, opacity: 0 }),
  drop: (d) => ({ y: -700, rotate: d * 8, opacity: 0 }),
  rise: () => ({ y: 520, scale: 0.9, opacity: 0 }),
  flip: (d) => ({ rotateY: d * -100, scale: 0.85, opacity: 0 }),
  spin: (d) => ({ rotate: d * -300, scale: 0.3, opacity: 0 }),
  fade: () => ({ opacity: 0 }),
};
const JAR_TO: Record<JarMove, (d: number) => Record<string, number>> = {
  fly: (d) => ({ x: d * -420, rotate: d * -14, scale: 0.78, opacity: 0 }),
  zoom: () => ({ scale: 1.5, opacity: 0 }),
  drop: (d) => ({ y: 700, rotate: d * -16, opacity: 0 }),
  rise: () => ({ y: -560, opacity: 0 }),
  flip: (d) => ({ rotateY: d * 100, scale: 0.85, opacity: 0 }),
  spin: (d) => ({ rotate: d * 300, scale: 0.3, opacity: 0 }),
  fade: () => ({ opacity: 0 }),
};

function jarVariants(cfg: StageConfig, reduce: boolean): Variants {
  if (reduce) {
    return {
      enter: { opacity: 0 },
      center: { opacity: 1, transition: { duration: 0.3 } },
      exit: { opacity: 0, transition: { duration: 0.2 } },
    };
  }
  const { enter, exit, speed: s, bounce: b } = cfg.jar;
  return {
    enter: (d: number) => JAR_FROM[enter](d),
    center: {
      x: 0,
      y: 0,
      rotate: 0,
      rotateY: 0,
      scale: 1,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 110 * s * s,
        damping: (26 - 20 * b) * s,
        mass: 0.9,
        delay: 0.22,
        opacity: { duration: enter === "drop" ? 0.15 : 0.3 / s, delay: 0.22 },
      },
    },
    exit: (d: number) => ({
      ...JAR_TO[exit](d),
      transition: { duration: (exit === "fade" ? 0.35 : 0.5) / s, ease: exit === "drop" ? EASE_IN : EASE },
    }),
  };
}

/* ---------- các dòng chữ ---------- */
function lineVariants(cfg: StageConfig["text"]): Variants {
  const from = {
    rise: { opacity: 0, y: 28 },
    fade: { opacity: 0 },
    slide: { opacity: 0, x: -48 },
    scale: { opacity: 0, scale: 0.85 },
  }[cfg.effect];
  const out = {
    rise: { opacity: 0, y: -18 },
    fade: { opacity: 0 },
    slide: { opacity: 0, x: 24 },
    scale: { opacity: 0, scale: 1.05 },
  }[cfg.effect];
  return {
    // khai đủ x/y/scale ngay từ đầu để thư viện không phải đọc ngược style từ DOM (gây tính lại bố cục giữa khung)
    hidden: { x: 0, y: 0, scale: 1, ...from },
    show: (i: number) => ({
      opacity: 1,
      x: 0,
      y: 0,
      scale: 1,
      transition: { duration: cfg.effect === "fade" ? 0.8 : 0.6, ease: EASE, delay: cfg.delay + i * cfg.stagger },
    }),
    exit: { ...out, transition: { duration: 0.25 } },
  };
}

/* ---------- chữ nền khổng lồ ---------- */
const WHOLE: Record<string, Variants> = {
  fade: {
    hidden: { opacity: 0 },
    show: { opacity: 1, transition: { duration: 0.9 } },
    exit: { opacity: 0, transition: { duration: 0.4 } },
  },
  slide: {
    hidden: (d: number) => ({ transform: `translateX(${d * 35}%)`, opacity: 0 }),
    show: { transform: "translateX(0%)", opacity: 1, transition: { duration: 0.9, ease: EASE } },
    exit: (d: number) => ({ transform: `translateX(${d * -35}%)`, opacity: 0, transition: { duration: 0.5, ease: EASE } }),
  },
  zoom: {
    hidden: { transform: "scale(1.5)", opacity: 0 },
    show: { transform: "scale(1)", opacity: 1, transition: { duration: 0.9, ease: EASE } },
    exit: { transform: "scale(0.8)", opacity: 0, transition: { duration: 0.4 } },
  },
};

/**
 * Một chữ cái của hiệu ứng "từng chữ". Chữ ẩn (visibility: hidden — giữ chỗ nhưng không vẽ) tới lượt mới hiện,
 * thành lớp GPU riêng (will-change) và chạy Web Animation. Nhờ vậy mỗi khung hình chỉ vẽ thêm đúng một chữ,
 * không phải vẽ dồn ~10 chữ khổng lồ, cũng không làm trình duyệt vẽ lại phần chữ còn lại.
 */
function Letter({ c, i, effect }: { c: string; i: number; effect: "rise" | "pop" }) {
  const ref = useRef<HTMLSpanElement>(null);
  const reduce = useReducedMotion();
  const from = effect === "rise" ? "translateY(110%)" : "translateY(30%) scale(0)";
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const show = () => {
      el.style.willChange = "transform";
      el.style.visibility = "visible";
      el.style.opacity = "1";
      el.style.transform = "none";
    };
    if (reduce) {
      show();
      return;
    }
    let anim: Animation | undefined;
    const t = setTimeout(
      () => {
        anim = el.animate(
          [
            { transform: from, opacity: 0 },
            { transform: "none", opacity: 1 },
          ],
          effect === "rise"
            ? { duration: 700, easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
            : { duration: 520, easing: "cubic-bezier(0.34, 1.56, 0.64, 1)" },
        );
        show(); // trạng thái cuối nằm dưới animation; xong là hiện đúng chỗ
      },
      effect === "rise" ? 100 + i * 30 : 150 + i * 45,
    );
    return () => {
      clearTimeout(t);
      anim?.cancel();
    };
  }, [effect, from, i, reduce]);
  return (
    <span ref={ref} className="inline-block" style={{ visibility: "hidden", opacity: 0, transform: from }}>
      {c === " " ? "\u00A0" : c}
    </span>
  );
}

/** Rời cảnh với hiệu ứng "từng chữ": cả khối chữ đi cùng lúc (một lớp duy nhất) cho nhẹ */
const LETTERS_EXIT: Variants = {
  hidden: { y: "0%", opacity: 1 },
  show: { y: "0%", opacity: 1 },
  exit: { y: "-30%", opacity: 0, transition: { duration: 0.35, ease: EASE } },
};

const BigTitle = memo(function BigTitle({ text, cfg, dir }: { text: string; cfg: StageConfig["title"]; dir: number }) {
  const perLetter = cfg.effect === "rise" || cfg.effect === "pop";
  return (
    <motion.p
      custom={dir}
      variants={perLetter ? LETTERS_EXIT : WHOLE[cfg.effect]}
      initial="hidden"
      animate="show"
      exit="exit"
      className={`absolute inset-x-0 top-0 whitespace-nowrap text-center font-display font-extrabold leading-none tracking-tighter ${
        cfg.look === "solid" ? "text-cream/[0.07]" : "text-outline"
      }`}
    >
      {perLetter
        ? Array.from(text).map((c, i) => <Letter key={i} c={c} i={i} effect={cfg.effect as "rise" | "pop"} />)
        : text.replaceAll(" ", "\u00A0")}
    </motion.p>
  );
});

/** Chữ giới thiệu, giá, nút — memo để lượt cập nhật đầu (chỉ hũ + nền) bỏ qua phần này. */
const SceneText = memo(function SceneText({
  sceneKey,
  product,
  text,
  row,
  layout,
}: {
  sceneKey: string;
  product: Product;
  text: StageConfig["text"];
  row: string;
  layout: LayoutCls;
}) {
  const { add } = useCart();
  const v = product.variants.find((x) => x.isDefault) ?? product.variants[0];
  const lines = useMemo(() => lineVariants(text), [text]);
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div key={sceneKey} initial="hidden" animate="show" exit="exit">
        <motion.div custom={0} variants={lines} className={`mb-3 flex flex-wrap items-center gap-3 ${row}`}>
          {product.badge && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.15, 1], transition: { delay: text.delay + 0.35, duration: 0.45 } }}
              className="rounded-full bg-cream px-3 py-1 text-xs font-bold text-ink"
            >
              {product.badge}
            </motion.span>
          )}
          <SpiceMeter level={product.spiceLevel} />
        </motion.div>

        <motion.h2 custom={1} variants={lines} className={`font-display font-extrabold leading-[0.95] tracking-tight ${row} ${layout.name}`}>
          {product.name}
        </motion.h2>
        <motion.p custom={2} variants={lines} className={`mt-2 ${row} text-base font-semibold text-cream/90 md:mt-3 md:text-xl`}>
          {product.flavor}
        </motion.p>
        {layout.desc && (
          <motion.p custom={3} variants={lines} className="mt-3 hidden max-w-md origin-left text-cream/70 md:block">
            {product.shortDesc}
          </motion.p>
        )}

        <motion.div custom={4} variants={lines} className={`mt-4 flex flex-wrap items-end gap-x-3 gap-y-1 md:mt-6 ${row}`}>
          <AnimatedPrice value={v.price} className="font-display text-3xl font-extrabold md:text-4xl" />
          {v.compareAtPrice && (
            <s className="pb-1 text-cream/50">{new Intl.NumberFormat("vi-VN").format(v.compareAtPrice)}₫</s>
          )}
          <span className="pb-1 text-sm text-cream/60">/ {v.label}</span>
        </motion.div>

        <motion.div custom={5} variants={lines} className={`mt-5 flex flex-wrap gap-3 md:mt-7 ${row}`}>
          <button
            type="button"
            onClick={(e) => {
              add({ sku: v.sku, slug: product.slug, name: product.name, label: v.label, price: v.price, accent: product.accent });
              flyToCart(
                { name: product.name, label: v.label, qty: 1, price: v.price, accent: product.accent, accentDeep: product.accentDeep, image: product.packshot },
                e.currentTarget,
              );
            }}
            className="rounded-full bg-cream px-6 py-3 font-semibold text-ink transition-transform hover:scale-105 active:scale-95 md:px-7 md:py-3.5"
          >
            Thêm vào giỏ
          </button>
          <Link
            href={`/san-pham/${product.slug}`}
            className="group flex items-center gap-2 rounded-full border border-cream/30 px-6 py-3 font-semibold md:px-7 md:py-3.5  transition-colors hover:border-cream hover:bg-cream/10"
          >
            Xem chi tiết
            <span className="transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
});

export function ProductStage({
  products,
  configs = {},
  settings = DEFAULT_SETTINGS,
  replay = 0,
}: {
  products: Product[];
  /** cấu hình hiệu ứng theo slug; thiếu thì dùng mặc định */
  configs?: Record<string, StageConfig>;
  settings?: StageSettings;
  /** đổi số này để phát lại cảnh hiện tại (khung xem trước ở admin) */
  replay?: number;
}) {
  const [index, setIndex] = useState(0);
  const [dir, setDir] = useState(1);
  // rê chuột: dùng ref (không setState) để không vẽ lại cả banner mỗi lần chuột ra/vào hũ
  const hoverRef = useRef(false);
  const [userPaused, setUserPaused] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);
  const reduce = useReducedMotion() ?? false;
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const safeIndex = Math.min(index, products.length - 1);
  const p = products[safeIndex];
  const quality = useSyncExternalStore(qualityStore.subscribe, qualityStore.get, qualityStore.server);
  const rawCfg = configs[p.slug] ?? DEFAULT_CONFIG;
  const cfg = useMemo(() => applyQuality(rawCfg, quality), [rawCfg, quality]);
  const sceneKey = `${p.slug}~${replay}`;
  const paused = !settings.autoplay || userPaused || tabHidden || !inView || reduce;

  // Phần phụ (chữ nền, hạt bay, chữ giới thiệu) cập nhật trễ một nhịp: khung đầu khi bấm chỉ dựng hũ + nền,
  // phần còn lại React dựng ở khung sau → không dồn việc vào một khung hình (tránh rớt khung lúc chuyển cảnh).
  const dIndex = Math.min(useDeferredValue(safeIndex), products.length - 1);
  const dDir = useDeferredValue(dir);
  const dReplay = useDeferredValue(replay);
  const dp = products[dIndex];
  const dCfg = useMemo(() => applyQuality(configs[dp.slug] ?? DEFAULT_CONFIG, quality), [configs, dp.slug, quality]);
  const dKey = `${dp.slug}~${dReplay}`;

  /* ---------- điều hướng ---------- */
  const progress = useMotionValue(0);
  const go = useCallback(
    (next: number, d?: number) => {
      const n = (next + products.length) % products.length;
      setDir(d ?? (next > safeIndex ? 1 : -1));
      setIndex(n);
      progress.set(0);
    },
    [safeIndex, products.length, progress],
  );
  const next = useCallback(() => go(safeIndex + 1, 1), [go, safeIndex]);
  const prev = useCallback(() => go(safeIndex - 1, -1), [go, safeIndex]);

  // Autoplay bằng requestAnimationFrame: tạm dừng khi hover / tab ẩn / ra khỏi màn hình
  const durationMs = cfg.duration * 1000;
  // Không còn tự hạ hiệu ứng theo tốc độ khung hình: vòng hũ chạy trên GPU nên vài khung chậm của JavaScript
  // lúc dựng chữ không làm hình giật, mà trước đây lại khiến chữ nền, hạt bay bị tắt oan.
  useAnimationFrame((_, delta) => {
    if (paused || (settings.pauseOnHover && hoverRef.current) || products.length < 2) return;
    if (document.documentElement.dataset.tetPlaying) return; // màn Tết đang diễn phía trên
    const val = progress.get() + delta / durationMs;
    if (val >= 1) next();
    else progress.set(val);
  });

  useEffect(() => {
    const onVis = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  // Bàn phím: ← → khi Stage đang hiển thị
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!inView) return;
      const t = e.target as HTMLElement;
      if (t.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight") next();
      else if (e.key === "ArrowLeft") prev();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [inView, next, prev]);

  // Đổi màu nhấn theo sản phẩm — CHỈ trên Stage và các vùng [data-accent-scope] (header, dải chữ chạy, nút gọi).
  // Không đổi trên <html>: biến CSS kế thừa xuống mọi phần tử nên đổi ở gốc buộc tính lại style cả trang (~140ms/lần).
  useEffect(() => {
    const targets = [ref.current, ...document.querySelectorAll<HTMLElement>("[data-accent-scope]")];
    for (const el of targets) {
      el?.style.setProperty("--accent", p.accent);
      el?.style.setProperty("--accent-deep", p.accentDeep);
    }
  }, [p.accent, p.accentDeep]);
  useEffect(
    () => () => {
      // rời trang: trả màu các vùng chung về mặc định
      document.querySelectorAll<HTMLElement>("[data-accent-scope]").forEach((el) => {
        el.style.removeProperty("--accent");
        el.style.removeProperty("--accent-deep");
      });
    },
    [],
  );

  // Tải trước sản phẩm kế tiếp (nếu dùng ảnh thật)
  useEffect(() => {
    const n = products[(safeIndex + 1) % products.length];
    if (n.packshot) {
      const img = new Image();
      img.src = n.packshot;
    }
  }, [safeIndex, products]);

  /* ---------- parallax + tilt theo chuột (hệ số lấy từ mẫu) ---------- */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 80, damping: 20 });
  const smy = useSpring(my, { stiffness: 80, damping: 20 });
  const tiltK = useMotionValue(cfg.jar.tilt);
  const titleK = useMotionValue(cfg.title.parallax);
  const particleK = useMotionValue(cfg.particles.parallax);
  useEffect(() => {
    tiltK.set(cfg.jar.tilt);
    titleK.set(cfg.title.parallax);
    particleK.set(cfg.particles.parallax);
  }, [cfg, tiltK, titleK, particleK]);
  const rotY = useTransform(() => smx.get() * 12 * tiltK.get());
  const rotX = useTransform(() => smy.get() * -10 * tiltK.get());
  const bigX = useTransform(() => smx.get() * -30 * titleK.get());

  const onPointerMove = (e: React.PointerEvent) => {
    if (reduce || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set(((e.clientX - r.left) / r.width - 0.5) * 2);
    my.set(((e.clientY - r.top) / r.height - 0.5) * 2);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -70 || info.velocity.x < -400) next();
    else if (info.offset.x > 70 || info.velocity.x > 400) prev();
  };

  const L = LAYOUT_CLS[settings.layout] ?? SPLIT;
  const row = L.centered ? "origin-center justify-center" : "origin-left";
  const n = products.length;
  const bigText = stageWord(dp, dCfg.title);

  return (
    <section
      ref={ref}
      aria-roledescription="carousel"
      aria-label="Sản phẩm nổi bật"
      className="relative isolate h-svh min-h-[680px] overflow-clip"
      data-paused={!inView || tabHidden ? "" : undefined}
      onPointerMove={onPointerMove}
    >
      {/* ===== Nền: lớp màu mới hiện dần + vòng sáng loang từ tâm hũ =====
          Chỉ animate opacity/transform (chạy trên GPU compositor), không dùng clip-path toàn màn hình. */}
      <AnimatePresence initial={false}>
        <motion.div
          key={sceneKey}
          aria-hidden
          className="absolute inset-0 -z-20 will-change-[opacity]"
          style={{ background: stageBackground(cfg, p.accent, p.accentDeep, L.focus) }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 1, transition: { duration: cfg.bg.fade + 0.1 } }}
          transition={{ duration: cfg.bg.fade, ease: [0.65, 0, 0.35, 1] }}
        />
      </AnimatePresence>
      {!reduce && (
        <AnimatePresence initial={false}>
          {cfg.bg.ring && (
            <motion.div
              key={`ring-${sceneKey}`}
              aria-hidden
              className={`pointer-events-none absolute -z-10 aspect-square w-[224vmin] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-transform ${L.ring}`}
              style={{ background: `radial-gradient(closest-side, ${p.accent} 0%, ${p.accent}88 55%, transparent 100%)` }}
              // dựng sẵn ở cỡ cuối (224vmin = 70vmin × 3.2) rồi phóng từ nhỏ lên 1: vẽ một lần, không phải vẽ lại khi lớn dần
              initial={{ scale: 0.03, opacity: 0.9 }}
              animate={{ scale: 1, opacity: 0 }}
              exit={{ opacity: 0, transition: { duration: 0 } }}
              transition={{ duration: 1.1, ease: EASE }}
            />
          )}
        </AnimatePresence>
      )}

      {/* ===== Chữ nền khổng lồ ===== */}
      {/* cỡ chữ: --base theo màn hình × cỡ trong mẫu, nhưng không vượt quá bề ngang (chữ dài tự co) */}
      <motion.div
        aria-hidden
        style={{
          x: bigX,
          fontSize: `min(calc(var(--base) * ${dCfg.title.size}), calc(94vw / ${(Math.max(bigText.length, 1) * (dCfg.title.uppercase ? 0.66 : 0.55)).toFixed(2)}))`,
        }}
        className={`pointer-events-none absolute inset-x-0 -z-10 h-[1.05em] select-none overflow-clip [--base:22vw] md:[--base:17vw] ${L.title}`}
      >
        <AnimatePresence initial={false} custom={dir}>
          {dCfg.title.show && <BigTitle key={dKey} text={bigText} cfg={dCfg.title} dir={dDir} />}
        </AnimatePresence>
      </motion.div>

      <div className={`relative mx-auto grid h-full max-w-7xl px-5 md:px-8 ${L.grid}`}>
        {/* ===== Cột hũ sản phẩm ===== */}
        <div
          className={`relative flex items-center justify-center ${L.jarCol}`}
          onPointerEnter={() => {
            hoverRef.current = true;
          }}
          onPointerLeave={() => {
            hoverRef.current = false;
            mx.set(0);
            my.set(0);
          }}
        >
          {!reduce && (
            <Particles sceneKey={dKey} kinds={dp.particles} cfg={dCfg.particles} dir={dDir} mx={smx} my={smy} k={particleK} />
          )}

          {settings.layout === "coverflow" && n > 1 && (
            <>
              {n > 2 && <SideJar product={products[(safeIndex - 1 + n) % n]} side={-1} onClick={prev} />}
              <SideJar product={products[(safeIndex + 1) % n]} side={1} onClick={next} />
            </>
          )}

          {/* khói */}
          {!reduce && cfg.bg.smoke && (
            <div aria-hidden className="pointer-events-none absolute inset-x-0 top-[8%] flex justify-center gap-10">
              <span className="smoke h-48 w-32 bg-[radial-gradient(closest-side,rgba(255,255,255,.2),transparent)] max-md:hidden" />
            </div>
          )}

          {settings.layout === "orbit" ? (
            <OrbitRing products={products} index={safeIndex} dir={dir} reduce={reduce} onPick={(i, d) => go(i, d)} onDragEnd={onDragEnd} />
          ) : (
          <motion.div
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.35}
            onDragEnd={onDragEnd}
            className={`relative z-10 cursor-grab touch-pan-y active:cursor-grabbing ${L.jarBox}`}
            style={{ perspective: 1000 }}
          >
            <div className="absolute inset-0 transition-transform duration-500" style={{ transform: `scale(${cfg.jar.size})` }}>
              <AnimatePresence custom={dir} initial={false}>
                <motion.div
                  key={sceneKey}
                  custom={dir}
                  variants={jarVariants(cfg, reduce)}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  className="absolute inset-0 will-change-transform"
                >
                  {/* bóng đổ mềm (gradient tĩnh, không dùng filter) */}
                  {cfg.jar.shadow && (
                    <div aria-hidden className="absolute inset-x-[5%] bottom-[-4%] h-[16%] bg-[radial-gradient(closest-side,rgba(0,0,0,.55),transparent)]" />
                  )}
                  {/* lơ lửng — CSS animation chạy trên compositor */}
                  <div className={cfg.jar.float ? "jar-float h-full w-full" : "h-full w-full"}>
                    {/* nghiêng 3D */}
                    <motion.div className="relative h-full w-full will-change-transform" style={{ rotateX: rotX, rotateY: rotY }}>
                      <ViewTransition name={`jar-${p.slug}`} share="morph" default="none">
                        <div className="h-full w-full">
                          <ProductVisual product={p} priority={safeIndex === 0} />
                        </div>
                      </ViewTransition>
                    </motion.div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
          )}
        </div>

        {/* ===== Cột chữ ===== */}
        <div className={`relative z-20 flex flex-col ${L.textCol}`}>
          <h1 className="mb-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-cream/70 md:mb-4 md:text-sm md:tracking-[0.3em]">
            {settings.eyebrow}
          </h1>

          <div aria-live="polite" aria-atomic="true" className={L.liveMin}>
            <SceneText sceneKey={dKey} product={dp} text={dCfg.text} row={row} layout={L} />
          </div>
        </div>
      </div>

      {/* ===== Điều khiển ===== */}
      <div className="absolute inset-x-0 bottom-0 z-30 bg-gradient-to-t from-black/50 to-transparent">
        <div className="mx-auto flex max-w-7xl items-center gap-4 px-5 pb-5 pt-10 md:px-8 md:pb-7">
          {settings.showArrows && (
            <MagneticButton
              onClick={prev}
              aria-label="Sản phẩm trước"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-cream/30 bg-black/30 hover:bg-cream hover:text-ink"
            >
              ←
            </MagneticButton>
          )}

          {settings.showThumbs ? (
            <ol className="flex flex-1 gap-2 overflow-x-auto py-1 [scrollbar-width:none]" aria-label="Chọn sản phẩm">
              {products.map((it, i) => {
                const active = i === safeIndex;
                return (
                  <li key={it.slug} className="min-w-[64px] flex-1">
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`Xem ${it.name}`}
                      aria-current={active}
                      className={`group flex w-full items-center gap-2 rounded-xl p-1.5 text-left transition-colors ${active ? "bg-white/10" : "hover:bg-white/5"}`}
                    >
                      <span className="relative h-11 w-9 shrink-0">
                        <ThumbVisual product={it} />
                      </span>
                      <span className="hidden min-w-0 flex-1 lg:block">
                        <span className={`block truncate text-xs font-semibold ${active ? "text-cream" : "text-cream/60"}`}>{it.name}</span>
                        <span className="mt-1.5 block h-0.5 overflow-hidden rounded bg-white/15">
                          {active && <motion.span className="block h-full origin-left bg-cream will-change-transform" style={{ scaleX: progress }} />}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>
          ) : (
            <ol className="flex flex-1 items-center justify-center gap-2" aria-label="Chọn sản phẩm">
              {products.map((it, i) => {
                const active = i === safeIndex;
                return (
                  <li key={it.slug}>
                    <button
                      type="button"
                      onClick={() => go(i)}
                      aria-label={`Xem ${it.name}`}
                      aria-current={active}
                      className={`relative block h-2 overflow-hidden rounded-full transition-all ${active ? "w-10 bg-white/25" : "w-2 bg-white/40 hover:bg-white/70"}`}
                    >
                      {active && <motion.span className="absolute inset-0 origin-left bg-cream" style={{ scaleX: progress }} />}
                    </button>
                  </li>
                );
              })}
            </ol>
          )}

          {settings.showCounter && (
            <span className="hidden font-display text-sm tabular-nums text-cream/70 sm:block">
              {String(safeIndex + 1).padStart(2, "0")} / {String(products.length).padStart(2, "0")}
            </span>
          )}

          {settings.autoplay && (
            <button
              type="button"
              onClick={() => setUserPaused((x) => !x)}
              aria-label={userPaused ? "Tiếp tục tự chuyển" : "Tạm dừng tự chuyển"}
              className="hidden h-12 w-12 shrink-0 place-items-center rounded-full border border-cream/30 bg-black/30 text-xs hover:bg-cream hover:text-ink sm:grid"
            >
              {userPaused ? "▶" : "❚❚"}
            </button>
          )}

          {settings.showArrows && (
            <MagneticButton
              onClick={next}
              aria-label="Sản phẩm tiếp theo"
              className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-cream text-ink hover:scale-105"
            >
              →
            </MagneticButton>
          )}
        </div>
      </div>
    </section>
  );
}
