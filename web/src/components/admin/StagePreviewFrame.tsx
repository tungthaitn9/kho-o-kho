"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";
import type { PreviewMessage } from "@/lib/stage";

const DEVICES = {
  desktop: { w: 1440, h: 810, label: "Máy tính" },
  mobile: { w: 390, h: 780, label: "Điện thoại" },
} as const;

/**
 * Khung xem trước banner trang chủ: nhúng /admin/xem-truoc (đúng kích thước màn hình thật rồi thu nhỏ),
 * gửi cấu hình đang sửa qua postMessage. Mỗi lần đổi cấu hình thì tự phát lại cảnh hiện tại.
 */
export function StagePreviewFrame({
  message,
  className,
}: {
  message: Omit<PreviewMessage, "type" | "replay">;
  className?: string;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<keyof typeof DEVICES>("desktop");
  const [width, setWidth] = useState(0);
  const [replay, setReplay] = useState(0);
  const json = JSON.stringify(message);
  // cấu hình đã gửi sang khung: chỉ cập nhật khi người dùng ngừng gõ/kéo, để banner không dựng lại theo từng phím
  const [sent, setSent] = useState(json);
  const first = useRef(true);
  // chỉ nạp khung khi cuộn tới gần; ra khỏi màn hình thì dừng hoạt ảnh (khung chạy chung luồng với trang admin)
  const [near, setNear] = useState(false);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source === iframe.current?.contentWindow && e.data?.type === "stage-preview-ready") setReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setWidth(e.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting);
        if (e.isIntersecting) setNear(true);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // đổi cấu hình → chờ người dùng ngừng kéo thanh trượt rồi phát lại
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => {
      setSent(json);
      setReplay((r) => r + 1);
    }, 350);
    return () => clearTimeout(t);
  }, [json]);

  useEffect(() => {
    if (!ready) return;
    iframe.current?.contentWindow?.postMessage({ ...JSON.parse(sent), type: "stage-preview", replay }, location.origin);
  }, [ready, sent, replay]);

  useEffect(() => {
    if (!ready) return;
    iframe.current?.contentWindow?.postMessage({ type: "stage-preview-visibility", visible }, location.origin);
  }, [ready, visible]);

  const d = DEVICES[device];
  const frameW = device === "mobile" ? Math.min(width, 300) : width;
  const scale = frameW ? frameW / d.w : 0;

  return (
    <div className={className}>
      <div className="mb-2 flex items-center gap-2">
        <div className="flex rounded-full border border-cream/15 p-0.5 text-xs">
          {(Object.keys(DEVICES) as (keyof typeof DEVICES)[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setDevice(k)}
              className={clsx("rounded-full px-3 py-1", device === k ? "bg-cream text-ink" : "text-muted hover:text-cream")}
            >
              {DEVICES[k].label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setReplay((r) => r + 1)}
          className="ml-auto rounded-full border border-cream/15 px-3 py-1 text-xs hover:border-cream"
        >
          ↻ Phát lại
        </button>
      </div>
      <div ref={box} className="w-full">
        <div
          className="relative mx-auto overflow-hidden rounded-xl border border-cream/10 bg-black"
          style={{ width: frameW || "100%", height: scale ? d.h * scale : 240 }}
        >
          {near && (
            <iframe
              ref={iframe}
              src="/admin/xem-truoc"
              title="Xem trước banner trang chủ"
              className="absolute left-0 top-0 origin-top-left border-0"
              style={{ width: d.w, height: d.h, transform: `scale(${scale})` }}
            />
          )}
          {!ready && <div className="absolute inset-0 grid place-items-center text-sm text-muted">Đang tải xem trước…</div>}
        </div>
      </div>
    </div>
  );
}
