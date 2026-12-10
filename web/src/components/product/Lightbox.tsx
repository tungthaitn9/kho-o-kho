"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useTransform,
  type PanInfo,
} from "motion/react";
import Image from "next/image";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import type { ProductImage } from "@/lib/types";

const ZOOM = 2.2;
/** Cỡ ảnh dùng trong trình xem: phần tải sẵn phải dùng đúng các cỡ này thì lúc mở mới lấy được từ bộ nhớ đệm */
const SIZES = { main: "100vw", thumb: "64px", bg: "40vw" } as const;

/** Một ảnh trong trình xem. `art` (vd. hũ vẽ SVG) thay cho ảnh khi không có url; `bg` là nền riêng (vd. màu sản phẩm cho ảnh tách nền). */
export type LightboxItem = ProductImage & { art?: ReactNode; bg?: string };

/**
 * Xem ảnh toàn màn hình (dialog gốc của trình duyệt: có sẵn Esc, khoá focus).
 * Vuốt/kéo ngang để chuyển ảnh, kéo xuống để đóng, chạm đúp (hoặc nút kính lúp) để phóng to rồi kéo xem chi tiết.
 * `index` khác null là mở, ở ảnh đó.
 */
export function Lightbox({
  images,
  name,
  index,
  onIndex,
  onClose,
}: {
  images: LightboxItem[];
  name: string;
  index: number | null;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  // gắn thẳng vào <body> để phím/chuột trong trình xem không lan ra khung chứa nó
  const mounted = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
  const dialog = useRef<HTMLDialogElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const [dir, setDir] = useState(1);
  const [zoom, setZoom] = useState(false);
  const [origin, setOrigin] = useState("50% 50%");
  const open = index !== null;
  const n = images.length;

  // tải sẵn ảnh cỡ lớn khi máy rảnh, để bấm mở là hiện ngay không phải chờ
  const [warm, setWarm] = useState(false);
  useEffect(() => {
    const ric =
      window.requestIdleCallback ??
      ((cb: () => void) => window.setTimeout(cb, 1200));
    const cancel = window.cancelIdleCallback ?? window.clearTimeout;
    const id = ric(() => setWarm(true), { timeout: 3000 });
    return () => cancel(id);
  }, []);

  // kéo xuống để đóng: nền mờ dần theo khoảng kéo
  const dragX = useMotionValue(0);
  const dragY = useMotionValue(0);
  const lastPointer = useRef("mouse");
  const backdrop = useTransform(dragY, [-300, 0, 300], [0.3, 1, 0.3]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      document.documentElement.style.overflow = "hidden";
    } else if (!open && el.open) {
      el.close();
    }
    if (!open) document.documentElement.style.overflow = "";
  }, [open, mounted]);

  useEffect(
    () => () => void (document.documentElement.style.overflow = ""),
    [],
  );

  const go = useCallback(
    (d: number) => {
      if (index === null || n < 2) return;
      setDir(d);
      setZoom(false);
      dragX.set(0);
      dragY.set(0);
      onIndex((index + d + n) % n);
    },
    [index, n, onIndex, dragX, dragY],
  );
  const jump = (i: number) => {
    if (index === null || i === index) return;
    setDir(i > index ? 1 : -1);
    setZoom(false);
    dragX.set(0);
    dragY.set(0);
    onIndex(i);
  };

  // ảnh nhỏ đang xem luôn nằm trong tầm nhìn
  useEffect(() => {
    if (index === null) return;
    // tự cuộn dải ảnh, không dùng scrollIntoView vì nó cuộn luôn cả khung xem (làm lệch màn hình)
    const el = strip.current;
    const thumb = el?.children[index] as HTMLElement | undefined;
    if (el && thumb)
      el.scrollTo({
        left: thumb.offsetLeft - (el.clientWidth - thumb.offsetWidth) / 2,
        behavior: "smooth",
      });
  }, [index]);

  const toggleZoom = (x?: number, y?: number, rect?: DOMRect) => {
    if (!zoom && rect && x !== undefined && y !== undefined) {
      setOrigin(
        `${((x - rect.left) / rect.width) * 100}% ${((y - rect.top) / rect.height) * 100}%`,
      );
    } else if (!zoom) setOrigin("50% 50%");
    if (zoom) {
      // thu nhỏ thì đưa ảnh về giữa
      animate(dragX, 0, { type: "spring", stiffness: 300, damping: 30 });
      animate(dragY, 0, { type: "spring", stiffness: 300, damping: 30 });
    }
    setZoom((z) => !z);
  };

  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (zoom) return;
    const { offset, velocity } = info;
    if (Math.abs(offset.y) > Math.abs(offset.x)) {
      if (Math.abs(offset.y) > 120 || Math.abs(velocity.y) > 600) onClose();
    } else if (offset.x < -70 || velocity.x < -500) go(1);
    else if (offset.x > 70 || velocity.x > 500) go(-1);
  };

  const current = index !== null ? images[index] : null;

  if (!mounted) return null;
  return createPortal(
    <>
      {/* Ảnh tải sẵn (ẩn), cùng cỡ với lúc xem */}
      {warm && !open && (
        <div
          aria-hidden
          className="pointer-events-none fixed left-0 top-0 size-px overflow-hidden opacity-0"
        >
          {images.map((img, i) =>
            img.url && !img.art ? (
              <div key={i} className="relative size-px">
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes={SIZES.main}
                  loading="eager"
                  fetchPriority="low"
                />
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes={SIZES.thumb}
                  loading="eager"
                  fetchPriority="low"
                />
                {!img.bg && (
                  <Image
                    src={img.url}
                    alt=""
                    fill
                    sizes={SIZES.bg}
                    loading="eager"
                    fetchPriority="low"
                  />
                )}
              </div>
            ) : null,
          )}
        </div>
      )}
      <dialog
        ref={dialog}
        aria-label={`Ảnh ${name}`}
        onCancel={(e) => {
          e.preventDefault();
          onClose();
        }}
        // sự kiện React vẫn lan qua portal tới khung chứa (vd. slide ảnh): chặn lại ở đây
        onKeyDown={(e) => {
          e.stopPropagation();
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className="fixed inset-0 m-0 h-dvh max-h-none w-full max-w-none overflow-clip bg-transparent p-0 text-cream backdrop:bg-transparent"
      >
        {current && index !== null && (
          <div className="relative flex h-full flex-col">
            {/* Nền: chính ảnh đang xem, phóng to và làm mờ */}
            <motion.div
              aria-hidden
              className="absolute inset-0 bg-[#0d0a08]"
              style={{ opacity: zoom ? 1 : backdrop }}
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={index}
                  className="absolute inset-0"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: current.bg ? 0.8 : 0.55 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                  style={current.bg ? { background: current.bg } : undefined}
                >
                  {!current.bg && current.url && (
                    <Image
                      src={current.url}
                      alt=""
                      fill
                      sizes={SIZES.bg}
                      className="scale-125 object-cover blur-3xl saturate-150"
                    />
                  )}
                </motion.div>
              </AnimatePresence>
              <div className="absolute inset-0 bg-gradient-to-b from-black/60 via-black/30 to-black/70" />
            </motion.div>

            {/* Thanh trên: số thứ tự, tên ảnh, phóng to, đóng */}
            <motion.div
              className="relative z-10 flex items-center gap-3 px-4 pt-4 md:px-6 md:pt-5"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <span className="rounded-full bg-white/10 px-3 py-1.5 font-display text-sm font-bold tabular-nums ring-1 ring-white/10 backdrop-blur-md">
                {String(index + 1).padStart(2, "0")}
                <span className="text-cream/45">
                  {" "}
                  / {String(n).padStart(2, "0")}
                </span>
              </span>
              <p className="min-w-0 flex-1 truncate text-sm text-cream/75">
                {current.alt || name}
              </p>
              <button
                type="button"
                onClick={() => toggleZoom()}
                aria-label={zoom ? "Thu nhỏ" : "Phóng to"}
                aria-pressed={zoom}
                className="grid size-11 place-items-center rounded-full bg-white/10 ring-1 ring-white/10 backdrop-blur-md transition-colors hover:bg-white/20"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <circle cx="11" cy="11" r="6.5" />
                  <path d="M16 16l4.5 4.5M8.5 11h5" />
                  {!zoom && <path d="M11 8.5v5" />}
                </svg>
              </button>
              <button
                type="button"
                autoFocus
                onClick={onClose}
                aria-label="Đóng"
                className="grid size-11 place-items-center rounded-full bg-cream text-ink transition-transform hover:rotate-90"
              >
                <svg
                  viewBox="0 0 24 24"
                  className="size-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  aria-hidden
                >
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </motion.div>

            {/* Ảnh chính */}
            <div
              className="relative z-0 min-h-0 flex-1 overflow-hidden"
              onClick={(e) =>
                e.target === e.currentTarget && !zoom && onClose()
              }
            >
              <AnimatePresence initial={false} custom={dir} mode="popLayout">
                <motion.div
                  key={index}
                  custom={dir}
                  className="absolute inset-3 md:inset-x-24 md:inset-y-6"
                  variants={{
                    enter: (d: number) => ({
                      x: `${d * 40}%`,
                      opacity: 0,
                      scale: 0.92,
                      rotate: d * 2,
                    }),
                    show: { x: 0, opacity: 1, scale: 1, rotate: 0 },
                    leave: (d: number) => ({
                      x: `${d * -40}%`,
                      opacity: 0,
                      scale: 0.92,
                      rotate: d * -2,
                    }),
                  }}
                  initial={open ? "enter" : false}
                  animate="show"
                  exit="leave"
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                >
                  <motion.div
                    className={`relative h-full w-full touch-none ${zoom ? "cursor-grab active:cursor-grabbing" : "cursor-zoom-in"}`}
                    drag={zoom ? true : n > 1 ? true : "y"}
                    dragSnapToOrigin={!zoom}
                    dragElastic={zoom ? 0.15 : 0.6}
                    dragConstraints={
                      zoom
                        ? { left: -400, right: 400, top: -300, bottom: 300 }
                        : undefined
                    }
                    style={{ x: dragX, y: dragY }}
                    onDragEnd={onDragEnd}
                    onPointerDown={(e) => (lastPointer.current = e.pointerType)}
                    onDoubleClick={(e) => {
                      if (lastPointer.current !== "touch")
                        toggleZoom(
                          e.clientX,
                          e.clientY,
                          e.currentTarget.getBoundingClientRect(),
                        );
                    }}
                    onTap={(e, info) => {
                      // chạm một lần trên điện thoại: phóng to tại chỗ chạm
                      if ((e as PointerEvent).pointerType === "touch") {
                        const el = (e.target as HTMLElement).closest(
                          "[data-zoom-area]",
                        );
                        if (el)
                          toggleZoom(
                            info.point.x - window.scrollX,
                            info.point.y - window.scrollY,
                            el.getBoundingClientRect(),
                          );
                      }
                    }}
                    data-zoom-area
                  >
                    <motion.div
                      className="relative h-full w-full"
                      animate={{ scale: zoom ? ZOOM : 1 }}
                      style={{ transformOrigin: origin }}
                      transition={{
                        type: "spring",
                        stiffness: 260,
                        damping: 28,
                      }}
                    >
                      {current.art ? (
                        <div className="mx-auto h-full max-w-[min(100%,60vh)] select-none drop-shadow-[0_30px_60px_rgb(0_0_0/0.6)]">
                          {current.art}
                        </div>
                      ) : (
                        <Image
                          src={current.url}
                          alt={current.alt}
                          fill
                          sizes={SIZES.main}
                          loading="eager"
                          draggable={false}
                          className="select-none object-contain drop-shadow-[0_30px_60px_rgb(0_0_0/0.6)]"
                        />
                      )}
                    </motion.div>
                  </motion.div>
                </motion.div>
              </AnimatePresence>

              {n > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => go(-1)}
                    aria-label="Ảnh trước"
                    className="absolute left-4 top-1/2 z-10 hidden size-14 -translate-y-1/2 place-items-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur-md transition hover:scale-110 hover:bg-white/20 md:grid"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M15 5l-7 7 7 7" />
                    </svg>
                  </button>
                  <button
                    type="button"
                    onClick={() => go(1)}
                    aria-label="Ảnh sau"
                    className="absolute right-4 top-1/2 z-10 hidden size-14 -translate-y-1/2 place-items-center rounded-full bg-white/10 ring-1 ring-white/15 backdrop-blur-md transition hover:scale-110 hover:bg-white/20 md:grid"
                  >
                    <svg
                      viewBox="0 0 24 24"
                      className="size-6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden
                    >
                      <path d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                </>
              )}
            </div>

            {/* Dải ảnh nhỏ */}
            {n > 1 && (
              <motion.div
                className="relative z-10 px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 }}
              >
                <div
                  ref={strip}
                  className="relative mx-auto flex w-max max-w-full gap-2 overflow-x-auto px-1 py-2 [scrollbar-width:none]"
                >
                  {images.map((img, i) => {
                    const active = i === index;
                    return (
                      <button
                        key={i}
                        type="button"
                        onClick={() => jump(i)}
                        aria-label={`Xem ảnh ${i + 1}`}
                        aria-current={active}
                        className={
                          "relative size-14 shrink-0 overflow-hidden rounded-xl transition duration-300 md:size-16 " +
                          (active
                            ? "scale-105 opacity-100 ring-2 ring-cream ring-offset-2 ring-offset-black/60"
                            : "opacity-45 hover:opacity-85")
                        }
                      >
                        {img.art ? (
                          <span
                            className="grid size-full place-items-center p-1"
                            style={{ background: img.bg }}
                          >
                            {img.art}
                          </span>
                        ) : (
                          <Image
                            src={img.url}
                            alt=""
                            fill
                            sizes={SIZES.thumb}
                            className={
                              img.bg ? "object-contain p-1" : "object-cover"
                            }
                            style={img.bg ? { background: img.bg } : undefined}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                <p className="mt-1 text-center text-[11px] text-cream/45 md:hidden">
                  Vuốt ngang: đổi ảnh · Vuốt xuống: đóng · Chạm: phóng to
                </p>
              </motion.div>
            )}
          </div>
        )}
      </dialog>
    </>,
    document.body,
  );
}
