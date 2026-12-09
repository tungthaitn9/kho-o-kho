"use client";

import Image from "next/image";
import { Reorder, useDragControls } from "motion/react";
import { useRef, useState, useTransition } from "react";
import {
  addProductImage,
  deleteProductImage,
  reorderProductImages,
  setPackshot,
  updateImageAlt,
} from "@/app/admin/actions";
import { IMAGE_BUCKET, supabaseBrowser } from "@/lib/supabase/browser";
import { Card, inputCls } from "./ui";

type Img = { id: string; url: string; alt: string; sort_order: number };

const TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];
const MAX_MB = 5;

function checkFile(f: File) {
  if (!TYPES.includes(f.type)) return `"${f.name}": chỉ nhận PNG, JPG, WebP hoặc AVIF.`;
  if (f.size > MAX_MB * 1024 * 1024) return `"${f.name}" nặng ${(f.size / 1048576).toFixed(1)} MB, tối đa ${MAX_MB} MB.`;
  return null;
}

/** Tải thẳng từ trình duyệt lên Supabase Storage (không qua server, không giới hạn 1 MB của Server Action). */
async function upload(file: File, folder: string) {
  const sb = supabaseBrowser();
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const { error } = await sb.storage
    .from(IMAGE_BUCKET)
    .upload(path, file, { cacheControl: "31536000", contentType: file.type, upsert: false });
  if (error) throw new Error(error.message);
  return sb.storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
}

const checker =
  "bg-[conic-gradient(#2a221c_25%,#1f1813_0_50%,#2a221c_0_75%,#1f1813_0)] bg-[length:20px_20px]";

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
  const [items, setItems] = useState(initialImages);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [, startTransition] = useTransition();
  const packInput = useRef<HTMLInputElement>(null);
  const galleryInput = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const savedOrder = useRef(initialImages.map((i) => i.id).join());

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Có lỗi xảy ra, thử lại nhé.");
    } finally {
      setBusy(null);
    }
  };

  const onPackshot = (file?: File) => {
    if (!file) return;
    const bad = checkFile(file);
    if (bad) return setError(bad);
    run("Đang tải ảnh chính…", async () => {
      const url = await upload(file, `${slug}/chinh`);
      await setPackshot(productId, url);
      setPackshotState(url);
    });
  };

  const onGallery = (files: FileList | File[]) => {
    const list = Array.from(files);
    const bad = list.map(checkFile).find(Boolean);
    if (bad) return setError(bad);
    run(`Đang tải ${list.length} ảnh…`, async () => {
      let n = items.length;
      for (const file of list) {
        n += 1;
        setBusy(`Đang tải ảnh ${n - items.length}/${list.length}…`);
        const url = await upload(file, `${slug}/bo-suu-tap`);
        const row = await addProductImage(productId, url, `${name} — ảnh ${n}`);
        setItems((prev) => [...prev, row]);
      }
    });
  };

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
        setError(e instanceof Error ? e.message : "Không lưu được thứ tự ảnh.");
      }
    });
  };

  return (
    <Card className="mb-5 p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-semibold">Hình ảnh</h2>
        {busy && <span className="animate-pulse text-sm text-accent">{busy}</span>}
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
            {packshot ? (
              <Image src={packshot} alt={`${name} — ảnh chính`} fill sizes="240px" className="object-contain p-3" />
            ) : (
              <div className="grid h-full place-items-center p-4 text-center text-sm text-muted">
                Chưa có ảnh.
                <br />
                Web đang vẽ hũ tự động.
              </div>
            )}
          </div>
          <input
            ref={packInput}
            type="file"
            accept={TYPES.join(",")}
            hidden
            onChange={(e) => {
              onPackshot(e.target.files?.[0]);
              e.target.value = "";
            }}
          />
          <div className="mt-2 flex gap-2">
            <button
              type="button"
              disabled={!!busy}
              onClick={() => packInput.current?.click()}
              className="flex-1 rounded-full bg-accent px-3 py-2 text-sm font-semibold text-ink disabled:opacity-50"
            >
              {packshot ? "Đổi ảnh" : "Tải ảnh lên"}
            </button>
            {packshot && (
              <button
                type="button"
                disabled={!!busy}
                onClick={() => {
                  if (!confirm("Xoá ảnh chính? Web sẽ quay lại hũ vẽ tự động.")) return;
                  run("Đang xoá…", async () => {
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
                    run("Đang xoá…", async () => {
                      await deleteProductImage(img.id);
                      setItems((prev) => prev.filter((x) => x.id !== img.id));
                    });
                  }}
                />
              ))}
            </Reorder.Group>
          )}

          <input
            ref={galleryInput}
            type="file"
            accept={TYPES.join(",")}
            multiple
            hidden
            onChange={(e) => {
              if (e.target.files?.length) onGallery(e.target.files);
              e.target.value = "";
            }}
          />
          <button
            type="button"
            disabled={!!busy}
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
            className={`w-full rounded-xl border-2 border-dashed px-4 py-8 text-center text-sm transition-colors disabled:opacity-50 ${
              dragOver ? "border-accent bg-accent/10 text-cream" : "border-cream/15 text-muted hover:border-cream/40 hover:text-cream"
            }`}
          >
            <span className="block font-medium text-cream">+ Thêm ảnh</span>
            Bấm để chọn hoặc kéo thả nhiều ảnh vào đây · JPG, PNG, WebP · tối đa {MAX_MB} MB/ảnh
          </button>
        </div>
      </div>
    </Card>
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
