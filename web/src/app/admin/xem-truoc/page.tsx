import type { Metadata } from "next";
import { Suspense } from "react";
import { StagePreviewHost } from "@/components/admin/StagePreviewHost";
import { getStage, mapRow } from "@/lib/queries";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Xem trước banner" };

/** Trang chỉ dùng trong khung xem trước (iframe) của admin: banner trang chủ, nhận cấu hình qua postMessage. */
export default function PreviewPage() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}

async function Preview() {
  const { sb } = await requireAdmin();
  const [{ data }, stage] = await Promise.all([
    sb
      .from("products")
      .select("*, product_variants(*), product_images(*)")
      .order("sort_order"),
    getStage(),
  ]);
  const products = (data ?? []).map(mapRow).filter((p) => p.variants.length);
  const published = new Set((data ?? []).filter((r) => r.is_published).map((r) => r.slug));
  if (!products.length) return <p className="p-10 text-muted">Chưa có sản phẩm.</p>;
  return <StagePreviewHost products={products} published={[...published]} stage={stage} />;
}
