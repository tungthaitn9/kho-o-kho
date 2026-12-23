"use server";

import { z } from "zod";
import { notifyNewOrder } from "@/lib/notify";
import { getProducts } from "@/lib/queries";
import { formatVnd, site } from "@/lib/site";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập họ tên").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(0|\+84)(3|5|7|8|9)\d{8}$/, "Số điện thoại chưa đúng"),
  address: z.string().trim().min(8, "Vui lòng nhập địa chỉ đầy đủ").max(250),
  note: z.string().trim().max(500).optional(),
  website: z.string().max(0).optional(), // honeypot chống bot
  items: z
    .array(z.object({ sku: z.string(), qty: z.number().int().min(1).max(99) }))
    .min(1, "Giỏ hàng đang trống"),
});

export type OrderState =
  | { ok: true; code: string; total: number }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> }
  | null;

export async function createOrder(_prev: OrderState, formData: FormData): Promise<OrderState> {
  let items: unknown = [];
  try {
    items = JSON.parse(String(formData.get("items") ?? "[]"));
  } catch {}

  const parsed = schema.safeParse({
    name: formData.get("name"),
    phone: String(formData.get("phone") ?? "").replace(/[\s.()-]/g, ""),
    address: formData.get("address"),
    note: formData.get("note") || undefined,
    website: formData.get("website") || undefined,
    items,
  });
  if (!parsed.success) {
    return { ok: false, error: "Vui lòng kiểm tra lại thông tin.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const data = parsed.data;

  // Tính giá ở server — không tin giá gửi lên từ trình duyệt
  const products = await getProducts();
  const lines = data.items.flatMap((it) => {
    for (const p of products) {
      const v = p.variants.find((x) => x.sku === it.sku);
      if (v) return [{ sku: v.sku, name: `${p.name} (${v.label})`, price: v.price, qty: it.qty }];
    }
    return [];
  });
  // thiếu món nào thì báo khách, không âm thầm bỏ khỏi đơn
  if (lines.length < data.items.length) {
    return { ok: false, error: "Có món trong giỏ vừa ngừng bán. Bạn tải lại trang để xem giỏ mới nhất rồi đặt lại nhé." };
  }

  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = subtotal >= site.freeShipFrom ? 0 : site.shippingFee;
  const total = subtotal + shipping;
  const now = new Date();
  const code = `KLT-${now.toISOString().slice(2, 10).replace(/-/g, "")}-${Math.floor(1000 + Math.random() * 9000)}`;

  const sb = supabaseAdmin();
  if (!sb && process.env.NEXT_PUBLIC_SUPABASE_URL) {
    console.error("[order] Thiếu SUPABASE_SERVICE_ROLE_KEY: đơn KHÔNG được lưu vào database.");
  }
  if (sb) {
    const { data: order, error } = await sb
      .from("orders")
      .insert({
        code,
        customer_name: data.name,
        phone: data.phone,
        address: data.address,
        note: data.note,
        subtotal,
        shipping_fee: shipping,
        total,
      })
      .select("id")
      .single();
    if (error) {
      console.error("[order] insert lỗi:", error.message);
      return { ok: false, error: "Không lưu được đơn, vui lòng thử lại hoặc đặt qua Zalo." };
    }
    // order_items.variant_id tham chiếu bảng product_variants — tra theo SKU
    const { data: variants } = await sb.from("product_variants").select("id, sku").in("sku", lines.map((l) => l.sku));
    const idBySku = new Map((variants ?? []).map((v) => [v.sku, v.id]));
    const { error: itemsError } = await sb.from("order_items").insert(
      lines.map((l) => ({ order_id: order.id, variant_id: idBySku.get(l.sku) ?? null, name: l.name, price: l.price, quantity: l.qty })),
    );
    // đơn đã lưu: vẫn báo thành công (tin Telegram bên dưới có đủ món), chỉ ghi lại lỗi
    if (itemsError) console.error(`[order] ${code} lưu món lỗi:`, itemsError.message);
  }

  await notifyNewOrder(
    [
      `🛒 ĐƠN MỚI ${code}`,
      `${data.name} — ${data.phone}`,
      data.address,
      ...lines.map((l) => `• ${l.qty} x ${l.name} = ${formatVnd(l.price * l.qty)}`),
      `Ship: ${formatVnd(shipping)} | Tổng: ${formatVnd(total)}`,
      data.note ? `Ghi chú: ${data.note}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
  );

  return { ok: true, code, total };
}
