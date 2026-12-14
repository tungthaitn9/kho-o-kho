import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { seedProducts } from "@/data/products";
import { DEFAULT_CONTACT, normalizeContact, type ContactSettings } from "@/lib/contact";
import { supabasePublic } from "@/lib/supabase/server";
import { DEFAULT_SETTINGS, normalizeConfig, normalizeSettings, type StageData } from "@/lib/stage";
import type { Product } from "@/lib/types";

/* eslint-disable @typescript-eslint/no-explicit-any */
export function mapRow(row: any): Product {
  const variants = [...(row.product_variants ?? [])].sort(
    (a: any, b: any) => Number(b.is_default) - Number(a.is_default) || a.price - b.price,
  );
  const reviews = (row.reviews ?? []).filter((r: any) => r.is_approved);
  return {
    slug: row.slug,
    name: row.name,
    flavor: row.flavor ?? "",
    shortDesc: row.short_desc ?? "",
    description: String(row.description ?? "").split(/\n{2,}/).filter(Boolean),
    ingredients: row.ingredients ?? "",
    nutrition: row.nutrition ?? [],
    storage: row.storage_guide ?? "",
    shelfLifeDays: row.shelf_life_days ?? 0,
    spiceLevel: row.spice_level ?? 0,
    accent: row.accent_color,
    accentDeep: row.accent_deep ?? "#1a0f0a",
    particles: row.particles ?? ["chili", "sesame"],
    badge: row.badge ?? undefined,
    isFeatured: Boolean(row.is_featured),
    stageTemplateId: row.stage_template_id ?? null,
    stageWord: row.stage_word ?? undefined,
    packshot: row.packshot_url ?? undefined,
    images: [...(row.product_images ?? [])]
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((i: any) => ({ url: i.url, alt: i.alt })),
    pairing: row.pairing ?? [],
    variants: variants.map((v: any) => ({
      sku: v.sku,
      label: v.label,
      weightG: v.weight_g,
      price: v.price,
      compareAtPrice: v.compare_at_price ?? undefined,
      isDefault: v.is_default,
    })),
    faqs: [...(row.faqs ?? [])]
      .sort((a: any, b: any) => a.sort_order - b.sort_order)
      .map((f: any) => ({ question: f.question, answer: f.answer })),
    reviews: reviews.map((r: any) => ({
      author: r.author_name,
      rating: r.rating,
      content: r.content ?? "",
      date: String(r.created_at).slice(0, 10),
    })),
    reviewsVerified: true,
    keywords: row.seo_keywords ?? [],
    updatedAt: String(row.updated_at).slice(0, 10),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */

/** Lấy tất cả sản phẩm đã xuất bản. Có cache, xoá bằng revalidateTag("products"). */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const sb = supabasePublic();
  if (!sb) return seedProducts;

  const { data, error } = await sb
    .from("products")
    .select("*, product_variants(*), product_images(*), faqs(*), reviews(*)")
    .eq("is_published", true)
    .order("sort_order");

  if (error) {
    console.error("[supabase] getProducts:", error.message);
    return seedProducts;
  }
  // Admin ẩn hết sản phẩm → trả về rỗng thật (không hiện dữ liệu mẫu)
  return data.map(mapRow);
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const all = await getProducts();
  return all.find((p) => p.slug === slug);
}


/** Mẫu hiệu ứng + cài đặt banner trang chủ. Dùng chung tag "products" nên lưu ở admin là cập nhật ngay. */
export async function getStage(): Promise<StageData> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const fallback: StageData = { settings: DEFAULT_SETTINGS, templates: [] };
  const sb = supabasePublic();
  if (!sb) return fallback;

  const [t, s] = await Promise.all([
    sb.from("stage_templates").select("id, name, config").order("sort_order").order("created_at"),
    sb.from("stage_settings").select("*").eq("id", 1).maybeSingle(),
  ]);
  if (t.error || s.error) {
    console.error("[supabase] getStage:", (t.error ?? s.error)?.message);
    return fallback;
  }
  return {
    settings: normalizeSettings(s.data),
    templates: (t.data ?? []).map((r) => ({ id: r.id, name: r.name, config: normalizeConfig(r.config) })),
  };
}

/** Thông tin liên hệ (chân trang, nút nổi, trang Liên hệ). Cùng tag "products" nên lưu ở admin là cập nhật ngay. */
export async function getContact(): Promise<ContactSettings> {
  "use cache";
  cacheTag("products");
  cacheLife("hours");

  const sb = supabasePublic();
  if (!sb) return DEFAULT_CONTACT;
  // select * để Supabase chưa có cột contact cũng không lỗi
  const { data, error } = await sb.from("stage_settings").select("*").eq("id", 1).maybeSingle();
  if (error) {
    console.error("[supabase] getContact:", error.message);
    return DEFAULT_CONTACT;
  }
  return data?.contact == null ? DEFAULT_CONTACT : normalizeContact(data.contact);
}
