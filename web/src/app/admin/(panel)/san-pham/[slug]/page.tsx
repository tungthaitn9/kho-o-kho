import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteProduct } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ImageManager } from "@/components/admin/ImageManager";
import { Card } from "@/components/admin/ui";
import {
  ProductForm,
  type EditableProduct,
} from "@/components/admin/ProductForm";
import { normalizeConfig, normalizeSettings } from "@/lib/stage";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Sửa sản phẩm" };

export default async function EditProductPage({
  params,
  searchParams,
}: PageProps<"/admin/san-pham/[slug]">) {
  const { sb } = await requireAdmin();
  const { slug } = await params;
  const isNew = (await searchParams).moi === "1";
  const [{ data }, t, s] = await Promise.all([
    sb
      .from("products")
      .select(
        "id, slug, name, flavor, short_desc, description, ingredients, storage_guide, badge, spice_level, sort_order, is_published, is_featured, accent_color, accent_deep, particles, stage_word, stage_template_id, packshot_url, product_images(id, url, alt, sort_order), product_variants(id, sku, label, weight_g, price, compare_at_price, stock, is_default)",
      )
      .eq("slug", slug)
      .maybeSingle(),
    sb
      .from("stage_templates")
      .select("id, name, config")
      .order("sort_order")
      .order("created_at"),
    sb.from("stage_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  const stage = {
    templates: (t.data ?? []).map((r) => ({
      id: r.id as string,
      name: r.name as string,
      config: normalizeConfig(r.config),
    })),
    settings: normalizeSettings(s.data),
  };
  if (!data) notFound();
  const product = data as EditableProduct & {
    packshot_url: string | null;
    product_images: {
      id: string;
      url: string;
      alt: string;
      sort_order: number;
    }[];
  };
  product.product_variants.sort((a, b) => a.price - b.price);
  product.product_images.sort((a, b) => a.sort_order - b.sort_order);

  return (
    <>
      <Link
        href="/admin/san-pham"
        className="text-sm text-muted hover:text-cream"
      >
        ← Danh sách sản phẩm
      </Link>
      <div className="mt-3 mb-6 flex flex-wrap items-baseline gap-3">
        <h1 className="font-display text-3xl font-extrabold">{product.name}</h1>
        <span
          className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${product.is_published ? "bg-emerald-400/15 text-emerald-300" : "bg-cream/10 text-muted"}`}
        >
          {product.is_published ? "Đang hiện trên web" : "Đang ẩn"}
        </span>
        {product.is_published && (
          <Link
            href={`/san-pham/${product.slug}`}
            target="_blank"
            className="text-sm text-muted hover:text-cream"
          >
            Xem trên web ↗
          </Link>
        )}
      </div>
      {isNew && (
        <p className="mb-6 rounded-xl bg-emerald-400/10 px-4 py-3 text-sm text-emerald-200">
          Đã tạo sản phẩm (đang ẩn). Thêm ảnh, mô tả ngắn, màu và hiệu ứng, rồi bật &quot;Hiện trên web&quot; và bấm Lưu.
        </p>
      )}
      <ImageManager
        productId={product.id}
        slug={product.slug}
        name={product.name}
        packshot={product.packshot_url}
        images={product.product_images}
      />
      <ProductForm product={product} stage={stage} />

      <Card className="mt-8 flex flex-wrap items-center justify-between gap-3 border-accent/30 p-5">
        <div>
          <h2 className="font-semibold">Xoá sản phẩm</h2>
          <p className="text-sm text-muted">
            Xoá hẳn sản phẩm, các quy cách và ảnh của nó. Chỉ muốn tạm ngừng bán thì tắt &quot;Hiện trên web&quot;.
          </p>
        </div>
        <form action={deleteProduct}>
          <input type="hidden" name="id" value={product.id} />
          <ConfirmButton message={`Xoá hẳn "${product.name}"? Không hoàn tác được.`}>Xoá sản phẩm</ConfirmButton>
        </form>
      </Card>
    </>
  );
}
