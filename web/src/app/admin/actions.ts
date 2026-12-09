"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { ORDER_STATUSES } from "@/lib/admin";
import { DEFAULT_CONFIG, INGREDIENTS, LAYOUTS, normalizeConfig, type StageConfig, type StageSettings } from "@/lib/stage";
import { requireAdmin, supabaseServer } from "@/lib/supabase/auth";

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
  id: z.uuid(),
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
  const defaultId = String(formData.get("default_variant") ?? "");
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
  const { error } = await sb.from("products").update(fields).eq("id", id);
  if (error) return { ok: false, message: `Lỗi lưu sản phẩm: ${error.message}` };

  for (const { id: vid, ...v } of variants) {
    const { error: e } = await sb
      .from("product_variants")
      .update({ ...v, stock: v.stock ?? 0, is_default: vid === defaultId })
      .eq("id", vid)
      .eq("product_id", id);
    if (e) return { ok: false, message: `Lỗi lưu quy cách: ${e.message}` };
  }

  updateTag("products"); // trang bán hàng cập nhật ngay
  return { ok: true, message: "Đã lưu. Trang bán hàng đã cập nhật." };
}

export async function togglePublished(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const next = formData.get("next") === "true";
  const { error } = await sb.from("products").update({ is_published: next }).eq("id", id);
  if (error) throw new Error(error.message);
  updateTag("products");
}

/* ===== Đánh giá ===== */
export async function setReviewApproved(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const approved = formData.get("approved") === "true";
  const { error } = await sb.from("reviews").update({ is_approved: approved }).eq("id", id);
  if (error) throw new Error(error.message);
  updateTag("products"); // đánh giá hiển thị trên trang sản phẩm
}

export async function deleteReview(formData: FormData) {
  const { sb } = await requireAdmin();
  const id = z.uuid().parse(formData.get("id"));
  const { error } = await sb.from("reviews").delete().eq("id", id);
  if (error) throw new Error(error.message);
  updateTag("products");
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
  updateTag("products");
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
  updateTag("products");
  return data as { id: string; url: string; alt: string; sort_order: number };
}

export async function updateImageAlt(id: string, alt: string) {
  const { sb } = await requireAdmin();
  z.uuid().parse(id);
  const clean = z.string().trim().min(3, "Mô tả ảnh quá ngắn").max(200).parse(alt);
  const { error } = await sb.from("product_images").update({ alt: clean }).eq("id", id);
  if (error) throw new Error(error.message);
  updateTag("products");
}

export async function deleteProductImage(id: string) {
  const { sb } = await requireAdmin();
  z.uuid().parse(id);
  const { data } = await sb.from("product_images").delete().eq("id", id).select("url").maybeSingle();
  await removeFile(sb, data?.url);
  updateTag("products");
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
  updateTag("products");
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
    updateTag("products");
    return { ok: true, message: "Đã lưu mẫu. Trang chủ đã cập nhật.", id };
  }
  const { data, error } = await sb.from("stage_templates").insert(row).select("id").single();
  if (error) return { ok: false, message: `Lỗi tạo mẫu: ${error.message}` };
  updateTag("products");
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
  updateTag("products");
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
  updateTag("products");
  return { ok: true, message: "Đã lưu. Trang chủ đã cập nhật." };
}
