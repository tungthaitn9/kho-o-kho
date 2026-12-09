import type { Metadata } from "next";
import clsx from "clsx";
import Image from "next/image";
import Link from "next/link";
import { togglePublished } from "@/app/admin/actions";
import { NewProductForm } from "@/components/admin/NewProductForm";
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

const FILTERS = { "": "Tất cả", ban: "Đang hiện", an: "Đang ẩn" } as const;

export default async function ProductsPage({ searchParams }: PageProps<"/admin/san-pham">) {
  const { sb } = await requireAdmin();
  const loc = String((await searchParams).loc ?? "");
  const filter = (loc in FILTERS ? loc : "") as keyof typeof FILTERS;
  const { data, error } = await sb
    .from("products")
    .select("id, slug, name, accent_color, packshot_url, product_images(id), badge, is_published, is_featured, product_variants(label, price, stock)")
    .order("sort_order");
  if (error) throw new Error(error.message);
  const all = (data ?? []) as Row[];
  const count = { "": all.length, ban: all.filter((p) => p.is_published).length, an: all.filter((p) => !p.is_published).length };
  const products = all.filter((p) => (filter === "ban" ? p.is_published : filter === "an" ? !p.is_published : true));

  return (
    <>
      <PageTitle aside={<NewProductForm />}>Sản phẩm</PageTitle>
      {all.length > 0 && (
        <nav className="mb-4 flex flex-wrap gap-2 text-sm" aria-label="Lọc theo trạng thái">
          {(Object.keys(FILTERS) as (keyof typeof FILTERS)[]).map((k) => (
            <Link
              key={k}
              href={k ? `/admin/san-pham?loc=${k}` : "/admin/san-pham"}
              className={clsx(
                "rounded-full border px-3 py-1",
                filter === k ? "border-accent text-cream" : "border-cream/15 text-muted hover:text-cream",
              )}
            >
              {FILTERS[k]} · {count[k]}
            </Link>
          ))}
        </nav>
      )}
      {all.length > 0 && !products.length ? (
        <Empty>Không có sản phẩm nào {filter === "an" ? "đang ẩn" : "đang hiện trên web"}.</Empty>
      ) : !products.length ? (
        <Empty>
          Chưa có sản phẩm nào. Bấm &quot;+ Thêm sản phẩm&quot; ở trên để tạo, hoặc chạy file{" "}
          <code className="text-cream">supabase/seed.sql</code> trong Supabase SQL Editor để nạp 6 sản phẩm mẫu.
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
                    role="switch"
                    aria-checked={p.is_published}
                    aria-label={`Hiện ${p.name} trên web`}
                    title={p.is_published ? "Bấm để ẩn khỏi web" : "Bấm để hiện lên web"}
                    className="flex items-center gap-2 text-sm"
                  >
                    <span
                      className={clsx(
                        "relative h-6 w-11 rounded-full transition-colors",
                        p.is_published ? "bg-emerald-400" : "bg-cream/15",
                      )}
                    >
                      <span
                        className={clsx(
                          "absolute top-1 size-4 rounded-full bg-ink transition-all",
                          p.is_published ? "left-6" : "left-1 bg-cream/60",
                        )}
                      />
                    </span>
                    <span className={clsx("w-14 text-left", p.is_published ? "text-emerald-300" : "text-muted")}>
                      {p.is_published ? "Đang hiện" : "Đang ẩn"}
                    </span>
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
