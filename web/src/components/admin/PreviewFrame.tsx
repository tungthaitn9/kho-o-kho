"use client";

import clsx from "clsx";
import { useEffect, useRef, useState } from "react";

const DEVICES = {
  desktop: { w: 1440, h: 900, label: "Máy tính", icon: "▭" },
  mobile: { w: 390, h: 844, label: "Điện thoại", icon: "▯" },
} as const;
type Device = keyof typeof DEVICES;

/** Tin nhắn admin gửi vào khung xem trước */
export type PreviewMessage<T> = { type: "admin-preview"; data: T; focus?: string | null; scroll?: number };

/** Trang trong khung xem trước: nhận nội dung đang sửa từ admin; báo sẵn sàng khi vừa mở. */
export function usePreviewMessage<T>() {
  const [msg, setMsg] = useState<PreviewMessage<T> | null>(null);
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== "admin-preview") return;
      setMsg(e.data as PreviewMessage<T>);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "admin-preview-ready" }, location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);
  return msg;
}

/**
 * Khung xem trước một trang (trang chủ, Liên hệ…): nhúng trang xem trước ở đúng cỡ màn hình thật rồi thu nhỏ cho vừa,
 * gửi nội dung đang sửa qua postMessage (chờ ngừng gõ một nhịp để trang không dựng lại theo từng phím).
 */
export function PreviewFrame<T>({
  data,
  focus = null,
  scroll = 0,
  className,
  src,
  title = "Xem trước",
}: {
  data: T;
  /** phần đang chọn: khung cuộn tới đó */
  focus?: string | null;
  /** tăng mỗi lần bấm chọn một phần → khung cuộn tới phần đó */
  scroll?: number;
  className?: string;
  src: string;
  title?: string;
}) {
  const iframe = useRef<HTMLIFrameElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [device, setDevice] = useState<Device>("desktop");
  const [size, setSize] = useState({ w: 0, h: 0 });
  const [reloadKey, setReloadKey] = useState(0);
  const json = JSON.stringify(data);
  const [sent, setSent] = useState(json);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.source === iframe.current?.contentWindow && e.data?.type === "admin-preview-ready") setReady(true);
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setSent(json), 250);
    return () => clearTimeout(t);
  }, [json]);

  useEffect(() => {
    if (!ready) return;
    const msg: PreviewMessage<T> = { type: "admin-preview", data: JSON.parse(sent), focus, scroll };
    iframe.current?.contentWindow?.postMessage(msg, location.origin);
  }, [ready, sent, focus, scroll]);

  const d = DEVICES[device];
  // vừa khít khung theo cả chiều ngang lẫn chiều cao còn trống
  const scale = size.w && size.h ? Math.min(size.w / d.w, size.h / d.h, 1) : 0;

  return (
    <div className={clsx("flex flex-col", className)}>
      <div className="mb-3 flex items-center gap-2">
        <div className="flex rounded-lg bg-black/5 p-0.5 text-xs font-medium">
          {(Object.keys(DEVICES) as Device[]).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => setDevice(k)}
              className={clsx(
                "rounded-md px-3 py-1.5 transition-colors",
                device === k ? "bg-white text-cream shadow-sm" : "text-muted hover:text-cream",
              )}
            >
              {DEVICES[k].label}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted">Xem trước — chưa lưu thì khách chưa thấy</span>
        <button
          type="button"
          onClick={() => {
            setReady(false);
            setReloadKey((k) => k + 1);
          }}
          className="ml-auto rounded-lg px-2.5 py-1.5 text-xs font-medium text-muted hover:bg-black/5 hover:text-cream"
        >
          ↻ Tải lại
        </button>
      </div>
      <div ref={box} className="relative min-h-0 flex-1">
        <div
          className="relative mx-auto overflow-hidden rounded-xl bg-[#1a1208] shadow-[0_1px_2px_rgba(0,0,0,.06),0_8px_30px_rgba(0,0,0,.12)] ring-1 ring-black/10"
          style={{ width: scale ? d.w * scale : "100%", height: scale ? d.h * scale : "100%" }}
        >
          <iframe
            key={reloadKey}
            ref={iframe}
            src={src}
            title={title}
            className="absolute left-0 top-0 origin-top-left border-0"
            style={{ width: d.w, height: d.h, transform: `scale(${scale})` }}
          />
          {!ready && (
            <div className="absolute inset-0 grid place-items-center text-sm text-white/60">Đang tải xem trước…</div>
          )}
        </div>
      </div>
    </div>
  );
}
