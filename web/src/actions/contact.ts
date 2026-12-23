"use server";

import { z } from "zod";
import { notifyTelegram } from "@/lib/notify";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2, "Vui lòng nhập tên").max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(0|\+84)(3|5|7|8|9)\d{8}$/, "Số điện thoại chưa đúng"),
  message: z.string().trim().min(3, "Bạn muốn nhắn gì?").max(1000),
  website: z.string().max(0).optional(), // honeypot chống bot
  t: z.coerce.number().optional(), // thời điểm mở form
});

export type ContactState =
  | { ok: true }
  | { ok: false; error: string; fieldErrors?: Record<string, string[] | undefined> }
  | null;

/** Khách để lại lời nhắn ở trang Liên hệ: lưu vào Supabase (xem ở Admin → Liên hệ) và báo Telegram. */
export async function sendContactMessage(_prev: ContactState, formData: FormData): Promise<ContactState> {
  const parsed = schema.safeParse({
    name: formData.get("name"),
    phone: String(formData.get("phone") ?? "").replace(/[\s.()-]/g, ""),
    message: formData.get("message"),
    website: formData.get("website") || undefined,
    t: formData.get("t") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: "Vui lòng kiểm tra lại thông tin.", fieldErrors: parsed.error.flatten().fieldErrors };
  }
  const { name, phone, message, t } = parsed.data;
  // bot điền form ngay khi mở trang → giả như đã nhận, không lưu
  if (t && Date.now() - t < 2500) return { ok: true };

  const sb = supabaseAdmin();
  let saved = false;
  if (sb) {
    const { error } = await sb.from("contact_messages").insert({ name, phone, message });
    if (error) console.error("[contact] lưu lời nhắn lỗi:", error.message);
    else saved = true;
  }

  await notifyTelegram(`💬 Lời nhắn mới từ trang Liên hệ\n${name} — ${phone}\n\n${message}`, "contact");
  if (!saved && !process.env.TELEGRAM_BOT_TOKEN) {
    return { ok: false, error: "Chưa gửi được, bạn nhắn Zalo hoặc gọi hotline giúp nhé." };
  }
  return { ok: true };
}
