"use client";

import { useInView } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";

/**
 * Video giới thiệu render sẵn bằng Remotion (thư mục /video).
 * Chạy: cd ../video && npm run render:hero → xuất ra web/public/videos/hero.mp4
 * Video chỉ tải và phát khi cuộn tới (preload="none"). Thiếu file / lỗi tải → ẩn cả khung, không để ô trống.
 */
export function VideoShowcase() {
  const ref = useRef<HTMLVideoElement>(null);
  const inView = useInView(ref, { amount: 0.4 });
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (inView) v.play().catch(() => {});
    else v.pause();
  }, [inView]);

  if (failed) return null;

  return (
    <section className="mx-auto max-w-7xl px-5 py-12 md:px-8" aria-label="Video giới thiệu">
      <Reveal>
        <div className="relative aspect-video overflow-hidden rounded-[32px] border border-cream/10 bg-ink-2">
          <video
            ref={ref}
            className="h-full w-full object-cover"
            muted
            loop
            playsInline
            preload="none"
            poster="/videos/hero-poster.jpg"
            aria-label="Video giới thiệu quy trình làm khô"
          >
            <source src="/videos/hero.mp4" type="video/mp4" onError={() => setFailed(true)} />
          </video>
        </div>
      </Reveal>
    </section>
  );
}
