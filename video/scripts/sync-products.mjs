/**
 * Lấy sản phẩm đã xuất bản từ Supabase → src/products.json (video đọc file này).
 * Dùng khoá công khai (anon, chỉ đọc) trong ../web/.env.local. Lỗi mạng/thiếu khoá → giữ file cũ.
 * Chạy: npm run sync   (render:hero tự chạy trước khi xuất)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const env = {};
try {
  for (const line of readFileSync(here("../../web/.env.local"), "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
} catch {}
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const out = here("../src/products.json");
// STRICT=1 (GitHub Actions): lỗi thì dừng hẳn, không xuất video bằng dữ liệu cũ
const fail = (msg) => {
  console.warn(msg);
  if (process.env.STRICT === "1") process.exit(1);
};

if (!url || !key) {
  fail("[sync] Thiếu NEXT_PUBLIC_SUPABASE_URL / ANON_KEY — giữ dữ liệu cũ.");
  process.exit(0);
}

const q = "select=slug,name,flavor,accent_color,accent_deep,sort_order,product_variants(price,is_default)&is_published=eq.true&order=sort_order";
try {
  const res = await fetch(`${url}/rest/v1/products?${q}`, { headers: { apikey: key, Authorization: `Bearer ${key}` } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const rows = await res.json();
  const fmt = new Intl.NumberFormat("vi-VN");
  const products = rows
    .map((r) => {
      const vs = [...(r.product_variants ?? [])].sort((a, b) => Number(b.is_default) - Number(a.is_default) || a.price - b.price);
      if (!vs.length) return null;
      return {
        slug: r.slug,
        name: r.name,
        flavor: r.flavor ?? "",
        price: `${fmt.format(vs[0].price)}₫`,
        accent: r.accent_color ?? "#E0452B",
        accentDeep: r.accent_deep ?? "#1a0f0a",
      };
    })
    .filter(Boolean);
  if (!products.length) throw new Error("không có sản phẩm nào đã xuất bản");
  writeFileSync(out, JSON.stringify(products, null, 2) + "\n");
  console.log(`[sync] ${products.length} sản phẩm: ${products.map((p) => p.name).join(", ")}`);
} catch (e) {
  fail(`[sync] Không lấy được sản phẩm (${e.message}) — giữ dữ liệu cũ.`);
}
