"use client";

import Image from "next/image";
import { useState } from "react";
import type { ProductImage } from "@/lib/types";
import { Lightbox } from "./Lightbox";

/** Ô nào to, ô nào nhỏ trên máy tính, tuỳ số ảnh (tối đa 5 ô; ô cuối ghi "+N" nếu còn ảnh) */
function tileClass(n: number, i: number) {
  if (n === 1) return "md:col-span-4 md:row-span-2";
  if (n === 2) return "md:col-span-2 md:row-span-2";
  if (i === 0) return "md:col-span-2 md:row-span-2";
  if (n === 3) return "md:col-span-2";
  if (n === 4) return i === 1 ? "md:col-span-2" : "";
  return "";
}

/** Bộ sưu tập ảnh thật ở trang chi tiết; bấm ảnh để xem toàn màn hình */
export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
  const [open, setOpen] = useState<number | null>(null);
  if (!images.length) return null;
  const n = images.length;
  const shown = images.slice(0, 5);

  return (
    <section aria-labelledby="gallery-title" className="mx-auto max-w-7xl scroll-mt-24 px-5 pb-16 md:px-8">
      <div className="mb-6 flex items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">Ảnh chụp thật</p>
          <h2 id="gallery-title" className="mt-1 font-display text-3xl font-extrabold md:text-4xl">
            Hình ảnh thực tế
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setOpen(0)}
          className="group flex shrink-0 items-center gap-2 rounded-full border border-cream/15 px-4 py-2 text-sm font-semibold transition-colors hover:border-cream/40 hover:bg-cream/5"
        >
          <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
          </svg>
          Xem {n} ảnh
        </button>
      </div>

      <ul
        className={
          "-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2 [scrollbar-width:none] md:mx-0 md:grid md:grid-cols-4 md:gap-4 md:overflow-visible md:px-0 md:pb-0 " +
          (n <= 2 ? "md:h-[26rem] md:grid-rows-1" : "md:h-[34rem] md:grid-rows-2")
        }
      >
        {shown.map((img, i) => {
          const more = i === shown.length - 1 && n > shown.length ? n - shown.length : 0;
          return (
            <li
              key={img.url}
              className={`relative aspect-[4/5] w-[78vw] shrink-0 snap-center md:aspect-auto md:w-auto ${tileClass(Math.min(n, 5), i)} ${n <= 2 ? "md:row-span-1" : ""}`}
            >
              <button
                type="button"
                onClick={() => setOpen(i)}
                aria-label={more ? `Xem thêm ${more} ảnh` : `Xem ảnh lớn: ${img.alt}`}
                className="group absolute inset-0 block cursor-zoom-in overflow-hidden rounded-3xl bg-ink-2 ring-1 ring-cream/10 transition-shadow duration-500 hover:shadow-[0_20px_50px_-15px_rgb(0_0_0/0.8)]"
              >
                <Image
                  src={img.url}
                  alt={img.alt}
                  fill
                  sizes={i === 0 ? "(max-width: 768px) 80vw, 50vw" : "(max-width: 768px) 80vw, 25vw"}
                  className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
                />
                {/* rê chuột: tối dần từ dưới, hiện tên ảnh và nút phóng to */}
                <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent opacity-60 transition-opacity duration-500 group-hover:opacity-100" />
                <span className="absolute right-3 top-3 grid size-10 scale-75 place-items-center rounded-full bg-white/15 opacity-0 ring-1 ring-white/20 backdrop-blur-md transition duration-300 group-hover:scale-100 group-hover:opacity-100">
                  <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                    <path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7" />
                  </svg>
                </span>
                <span className="absolute inset-x-4 bottom-3 translate-y-1 truncate text-left text-sm text-cream/90 opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                  {img.alt}
                </span>
                {more > 0 && (
                  <span className="absolute inset-0 grid place-items-center bg-black/55 backdrop-blur-[2px] transition-colors group-hover:bg-black/45">
                    <span className="text-center font-display">
                      <span className="block text-4xl font-extrabold">+{more}</span>
                      <span className="text-sm text-cream/75">ảnh nữa</span>
                    </span>
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>

      <Lightbox images={images} name={name} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />
    </section>
  );
}
