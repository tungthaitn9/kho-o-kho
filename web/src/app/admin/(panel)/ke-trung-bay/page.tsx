import type { Metadata } from "next";
import { ShelfForm } from "@/components/admin/ShelfForm";
import { Card, PageTitle } from "@/components/admin/ui";
import { normalizeSettings } from "@/lib/stage";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Kệ trưng bày" };

export default async function ShelfPage() {
  const { sb } = await requireAdmin();
  const [s, p] = await Promise.all([
    sb.from("stage_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("products").select("slug, name, packshot_url, accent_color, is_published").order("sort_order"),
  ]);
  const settings = normalizeSettings(s.data);
  const noColumn = !s.error && s.data != null && !("shelf" in s.data);
  const products = (p.data ?? []).map((r) => ({
    slug: r.slug as string,
    name: r.name as string,
    image: (r.packshot_url as string | null) ?? undefined,
    accent: (r.accent_color as string | null) ?? "#5a140a",
    published: Boolean(r.is_published),
  }));

  return (
    <>
      <PageTitle>Kệ trưng bày</PageTitle>
      <p className="-mt-4 mb-6 max-w-2xl text-sm text-muted">
        Kệ gỗ trên trang chủ, nằm chỗ video cũ. Khách bấm vào món nào thì món đó bay ra giữa màn hình để xem cận cảnh và thêm vào giỏ.
      </p>
      {noColumn && (
        <Card className="mb-6 p-4 text-sm">
          Supabase chưa có chỗ lưu kệ. Chạy file <code>supabase/shelf.sql</code> trong Supabase → SQL Editor một lần rồi tải lại trang. Trước khi
          chạy, trang chủ vẫn hiện kệ với mọi sản phẩm đang bán.
        </Card>
      )}
      <ShelfForm initial={settings.shelf} products={products} />
    </>
  );
}
