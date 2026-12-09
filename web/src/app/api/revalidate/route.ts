import { revalidateTag } from "next/cache";

/** Nhãn cache được phép làm mới từ bên ngoài */
const TAGS = ["products", "video"] as const;

/**
 * Làm mới cache trang bán hàng. Header: x-revalidate-secret: <REVALIDATE_SECRET>
 * - Supabase Database Webhook (bảng products thay đổi): POST /api/revalidate
 * - GitHub Actions xuất video xong: POST /api/revalidate?tag=video
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false }, { status: 401 });
  }
  const asked = new URL(req.url).searchParams.get("tag") ?? "products";
  const tag = TAGS.find((t) => t === asked);
  if (!tag) return Response.json({ ok: false, error: "tag không hợp lệ" }, { status: 400 });
  revalidateTag(tag, "max");
  return Response.json({ ok: true, revalidated: tag });
}
