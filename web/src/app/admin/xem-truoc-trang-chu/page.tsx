import type { Metadata } from "next";
import { Suspense } from "react";
import { HomePreviewHost } from "@/components/admin/HomePreviewHost";
import { getHeroVideo } from "@/lib/hero-video";
import { getProducts, getStage } from "@/lib/queries";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Xem trước trang chủ" };

/** Chỉ dùng trong khung xem trước (iframe) của Admin → Trang chủ: nhận nội dung đang sửa qua postMessage. */
export default function HomePreviewPage() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}

async function Preview() {
  await requireAdmin();
  const [products, stage, video] = await Promise.all([getProducts(), getStage(), getHeroVideo()]);
  return <HomePreviewHost products={products} stage={stage} video={video} />;
}
