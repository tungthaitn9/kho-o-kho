import type { Metadata } from "next";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { togglePublished } from "@/app/admin/actions";
import { Card, Empty, PageTitle } from "@/components/admin/ui";
import { formatVnd } from "@/lib/site";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Sản phẩm" };

type Row = {
  id: string;
  slug: string;
  name: string;
  accent_color: string;
  packshot_url: string | null;
  product_images: { id: string }[];
  badge: string | null;
  is_published: boolean;
  is_featured: boolean;
  product_variants: { label: string; price: number; stock: number | null }[];
};

export default async function ProductsPage() {
  const { sb } = await requireAdmin();
  const { data, error } = await sb
    .from("products")
    .select("id, slug, name, accent_color, packshot_url, product_images(id), badge, is_published, is_featured, product_variants(label, price, stock)")
    .order("sort_order");
  if (error) throw new Error(error.message);
  const products = (data ?? []) as Row[];

  return (
    <>
      <PageTitle>Sản phẩm</PageTitle>
      {!products.length ? (
        <Empty>
          Chưa có sản phẩm trong database. Chạy file <code className="text-cream">supabase/seed.sql</code> trong Supabase SQL
          Editor để nạp 6 sản phẩm mẫu.
        </Empty>
      ) : (
        <div className="grid gap-3">
          {products.map((p) => {
            const prices = p.product_variants.map((v) => v.price);
            const lowStock = p.product_variants.some((v) => (v.stock ?? 0) <= 5);
            return (
              <Card key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                {p.packshot_url ? (
                  <span className="relative size-12 shrink-0">
                    <Image src={p.packshot_url} alt="" fill sizes="48px" className="object-contain" />
                  </span>
                ) : (
                  <span className="size-12 shrink-0 rounded-full" style={{ background: p.accent_color }} aria-hidden />
                )}
                <div className="min-w-0 flex-1">
                  <Link href={`/admin/san-pham/${p.slug}`} className="font-semibold hover:text-accent">
                    {p.name}
                  </Link>
                  <div className="mt-0.5 flex flex-wrap gap-x-3 text-sm text-muted">
                    <span>
                      {prices.length ? `${formatVnd(Math.min(...prices))}${prices.length > 1 ? ` – ${formatVnd(Math.max(...prices))}` : ""}` : "Chưa có giá"}
                    </span>
                    <span>{p.product_variants.map((v) => v.label).join(" · ")}</span>
                    {p.badge && <span className="text-accent">{p.badge}</span>}
                    <span className={p.packshot_url ? undefined : "text-amber-300"}>
                      {p.packshot_url ? `${p.product_images.length} ảnh phụ` : "Chưa có ảnh"}
                    </span>
                    {lowStock && <span className="text-amber-300">Sắp hết hàng</span>}
                  </div>
                </div>
                <form action={togglePublished}>
                  <input type="hidden" name="id" value={p.id} />
                  <input type="hidden" name="next" value={String(!p.is_published)} />
                  <button
                    title={p.is_published ? "Bấm để ẩn khỏi web" : "Bấm để hiện lên web"}
                    className={clsx(
                      "rounded-full px-3 py-1.5 text-xs font-semibold",
                      p.is_published ? "bg-emerald-400 text-ink" : "bg-cream/10 text-muted",
                    )}
                  >
                    {p.is_published ? "Đang bán" : "Đang ẩn"}
                  </button>
                </form>
                <Link href={`/admin/san-pham/${p.slug}`} className="rounded-full border border-cream/15 px-4 py-1.5 text-sm hover:border-accent">
                  Sửa
                </Link>
              </Card>
            );
          })}
        </div>
      )}
    </>
  );
}
