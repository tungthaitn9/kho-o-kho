import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ImageManager } from "@/components/admin/ImageManager";
import {
  ProductForm,
  type EditableProduct,
} from "@/components/admin/ProductForm";
import { normalizeConfig, normalizeSettings } from "@/lib/stage";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Sửa sản phẩm" };

export default async function EditProductPage({
  params,
}: PageProps<"/admin/san-pham/[slug]">) {
  const { sb } = await requireAdmin();
  const { slug } = await params;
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
        <Link
          href={`/san-pham/${product.slug}`}
          target="_blank"
          className="text-sm text-muted hover:text-cream"
        >
          Xem trên web ↗
        </Link>
      </div>
      <ImageManager
        productId={product.id}
        slug={product.slug}
        name={product.name}
        packshot={product.packshot_url}
        images={product.product_images}
      />
      <ProductForm product={product} stage={stage} />
    </>
  );
}
