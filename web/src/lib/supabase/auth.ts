import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { cache } from "react";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Client theo phiên đăng nhập (cookie). Chịu RLS: admin được toàn quyền qua is_admin(). */
export async function supabaseServer() {
  if (!url || !anonKey) return null;
  const store = await cookies();
  return createServerClient(url, anonKey, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          list.forEach(({ name, value, options }) => store.set(name, value, options));
        } catch {
          // Gọi từ Server Component: không ghi được cookie, proxy.ts đã làm mới phiên.
        }
      },
    },
  });
}

/** Bắt buộc là admin, không thì chuyển về trang đăng nhập. Gọi ở MỌI trang và action admin. */
export const requireAdmin = cache(async () => {
  // Trang admin luôn dựng theo từng lần xem: Supabase đọc giờ hiện tại (Date.now) để kiểm tra phiên,
  // Next không cho đọc giờ khi dựng sẵn/tải trước trang.
  await connection();
  const sb = await supabaseServer();
  if (!sb) redirect("/admin/login?e=config");
  const { data } = await sb.auth.getClaims();
  if (!data?.claims) redirect("/admin/login");
  const { data: isAdmin } = await sb.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?e=forbidden");
  return { sb, email: String(data.claims.email ?? "") };
});
