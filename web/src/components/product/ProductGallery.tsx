"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import type { ProductImage } from "@/lib/types";

/** Bộ sưu tập ảnh thật ở trang chi tiết + xem ảnh lớn (dialog gốc của trình duyệt: có sẵn Esc, khoá focus). */
export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);

  const open = (i: number) => {
    setIndex(i);
    dialog.current?.showModal();
  };
  const go = useCallback((d: number) => setIndex((i) => (i + d + images.length) % images.length), [images.length]);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, [go]);

  if (!images.length) return null;
  const current = images[index];

  return (
    <section aria-labelledby="gallery-title" className="scroll-mt-24 mx-auto max-w-7xl px-5 pb-16 md:px-8">
      <h2 id="gallery-title" className="mb-5 font-display text-3xl font-extrabold">
        Hình ảnh thực tế
      </h2>
      <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0">
        {images.map((img, i) => (
          <li key={img.url} className="w-[70vw] shrink-0 snap-start md:w-auto">
            <button
              type="button"
              onClick={() => open(i)}
              className="group relative block aspect-square w-full overflow-hidden rounded-2xl bg-ink-2"
              aria-label={`Xem ảnh lớn: ${img.alt}`}
            >
              <Image
                src={img.url}
                alt={img.alt}
                fill
                sizes="(max-width: 768px) 70vw, 300px"
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        aria-label={`Ảnh ${name}`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto h-dvh max-h-none w-screen max-w-none bg-transparent p-0 backdrop:bg-ink/95"
      >
        <div className="relative grid h-full place-items-center p-4 md:p-12" onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}>
          {current && (
            <figure className="relative h-full w-full max-w-5xl">
              <Image src={current.url} alt={current.alt} fill sizes="100vw" className="object-contain" />
              <figcaption className="absolute inset-x-0 -bottom-1 text-center text-sm text-cream/70">
                {current.alt} · {index + 1}/{images.length}
              </figcaption>
            </figure>
          )}
          <button
            type="button"
            autoFocus
            onClick={() => dialog.current?.close()}
            className="absolute top-4 right-4 grid size-11 place-items-center rounded-full bg-cream text-xl text-ink"
            aria-label="Đóng"
          >
            ×
          </button>
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                className="absolute left-3 grid size-11 place-items-center rounded-full bg-cream/15 text-2xl text-cream hover:bg-cream/25"
                aria-label="Ảnh trước"
              >
                ‹
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                className="absolute right-3 grid size-11 place-items-center rounded-full bg-cream/15 text-2xl text-cream hover:bg-cream/25"
                aria-label="Ảnh sau"
              >
                ›
              </button>
            </>
          )}
        </div>
      </dialog>
    </section>
  );
}
