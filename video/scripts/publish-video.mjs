/**
 * Đưa video vừa xuất lên Supabase Storage (bucket "site-media") rồi báo web làm mới.
 * Chạy trong GitHub Actions sau `remotion render`. Cần biến môi trường:
 *   SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SITE_URL (vd https://kho-o-kho.vercel.app), REVALIDATE_SECRET
 * Kết quả: hero/hero-<thời điểm>.mp4 + .jpg và hero/latest.json trỏ tới bản mới nhất.
 */
import { readFileSync } from "node:fs";

const need = (k) => {
  const v = process.env[k];
  if (!v) throw new Error(`Thiếu biến môi trường ${k}`);
  return v.replace(/\/$/, "");
};
const base = need("SUPABASE_URL");
const key = need("SUPABASE_SERVICE_ROLE_KEY");
const BUCKET = "site-media";
const auth = { apikey: key, Authorization: `Bearer ${key}` };

async function api(path, init = {}) {
  const res = await fetch(`${base}/storage/v1/${path}`, { ...init, headers: { ...auth, ...init.headers } });
  const text = await res.text();
  return { ok: res.ok, status: res.status, body: text };
}

// 1. Tạo bucket công khai nếu chưa có
const bucket = { id: BUCKET, name: BUCKET, public: true, file_size_limit: 50 * 1024 * 1024, allowed_mime_types: ["video/mp4", "image/jpeg", "application/json"] };
const got = await api(`bucket/${BUCKET}`);
if (!got.ok) {
  const made = await api("bucket", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(bucket) });
  if (!made.ok) throw new Error(`Không tạo được bucket ${BUCKET}: ${made.status} ${made.body}`);
  console.log(`[publish] Đã tạo bucket ${BUCKET}`);
}

// 2. Tải video + ảnh bìa với tên mới (tránh CDN/trình duyệt giữ bản cũ)
const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\..+/, "");
async function put(path, file, type, cache) {
  const r = await api(`object/${BUCKET}/${path}`, {
    method: "POST",
    headers: { "Content-Type": type, "Cache-Control": cache, "x-upsert": "true" },
    body: readFileSync(file),
  });
  if (!r.ok) throw new Error(`Tải ${path} lỗi: ${r.status} ${r.body}`);
  return `${base}/storage/v1/object/public/${BUCKET}/${path}`;
}
const mp4 = await put(`hero/hero-${stamp}.mp4`, "out/hero.mp4", "video/mp4", "max-age=31536000");
const poster = await put(`hero/hero-${stamp}.jpg`, "out/hero-poster.jpg", "image/jpeg", "max-age=31536000");

// 3. latest.json trỏ tới bản mới (không cache lâu)
const latest = { mp4, poster, renderedAt: new Date().toISOString(), products: JSON.parse(readFileSync("src/products.json", "utf8")).map((p) => p.name) };
const tmp = "out/latest.json";
(await import("node:fs")).writeFileSync(tmp, JSON.stringify(latest, null, 2));
await put("hero/latest.json", tmp, "application/json", "no-cache");
console.log(`[publish] Video mới: ${mp4}`);

// 4. Xoá các bản cũ (giữ bản vừa tải)
const list = await api(`object/list/${BUCKET}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefix: "hero/", limit: 100 }) });
if (list.ok) {
  const old = JSON.parse(list.body)
    .map((o) => `hero/${o.name}`)
    .filter((p) => /hero-\d+T\d+\.(mp4|jpg)$/.test(p) && !p.includes(stamp));
  if (old.length) {
    await api(`object/${BUCKET}`, { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ prefixes: old }) });
    console.log(`[publish] Đã xoá ${old.length} file cũ`);
  }
}

// 5. Báo web làm mới video
const site = process.env.SITE_URL?.replace(/\/$/, "");
const secret = process.env.REVALIDATE_SECRET;
if (site && secret) {
  const r = await fetch(`${site}/api/revalidate?tag=video`, { method: "POST", headers: { "x-revalidate-secret": secret } });
  console.log(`[publish] Làm mới web: ${r.status}`);
  if (!r.ok) process.exitCode = 1;
} else {
  console.warn("[publish] Thiếu SITE_URL / REVALIDATE_SECRET — web sẽ thấy video mới sau tối đa 1 giờ.");
}
