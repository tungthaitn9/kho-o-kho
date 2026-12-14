"use client";

import { useEffect, useState } from "react";
import { HomeSections } from "@/components/sections/HomeSections";
import type { HomeSectionId, HomeSettings } from "@/lib/home";
import type { StageData } from "@/lib/stage";
import type { Product } from "@/lib/types";

export type HomePreviewMessage = { type: "home-preview"; home: HomeSettings; focus?: HomeSectionId | null; scroll?: number };

/** Trang chủ trong khung xem trước: dựng lại theo nội dung admin đang sửa, cuộn tới phần đang chọn. */
export function HomePreviewHost({
  products,
  stage,
  video,
}: {
  products: Product[];
  stage: StageData;
  video: { mp4: string; poster: string };
}) {
  const [msg, setMsg] = useState<HomePreviewMessage | null>(null);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin || e.data?.type !== "home-preview") return;
      setMsg(e.data as HomePreviewMessage);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "home-preview-ready" }, location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  // bấm chọn phần nào ở admin thì cuộn tới phần đó (scroll tăng mỗi lần bấm, kể cả bấm lại cùng phần)
  const focus = msg?.focus;
  const scroll = msg?.scroll;
  useEffect(() => {
    if (!focus) return;
    const el = document.querySelector(`[data-home-section="${focus}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, [focus, scroll]);

  return <HomeSections products={products} stage={stage} video={video} home={msg?.home} />;
}
