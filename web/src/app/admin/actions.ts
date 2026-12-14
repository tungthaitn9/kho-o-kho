"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/admin";
import {
  DEFAULT_CONFIG,
  INGREDIENTS,
  LAYOUTS,
  normalizeConfig,
  normalizeMarquee,
  normalizeShelf,
  type MarqueeSettings,
  type ShelfSettings,
  type StageConfig,
  type StageSettings,
} from "@/lib/stage";
import { normalizeContact, type ContactSettings } from "@/lib/contact";
import { normalizeHome, type HomeSettings } from "@/lib/home";
import { dispatchVideoRender, githubReady, recentVideoRuns } from "@/lib/github";
import { videoLatestUrl } from "@/lib/hero-video";
import { slugify } from "@/lib/slug";
import { requireAdmin, supabaseServer } from "@/lib/supabase/auth";

/**
 * Lưu xong thì làm mới cache trang bán hàng.
 * Cache nằm riêng ở từng nơi chạy web: lưu từ admin trên máy local (next dev) chỉ làm mới bản local,
 * nên khi không chạy trên Vercel thì báo thêm cho web thật (PRODUCTION_URL) làm mới qua /api/revalidate.
 */
async function refreshStore() {
  updateTag("products");
  const prod = process.env.PRODUCTION_URL;
  const secret = process.env.REVALIDATE_SECRET;
  if (process.env.VERCEL || !prod || !secret) return;
  try {
    await fetch(`${prod.replace(/\/$/, "")}/api/revalidate`, {
      method: "POST",
      headers: { "x-revalidate-secret": secret },
      signal: AbortSignal.timeout(8000),
    });
  } catch (e) {
    console.error("[revalidate] không báo được web thật:", e instanceof Error ? e.message : e);
  }
}

export type FormState = { ok: boolean; message: string } | null;

/* ===== Đăng nhập ===== */
export async function signIn(_prev: FormState, formData: FormData): Promise<FormState> {
  const sb = await supabaseServer();
  if (!sb) return { ok: false, message: "Chưa cấu hình Supabase trong .env.local." };

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: "Sai email hoặc mật khẩu." };

  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) {
    await sb.auth.signOut();
    return { ok: false, message: "Tài khoản này chưa có quyền admin (chưa có trong bảng admins)." };
  }
  redirect("/admin");
}

export async function signOut() {
  const sb = await supabaseServer();
  await sb?.auth.signOut();
  redirect("/admin/login");
}

/* ===== Đơn hàng ===== */
const statusSchema = z.enum(ORDER_STATUSES.map((s) => s.value) as [string, ...string[]]);

export async function setOrderStatus(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const status = statusSchema.parse(formData.get("status"));
  const { error } = await sb.from("orders").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

/* ===== Sản phẩm ===== */
const optText = z.preprocess((v) => (typeof v === "string" && v.trim() === "" ? null : v), z.string().trim().nullable());
const optInt = z.preprocess(
  (v) => (v === "" || v == null ? null : Number(String(v).replace(/[.,\s]/g, ""))),
  z.number().int().min(0).nullable(),
);

const productSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(2, "Tên quá ngắn").max(120),
  flavor: optText,
  short_desc: z.string().trim().min(20, "Mô tả ngắn tối thiểu 20 ký tự").max(160, "Mô tả ngắn tối đa 160 ký tự (dùng cho Google)"),
  description: optText,
  ingredients: optText,
  storage_guide: optText,
  badge: optText,
  spice_level: z.coerce.number().int().min(0).max(3),
  sort_order: z.coerce.number().int(),
  is_published: z.boolean(),
  is_featured: z.boolean(),
  accent_color: z.string().regex(/^#[0-9a-f]{6}$/i, "Màu nhấn không hợp lệ"),
  accent_deep: z.string().regex(/^#[0-9a-f]{6}$/i, "Màu nền không hợp lệ"),
  particles: z.preprocess(
    (v) => [...new Set(String(v ?? "").split(",").filter((k) => k in INGREDIENTS))],
    z.array(z.string()).max(7),
  ),
  stage_word: z.preprocess((v) => (typeof v === "string" && v.trim() ? v.trim() : null), z.string().max(30, "Chữ nền tối đa 30 ký tự").nullable()),
  stage_template_id: z.preprocess((v) => (v ? v : null), z.uuid().nullable()),
});

const variantSchema = z.object({
  id: z.union([z.uuid(), z.string().regex(/^new-\d+$/)]),
  label: z.string().trim().min(1, "Thiếu tên quy cách"),
  price: z.preprocess((v) => Number(String(v).replace(/[.,\s]/g, "")), z.number().int().min(1000, "Giá không hợp lệ")),
  compare_at_price: optInt,
  stock: optInt,
});

export async function saveProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();

  const parsed = productSchema.safeParse({
    ...Object.fromEntries(formData),
    is_published: formData.get("is_published") === "on",
    is_featured: formData.get("is_featured") === "on",
  });
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };

  const variantIds = formData.getAll("variant_id").map(String);
  const removedIds = formData.getAll("remove_variant").map(String).filter((v) => z.uuid().safeParse(v).success);
  const defaultId = String(formData.get("default_variant") ?? "");
  if (!variantIds.length) return { ok: false, message: "Sản phẩm cần ít nhất một quy cách (gói/hũ) có giá." };
  const variants = [];
  for (const vid of variantIds) {
    const v = variantSchema.safeParse({
      id: vid,
      label: formData.get(`label_${vid}`),
      price: formData.get(`price_${vid}`),
      compare_at_price: formData.get(`compare_${vid}`),
      stock: formData.get(`stock_${vid}`),
    });
    if (!v.success) return { ok: false, message: v.error.issues[0].message };
    if (v.data.compare_at_price != null && v.data.compare_at_price <= v.data.price) {
      return { ok: false, message: `"${v.data.label}": giá gạch phải lớn hơn giá bán (hoặc để trống).` };
    }
    variants.push(v.data);
  }

  const { id, ...fields } = parsed.data;
  const { data: saved, error } = await sb.from("products").update(fields).eq("id", id).select("slug").single();
  if (error) return { ok: false, message: `Lỗi lưu sản phẩm: ${error.message}` };

  // Xoá quy cách bị bỏ (trước khi thêm mới để không vướng SKU)
  if (removedIds.length) {
    const { error: e } = await sb.from("product_variants").delete().in("id", removedIds).eq("product_id", id);
    if (e) {
      return {
        ok: false,
        message:
          e.code === "23503"
            ? "Không xoá được quy cách đã có trong đơn hàng. Hãy chạy file supabase/products-admin.sql trong Supabase, hoặc đặt tồn kho = 0 thay vì xoá."
            : `Lỗi xoá quy cách: ${e.message}`,
      };
    }
  }

  const isDefault = (vid: string) => vid === defaultId || (!variantIds.includes(defaultId) && vid === variantIds[0]);
  for (const { id: vid, ...v } of variants) {
    const row = { ...v, stock: v.stock ?? 0, is_default: isDefault(vid) };
    const { error: e } = vid.startsWith("new-")
      ? await sb.from("product_variants").insert({ ...row, product_id: id, sku: newSku(saved.slug) })
      : await sb.from("product_variants").update(row).eq("id", vid).eq("product_id", id);
    if (e) return { ok: false, message: `Lỗi lưu quy cách "${v.label}": ${e.message}` };
  }

  await refreshStore(); // trang bán hàng cập nhật ngay
  // thêm/xoá quy cách: tải lại trang sửa để các dòng mới có mã thật
  if (removedIds.length || variantIds.some((v) => v.startsWith("new-"))) refresh();
  return { ok: true, message: "Đã lưu. Trang bán hàng đã cập nhật." };
}

/** SKU duy nhất cho quy cách mới: KHO-BO-SOI-4F2A */
function newSku(slug: string) {
  return `${slug.toUpperCase().slice(0, 40)}-${crypto.randomUUID().slice(0, 4).toUpperCase()}`;
}

const newProductSchema = z.object({
  name: z.string().trim().min(2, "Tên sản phẩm quá ngắn").max(120),
  label: z.string().trim().min(1, "Thiếu quy cách, ví dụ Hũ 200g").max(60),
  price: z.preprocess((v) => Number(String(v).replace(/[.,\s]/g, "")), z.number().int().min(1000, "Giá bán không hợp lệ")),
});

/**
 * Tạo sản phẩm mới (đang ẩn) với một quy cách, rồi mở trang sửa để điền mô tả, ảnh, hiệu ứng.
 * Ẩn sẵn để khách không thấy sản phẩm chưa hoàn chỉnh — bật "Hiện trên web" khi đã xong.
 */
export async function createProduct(_prev: FormState, formData: FormData): Promise<FormState> {
  const { sb } = await requireAdmin();
  const parsed = newProductSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { name, label, price } = parsed.data;

  const base = slugify(name) || "san-pham";
  const { data: taken } = await sb.from("products").select("slug").like("slug", `${base}%`);
  const used = new Set((taken ?? []).map((r) => r.slug as string));
  let slug = base;
  for (let n = 2; used.has(slug); n++) slug = `${base}-${n}`;

  const { data: last } = await sb.from("products").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const { data: product, error } = await sb
    .from("products")
    .insert({ slug, name, is_published: false, sort_order: (last?.[0]?.sort_order ?? 0) + 1 })
    .select("id")
    .single();
  if (error) return { ok: false, message: `Lỗi tạo sản phẩm: ${error.message}` };

  const { error: e } = await sb
    .from("product_variants")
    .insert({ product_id: product.id, sku: newSku(slug), label, price, stock: 0, is_default: true });
  if (e) {
    await sb.from("products").delete().eq("id", product.id);
    return { ok: false, message: `Lỗi tạo quy cách: ${e.message}` };
  }
  redirect(`/admin/san-pham/${slug}?moi=1`);
}

/** Xoá hẳn sản phẩm (kèm quy cách, ảnh trong DB). Đơn cũ vẫn giữ tên + giá đã lưu. */
export async function deleteProduct(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await sb.from("products").delete().eq("id", id);
  if (error) {
    throw new Error(
      error.code === "23503"
        ? "Sản phẩm đã có đơn hàng nên chưa xoá được. Hãy chạy file supabase/products-admin.sql trong Supabase, hoặc chỉ ẩn sản phẩm."
        : error.message,
    );
  }
  await refreshStore();
  redirect("/admin/san-pham");
}

export async function togglePublished(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const next = formData.get("next") === "true";
  const { error } = await sb.from("products").update({ is_published: next }).eq("id", id);
  if (error) throw new Error(error.message);
  await refreshStore();
}

/* ===== Đánh giá ===== */
export async function setReviewApproved(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const approved = formData.get("approved") === "true";
  const { error } = await sb.from("reviews").update({ is_approved: approved }).eq("id", id);
  if (error) throw new Error(error.message);
  await refreshStore(); // đánh giá hiển thị trên trang sản phẩm
}

export async function deleteReview(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await sb.from("reviews").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await refreshStore();
}

/* ===== Ảnh sản phẩm ===== */
const BUCKET = "product-images";
const publicPrefix = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${BUCKET}/`;
/** Chỉ chấp nhận ảnh nằm trong kho của mình */
const imageUrl = z.string().refine((u) => u.startsWith(publicPrefix), "Ảnh không nằm trong kho ảnh sản phẩm");
const pathOf = (url: string | null | undefined) => (url?.startsWith(publicPrefix) ? url.slice(publicPrefix.length) : null);

type Sb = Awaited<ReturnType<typeof requireAdmin>>["sb"];
async function removeFile(sb: Sb, url: string | null | undefined) {
  const path = pathOf(url);
  if (path) await sb.storage.from(BUCKET).remove([path]);
}

export async function setPackshot(productId: string, url: string | null) {
  const { sb } = await requireAdmin();
  z.uuid().parse(productId);
  if (url !== null) imageUrl.parse(url);
  const { data: old } = await sb.from("products").select("packshot_url").eq("id", productId).single();
  const { error } = await sb.from("products").update({ packshot_url: url }).eq("id", productId);
  if (error) throw new Error(error.message);
  if (old?.packshot_url && old.packshot_url !== url) await removeFile(sb, old.packshot_url);
  await refreshStore();
}

/** Gọi một lần sau khi tải xong cả lô ảnh (ảnh được ghi thẳng từ trình duyệt, RLS chỉ cho admin). */
export async function refreshProductPages() {
  await requireAdmin();
  await refreshStore();
}

export async function addProductImage(productId: string, url: string, alt: string) {
  const { sb } = await requireAdmin();
  z.uuid().parse(productId);
  imageUrl.parse(url);
  const { data: last } = await sb
    .from("product_images")
    .select("sort_order")
    .eq("product_id", productId)
    .order("sort_order", { ascending: false })
    .limit(1)
    .maybeSingle();
  const { data, error } = await sb
    .from("product_images")
    .insert({ product_id: productId, url, alt: alt.trim().slice(0, 200) || "Ảnh sản phẩm", sort_order: (last?.sort_order ?? -1) + 1 })
    .select("id, url, alt, sort_order")
    .single();
  if (error) {
    await removeFile(sb, url);
    throw new Error(error.message);
  }
  await refreshStore();
  return data as { id: string; url: string; alt: string; sort_order: number };
}

export async function updateImageAlt(id: string, alt: string) {
  const { sb } = await requireAdmin();
  z.uuid().parse(id);
  const clean = z.string().trim().min(3, "Mô tả ảnh quá ngắn").max(200).parse(alt);
  const { error } = await sb.from("product_images").update({ alt: clean }).eq("id", id);
  if (error) throw new Error(error.message);
  await refreshStore();
}

export async function deleteProductImage(id: string) {
  const { sb } = await requireAdmin();
  z.uuid().parse(id);
  const { data } = await sb.from("product_images").delete().eq("id", id).select("url").maybeSingle();
  await removeFile(sb, data?.url);
  await refreshStore();
}

export async function reorderProductImages(productId: string, ids: string[]) {
  const { sb } = await requireAdmin();
  z.uuid().parse(productId);
  z.array(z.uuid()).max(50).parse(ids);
  const results = await Promise.all(
    ids.map((id, i) => sb.from("product_images").update({ sort_order: i }).eq("id", id).eq("product_id", productId)),
  );
  const failed = results.find((r) => r.error);
  if (failed?.error) throw new Error(failed.error.message);
  await refreshStore();
}

/* ===== Mẫu hiệu ứng banner ===== */
type ActionResult = { ok: boolean; message: string; id?: string };

export async function saveTemplate(id: string | null, name: string, config: StageConfig): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const n = name.trim().slice(0, 60);
  if (!n) return { ok: false, message: "Mẫu cần có tên." };
  const row = { name: n, config: normalizeConfig(config), updated_at: new Date().toISOString() };
  if (id) {
    const { error } = await sb.from("stage_templates").update(row).eq("id", z.uuid().parse(id));
    if (error) return { ok: false, message: `Lỗi lưu mẫu: ${error.message}` };
    await refreshStore();
    return { ok: true, message: "Đã lưu mẫu. Trang chủ đã cập nhật.", id };
  }
  const { data, error } = await sb.from("stage_templates").insert(row).select("id").single();
  if (error) return { ok: false, message: `Lỗi tạo mẫu: ${error.message}` };
  await refreshStore();
  return { ok: true, message: "Đã tạo mẫu.", id: data.id };
}

export async function createTemplate(formData: FormData) {
  const { sb } = await requireAdmin();
  const from = formData.get("from");
  let name = "Mẫu mới";
  let config: StageConfig = DEFAULT_CONFIG;
  if (from) {
    const { data } = await sb.from("stage_templates").select("name, config").eq("id", z.uuid().parse(from)).maybeSingle();
    if (data) {
      name = `${data.name} (bản sao)`;
      config = normalizeConfig(data.config);
    }
  }
  const { data: max } = await sb.from("stage_templates").select("sort_order").order("sort_order", { ascending: false }).limit(1);
  const { data, error } = await sb
    .from("stage_templates")
    .insert({ name, config, sort_order: (max?.[0]?.sort_order ?? 0) + 1 })
    .select("id")
    .single();
  if (error) throw new Error(error.message);
  redirect(`/admin/hieu-ung/${data.id}`);
}

export async function deleteTemplate(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { data: s } = await sb.from("stage_settings").select("default_template_id").eq("id", 1).maybeSingle();
  if (s?.default_template_id === id) throw new Error("Không xoá được mẫu mặc định. Hãy chọn mẫu mặc định khác trước.");
  // Sản phẩm đang dùng mẫu này tự quay về mẫu mặc định (khoá ngoại on delete set null)
  const { error } = await sb.from("stage_templates").delete().eq("id", id);
  if (error) throw new Error(error.message);
  await refreshStore();
  redirect("/admin/hieu-ung");
}

export async function saveStageSettings(settings: StageSettings): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const s = settings;
  const row = {
    id: 1,
    layout: s.layout in LAYOUTS ? s.layout : "split",
    default_template_id: s.defaultTemplateId ? z.uuid().parse(s.defaultTemplateId) : null,
    mode: s.mode === "all" ? "all" : "per_product",
    source: s.source === "featured" ? "featured" : "all",
    autoplay: Boolean(s.autoplay),
    pause_on_hover: Boolean(s.pauseOnHover),
    show_thumbs: Boolean(s.showThumbs),
    show_counter: Boolean(s.showCounter),
    show_arrows: Boolean(s.showArrows),
    eyebrow: String(s.eyebrow ?? "").trim().slice(0, 120) || null,
    updated_at: new Date().toISOString(),
  };
  const { error } = await sb.from("stage_settings").upsert(row);
  if (error) return { ok: false, message: `Lỗi lưu cài đặt: ${error.message}` };
  await refreshStore();
  return { ok: true, message: "Đã lưu. Trang chủ đã cập nhật." };
}

/** Dải chữ chạy dưới banner: lưu riêng một cột, không đụng các cài đặt banner khác. */
export async function saveMarquee(input: MarqueeSettings): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const marquee = normalizeMarquee(input);
  if (marquee.show && marquee.items.length === 0) {
    return { ok: false, message: "Cần ít nhất một dòng chữ, hoặc tắt hẳn dải chữ." };
  }
  const { error } = await sb.from("stage_settings").upsert({ id: 1, marquee, updated_at: new Date().toISOString() });
  if (error) {
    const missing = /marquee/i.test(error.message) && /column|schema cache/i.test(error.message);
    return {
      ok: false,
      message: missing
        ? "Supabase chưa có chỗ lưu dải chữ. Chạy file supabase/marquee.sql trong Supabase → SQL Editor rồi lưu lại."
        : `Lỗi lưu dải chữ: ${error.message}`,
    };
  }
  await refreshStore();
  return { ok: true, message: "Đã lưu. Trang chủ đã cập nhật." };
}

/** Kệ trưng bày trang chủ: lưu riêng cột shelf. */
export async function saveShelf(input: ShelfSettings): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const shelf = normalizeShelf(input);
  const { error } = await sb.from("stage_settings").upsert({ id: 1, shelf, updated_at: new Date().toISOString() });
  if (error) {
    const missing = /shelf/i.test(error.message) && /column|schema cache/i.test(error.message);
    return {
      ok: false,
      message: missing
        ? "Supabase chưa có chỗ lưu kệ. Chạy file supabase/shelf.sql trong Supabase → SQL Editor rồi lưu lại."
        : `Lỗi lưu kệ: ${error.message}`,
    };
  }
  await refreshStore();
  return { ok: true, message: "Đã lưu. Trang chủ đã cập nhật." };
}

/** Nội dung, thứ tự, ẩn/hiện các phần trang chủ: lưu riêng cột home. */
export async function saveHome(input: HomeSettings): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const home = normalizeHome(input);
  const { error } = await sb.from("stage_settings").upsert({ id: 1, home, updated_at: new Date().toISOString() });
  if (error) {
    const missing = /home/i.test(error.message) && /column|schema cache/i.test(error.message);
    return {
      ok: false,
      message: missing
        ? "Supabase chưa có chỗ lưu trang chủ. Chạy file supabase/home.sql trong Supabase → SQL Editor rồi lưu lại."
        : `Lỗi lưu trang chủ: ${error.message}`,
    };
  }
  await refreshStore();
  return { ok: true, message: "Đã lưu. Trang chủ đã cập nhật." };
}

/** Thông tin liên hệ + nội dung trang Liên hệ: lưu riêng cột contact. */
export async function saveContact(input: ContactSettings): Promise<ActionResult> {
  const { sb } = await requireAdmin();
  const contact = normalizeContact(input);
  const { error } = await sb.from("stage_settings").upsert({ id: 1, contact, updated_at: new Date().toISOString() });
  if (error) {
    const missing = /contact/i.test(error.message) && /column|schema cache/i.test(error.message);
    return {
      ok: false,
      message: missing
        ? "Supabase chưa có chỗ lưu liên hệ. Chạy file supabase/contact.sql trong Supabase → SQL Editor rồi lưu lại."
        : `Lỗi lưu liên hệ: ${error.message}`,
    };
  }
  await refreshStore();
  return { ok: true, message: "Đã lưu. Web đã cập nhật." };
}

/** Lời nhắn khách gửi từ trang Liên hệ: đánh dấu đã xử lý / chưa. */
export async function setMessageHandled(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const handled = formData.get("handled") === "true";
  const { error } = await sb.from("contact_messages").update({ handled }).eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

export async function deleteMessage(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await sb.from("contact_messages").delete().eq("id", id);
  if (error) throw new Error(error.message);
  refresh();
}

/* ===== Video giới thiệu (GitHub Actions xuất, lưu trên Supabase) ===== */
export type VideoStatus = {
  ready: boolean;
  runs: import("@/lib/github").VideoRun[];
  current: { mp4: string; poster: string; renderedAt: string | null; products: string[] } | null;
  error?: string;
};

async function latestVideoFile() {
  const url = videoLatestUrl();
  if (!url) return null;
  const res = await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" });
  return res.ok ? ((await res.json()) as VideoStatus["current"]) : null;
}

export async function getVideoStatus(): Promise<VideoStatus> {
  await requireAdmin();
  const current = await latestVideoFile().catch(() => null);
  if (!githubReady()) return { ready: false, runs: [], current };
  try {
    return { ready: true, runs: await recentVideoRuns(), current };
  } catch (e) {
    return { ready: true, runs: [], current, error: e instanceof Error ? e.message : String(e) };
  }
}

export async function startVideoRender(): Promise<ActionResult> {
  await requireAdmin();
  try {
    await dispatchVideoRender();
    return { ok: true, message: "Đã gửi yêu cầu. Video mới sẽ xong sau khoảng 3–5 phút." };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}
