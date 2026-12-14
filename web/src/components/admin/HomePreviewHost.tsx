"use client";

import { useEffect } from "react";
import { HomeSections } from "@/components/sections/HomeSections";
import type { HomeSettings } from "@/lib/home";
import type { StageData } from "@/lib/stage";
import type { Product } from "@/lib/types";
import { usePreviewMessage } from "./PreviewFrame";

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
  const msg = usePreviewMessage<HomeSettings>();

  // bấm chọn phần nào ở admin thì cuộn tới phần đó (scroll tăng mỗi lần bấm, kể cả bấm lại cùng phần)
  const focus = msg?.focus;
  const scroll = msg?.scroll;
  useEffect(() => {
    if (!focus) return;
    const el = document.querySelector(`[data-home-section="${focus}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, [focus, scroll]);

  return <HomeSections products={products} stage={stage} video={video} home={msg?.data} />;
}
