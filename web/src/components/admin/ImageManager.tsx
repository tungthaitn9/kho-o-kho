"use client";

import Image from "next/image";
import { AnimatePresence, Reorder, motion, useDragControls } from "motion/react";
import { useEffect, useRef, useState, useTransition } from "react";
import {
  deleteProductImage,
  refreshProductPages,
  reorderProductImages,
  setPackshot,
  updateImageAlt,
} from "@/app/admin/actions";
import { IMAGE_TYPES, MAX_MB, checkType, prepareImage, removeUploaded, runPool, uploadImage } from "@/lib/admin-upload";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { Card, inputCls } from "./ui";

type Img = { id: string; url: string; alt: string; sort_order: number };

/** Số ảnh tải cùng lúc. Trình duyệt mở ~6 kết nối song song tới một máy chủ, nhiều hơn chỉ phải xếp hàng. */
const PARALLEL = 6;

type Status = "wait" | "prep" | "up" | "save" | "error";
type Pending = { key: string; file: File; preview: string; order: number; status: Status; progress: number; error?: string };

const STATUS_TEXT: Record<Exclude<Status, "up" | "error">, string> = {
  wait: "Đang chờ…",
  prep: "Đang nén…",
  save: "Đang lưu…",
};

const checker =
  "bg-[conic-gradient(#2a221c_25%,#1f1813_0_50%,#2a221c_0_75%,#1f1813_0)] bg-[length:20px_20px]";

const errText = (e: unknown) => (e instanceof Error ? e.message : "Có lỗi xảy ra, thử lại nhé.");

/** Nén (nếu cần) + kiểm dung lượng + tải lên, báo tiến trình. */
async function sendFile(file: File, folder: string, onStep: (s: Status, progress?: number) => void) {
  onStep("prep");
  const ready = await prepareImage(file);
  if (ready.size > MAX_MB * 1024 * 1024) {
    throw new Error(`Ảnh nặng ${(ready.size / 1048576).toFixed(1)} MB sau khi nén, tối đa ${MAX_MB} MB.`);
  }
  onStep("up", 0);
  return uploadImage(ready, folder, (r) => onStep("up", r));
}

export function ImageManager({
  productId,
  slug,
  name,
  packshot: initialPackshot,
  images: initialImages,
}: {
  productId: string;
  slug: string;
  name: string;
  packshot: string | null;
  images: Img[];
}) {
  const [packshot, setPackshotState] = useState(initialPackshot);
  const [pack, setPack] = useState<{ preview: string; status: Status; progress: number; error?: string } | null>(null);
  const [items, setItems] = useState(initialImages);
  const [pending, setPending] = useState<Pending[]>([]);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const packInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const savedOrder = useRef(initialImages.map((i) => i.id).join());
  const nextOrder = useRef(Math.max(-1, ...initialImages.map((i) => i.sort_order)) + 1);
  const keySeq = useRef(0);

  // dọn ảnh xem trước khi rời trang
  const previews = useRef(new Set<string>());
  useEffect(() => {
    const set = previews.current;
    return () => set.forEach((u) => URL.revokeObjectURL(u));
  }, []);
  const preview = (f: File) => {
    const u = URL.createObjectURL(f);
    previews.current.add(u);
    return u;
  };
  const dropPreview = (u: string) => {
    URL.revokeObjectURL(u);
    previews.current.delete(u);
  };

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(errText(e));
    } finally {
      setBusy(null);
    }
  };

  /* ---------- ảnh chính ---------- */
  const onPackshot = async (file?: File) => {
    if (!file) return;
    const bad = checkType(file);
    const url0 = preview(file);
    if (bad) return setPack({ preview: url0, status: "error", progress: 0, error: bad });
    setPack({ preview: url0, status: "prep", progress: 0 });
    try {
      const { url } = await sendFile(file, `${slug}/chinh`, (status, progress = 0) =>
        setPack((p) => p && { ...p, status, progress }),
      );
      setPack((p) => p && { ...p, status: "save", progress: 1 });
      await setPackshot(productId, url); // server xoá luôn ảnh chính cũ
      setPackshotState(url);
      setPack(null);
      dropPreview(url0);
    } catch (e) {
      setPack((p) => p && { ...p, status: "error", error: errText(e) });
    }
  };

  /* ---------- bộ sưu tập: tải song song ---------- */
  const patch = (key: string, v: Partial<Pending>) => setPending((list) => list.map((p) => (p.key === key ? { ...p, ...v } : p)));

  const uploadOne = async (job: Pending) => {
    try {
      const bad = checkType(job.file);
      if (bad) throw new Error(bad);
      const { path, url } = await sendFile(job.file, `${slug}/bo-suu-tap`, (status, progress = 0) =>
        patch(job.key, { status, progress, error: undefined }),
      );
      patch(job.key, { status: "save", progress: 1 });
      const { data, error } = await supabaseBrowser()
        .from("product_images")
        .insert({ product_id: productId, url, alt: `${name} — ảnh ${job.order + 1}`, sort_order: job.order })
        .select("id, url, alt, sort_order")
        .single();
      if (error) {
        await removeUploaded(path).catch(() => {});
        throw new Error(`Không lưu được ảnh: ${error.message}`);
      }
      setItems((prev) => [...prev, data as Img].sort((a, b) => a.sort_order - b.sort_order));
      setPending((list) => list.filter((p) => p.key !== job.key));
      dropPreview(job.preview);
      return true;
    } catch (e) {
      patch(job.key, { status: "error", error: errText(e) });
      return false;
    }
  };

  const runJobs = async (jobs: Pending[]) => {
    let ok = 0;
    await runPool(jobs, PARALLEL, async (job) => {
      if (await uploadOne(job)) ok++;
    });
    if (ok) {
      savedOrder.current = ""; // thứ tự trong DB đã đổi
      await refreshProductPages().catch(() => {}); // trang bán hàng cập nhật một lần cho cả lô
    }
  };

  const onGallery = (files: FileList | File[]) => {
    setError(null);
    const jobs: Pending[] = Array.from(files).map((file) => ({
      key: `u${keySeq.current++}`,
      file,
      preview: preview(file),
      order: nextOrder.current++,
      status: "wait",
      progress: 0,
    }));
    setPending((list) => [...list, ...jobs]);
    void runJobs(jobs);
  };

  const retry = (job: Pending) => {
    patch(job.key, { status: "wait", progress: 0, error: undefined });
    void runJobs([{ ...job, status: "wait" }]);
  };
  const dismiss = (job: Pending) => {
    setPending((list) => list.filter((p) => p.key !== job.key));
    dropPreview(job.preview);
  };
  const failed = pending.filter((p) => p.status === "error");
  const active = pending.length - failed.length;

  const saveOrder = (next: Img[]) => {
    const order = next.map((i) => i.id).join();
    if (order === savedOrder.current) return;
    savedOrder.current = order;
    startTransition(async () => {
      try {
        await reorderProductImages(
          productId,
          next.map((i) => i.id),
        );
      } catch (e) {
        setError(errText(e));
      }
    });
  };

  return (
    <Card className="mb-5 p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Hình ảnh</h2>
        <span className="text-sm" aria-live="polite">
          {active > 0 && <span className="text-accent">Đang tải {active} ảnh…</span>}
          {active === 0 && failed.length > 0 && <span className="text-amber-300">{failed.length} ảnh lỗi</span>}
          {busy && <span className="ml-3 text-muted">{busy}</span>}
        </span>
      </div>
      {error && (
        <p role="alert" className="mb-4 rounded-lg bg-accent/15 px-3 py-2 text-sm">
          {error}
        </p>
      )}

      <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
        {/* Ảnh chính */}
        <div>
          <p className="mb-1.5 text-sm font-medium">Ảnh chính (hũ tách nền)</p>
          <div className={`relative aspect-[3/4] overflow-hidden rounded-xl border border-cream/10 ${checker}`}>
            {pack ? (
              // eslint-disable-next-line @next/next/no-img-element -- ảnh xem trước cục bộ (blob:)
              <img src={pack.preview} alt="" className="absolute inset-0 size-full object-contain p-3" />
            ) : packshot ? (
              <Image src={packshot} alt={`${name} — ảnh chính`} fill sizes="240px" className="object-contain p-3" />
            ) : (
              <div className="grid h-full place-items-center p-4 text-center text-sm text-muted">
                Chưa có ảnh.
                <br />
                Web đang vẽ hũ tự động.
              </div>
            )}
            {pack && (
              <UploadOverlay
                status={pack.status}
                progress={pack.progress}
                error={pack.error}
                onRetry={() => packInput.current?.click()}
                retryLabel="Chọn lại"
                onDismiss={() => {
                  dropPreview(pack.preview);
                  setPack(null);
                }}
              />
            )}
          </div>
          <input
            ref={packInput}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            hidden
            onChange={(e) => {
              void onPackshot(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={!!pack && pack.status !== "error"}
              onClick={() => packInput.current?.click()}
              className="flex-1 rounded-full bg-accent px-3 py-2 text-sm font-semibold text-ink disabled:opacity-50"
            >
              {packshot ? "Đổi ảnh" : "Tải ảnh lên"}
            </button>
            {packshot && !pack && (
              <button
                type="button"
                disabled={!!busy}
                onClick={() => {
                  if (!confirm("Xoá ảnh chính? Web sẽ quay lại hũ vẽ tự động.")) return;
                  void run("Đang xoá…", async () => {
                    await setPackshot(productId, null);
                    setPackshotState(null);
                  });
                }}
                className="rounded-full border border-cream/15 px-3 py-2 text-sm text-muted hover:text-accent disabled:opacity-50"
              >
                Xoá
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-muted">
            PNG hoặc WebP nền trong suốt, khung dọc 3:4 (vd 1200×1600). Hiện ở banner trang chủ, thẻ sản phẩm và trang chi tiết.
          </p>
        </div>

        {/* Bộ sưu tập */}
        <div>
          <p className="mb-1.5 text-sm font-medium">
            Bộ sưu tập <span className="font-normal text-muted">· kéo ⠿ để đổi thứ tự</span>
          </p>

          {items.length > 0 && (
            <Reorder.Group axis="y" values={items} onReorder={setItems} className="mb-3 space-y-2">
              {items.map((img) => (
                <GalleryRow
                  key={img.id}
                  img={img}
                  disabled={!!busy}
                  onDragEnd={() => saveOrder(items)}
                  onAlt={(alt) =>
                    run("Đang lưu mô tả…", async () => {
                      await updateImageAlt(img.id, alt);
                      setItems((prev) => prev.map((x) => (x.id === img.id ? { ...x, alt } : x)));
                    })
                  }
                  onDelete={() => {
                    if (!confirm("Xoá ảnh này khỏi bộ sưu tập?")) return;
                    void run("Đang xoá…", async () => {
                      await deleteProductImage(img.id);
                      setItems((prev) => prev.filter((x) => x.id !== img.id));
                    });
                  }}
                />
              ))}
            </Reorder.Group>
          )}

          {pending.length > 0 && (
            <ul className="mb-3 grid grid-cols-[repeat(auto-fill,minmax(112px,1fr))] gap-2" aria-label="Ảnh đang tải">
              <AnimatePresence initial={false}>
                {pending.map((job) => (
                  <motion.li
                    key={job.key}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.15 } }}
                    className={`relative aspect-square overflow-hidden rounded-xl border ${job.status === "error" ? "border-accent/60" : "border-cream/10"} bg-ink`}
                    title={job.file.name}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element -- ảnh xem trước cục bộ (blob:) */}
                    <img src={job.preview} alt="" className="absolute inset-0 size-full object-cover" />
                    <UploadOverlay
                      status={job.status}
                      progress={job.progress}
                      error={job.error}
                      onRetry={() => retry(job)}
                      onDismiss={() => dismiss(job)}
                    />
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          )}

          <input
            ref={galleryInput}
            type="file"
            accept={IMAGE_TYPES.join(",")}
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) onGallery(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => galleryInput.current?.click()}
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragOver(false);
              if (e.dataTransfer.files.length) onGallery(e.dataTransfer.files);
            }}
            className={`w-full rounded-xl border-2 border-dashed px-4 py-8 text-center text-sm transition-colors ${
              dragOver ? "border-accent bg-accent/10 text-cream" : "border-cream/15 text-muted hover:border-cream/40 hover:text-cream"
            }`}
          >
            <span className="block font-medium text-cream">+ Thêm ảnh</span>
            Bấm để chọn hoặc kéo thả nhiều ảnh vào đây · JPG, PNG, WebP · ảnh lớn được tự thu nhỏ trước khi tải
          </button>
        </div>
      </div>
    </Card>
  );
}

/** Lớp phủ trên ảnh đang tải: vòng tiến trình + chữ trạng thái, hoặc lỗi + Thử lại / Bỏ. */
function UploadOverlay({
  status,
  progress,
  error,
  onRetry,
  onDismiss,
  retryLabel = "Thử lại",
}: {
  status: Status;
  progress: number;
  error?: string;
  onRetry: () => void;
  onDismiss: () => void;
  retryLabel?: string;
}) {
  if (status === "error") {
    return (
      <div role="alert" className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-ink/85 p-2 text-center">
        <span className="text-lg leading-none text-accent" aria-hidden>
          !
        </span>
        <span className="line-clamp-3 text-[11px] leading-snug text-cream">{error}</span>
        <span className="flex gap-1">
          <button type="button" onClick={onRetry} className="rounded-full bg-cream px-2.5 py-1 text-[11px] font-semibold text-ink">
            {retryLabel}
          </button>
          <button type="button" onClick={onDismiss} className="rounded-full px-2 py-1 text-[11px] text-muted hover:text-cream">
            Bỏ
          </button>
        </span>
      </div>
    );
  }
  const pct = Math.round(progress * 100);
  const R = 18;
  const C = 2 * Math.PI * R;
  const shown = status === "up" ? progress : status === "save" ? 1 : 0;
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 bg-ink/55 backdrop-blur-[1px]">
      <svg viewBox="0 0 44 44" className={`size-11 -rotate-90 ${status === "prep" || status === "wait" ? "animate-spin [animation-duration:1.4s]" : ""}`} aria-hidden>
        <circle cx="22" cy="22" r={R} fill="none" stroke="currentColor" strokeWidth="3.5" className="text-cream/15" />
        <circle
          cx="22"
          cy="22"
          r={R}
          fill="none"
          stroke="currentColor"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={status === "prep" || status === "wait" ? C * 0.72 : C * (1 - shown)}
          className={`transition-[stroke-dashoffset] duration-200 ${status === "wait" ? "text-cream/40" : "text-accent"}`}
        />
      </svg>
      <span className="text-[11px] font-semibold tabular-nums text-cream" role="status">
        {status === "up" ? `${pct}%` : STATUS_TEXT[status]}
      </span>
    </div>
  );
}

function GalleryRow({
  img,
  disabled,
  onDragEnd,
  onAlt,
  onDelete,
}: {
  img: Img;
  disabled: boolean;
  onDragEnd: () => void;
  onAlt: (alt: string) => void;
  onDelete: () => void;
}) {
  const controls = useDragControls();
  return (
    <Reorder.Item
      value={img}
      dragListener={false}
      dragControls={controls}
      onDragEnd={onDragEnd}
      className="flex items-center gap-3 rounded-xl border border-cream/10 bg-ink p-2"
    >
      <button
        type="button"
        aria-label="Kéo để đổi thứ tự"
        onPointerDown={(e) => controls.start(e)}
        className="cursor-grab touch-none px-1 text-lg text-muted active:cursor-grabbing"
      >
        ⠿
      </button>
      <div className="relative size-16 shrink-0 overflow-hidden rounded-lg bg-ink-2">
        <Image src={img.url} alt={img.alt} fill sizes="64px" className="object-cover" />
      </div>
      <label className="min-w-0 flex-1">
        <span className="sr-only">Mô tả ảnh</span>
        <input
          defaultValue={img.alt}
          disabled={disabled}
          placeholder="Mô tả ảnh cho Google, vd: Cận cảnh sợi khô bò sa tế"
          onBlur={(e) => {
            const v = e.target.value.trim();
            if (v && v !== img.alt) onAlt(v);
          }}
          className={inputCls}
        />
      </label>
      <button type="button" disabled={disabled} onClick={onDelete} className="px-2 text-sm text-muted hover:text-accent disabled:opacity-50">
        Xoá
      </button>
    </Reorder.Item>
  );
}
