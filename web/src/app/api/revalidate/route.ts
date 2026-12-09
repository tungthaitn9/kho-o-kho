import { revalidateTag } from "next/cache";

/**
 * Supabase Database Webhook gọi vào đây khi bảng products/product_variants thay đổi.
 * URL: https://<domain>/api/revalidate  — header: x-revalidate-secret: <REVALIDATE_SECRET>
 */
export async function POST(req: Request) {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || req.headers.get("x-revalidate-secret") !== secret) {
    return Response.json({ ok: false }, { status: 401 });
  }
  revalidateTag("products", "max");
  return Response.json({ ok: true, revalidated: "products" });
}
