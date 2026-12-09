"use client";

import { IMAGE_BUCKET, supabaseBrowser } from "@/lib/supabase/browser";

export const IMAGE_TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];
export const MAX_MB = 5;
/** Ảnh lớn hơn thế này (cạnh dài, px) được thu nhỏ trước khi tải. Web hiển thị tối đa ~1600px. */
const MAX_SIDE = 2400;
/** Ảnh nhẹ hơn mức này và không quá to thì giữ nguyên, khỏi tốn công nén. */
const KEEP_BELOW = 1.2 * 1024 * 1024;

export function checkType(f: File) {
  return IMAGE_TYPES.includes(f.type) ? null : "Chỉ nhận ảnh PNG, JPG, WebP hoặc AVIF.";
}

/**
 * Thu nhỏ ảnh chụp lớn ngay trên trình duyệt (WebP, giữ nền trong suốt) để tải nhanh hơn nhiều lần.
 * Ảnh nhỏ, AVIF hoặc khi trình duyệt không nén được → giữ nguyên file gốc.
 */
export async function prepareImage(file: File): Promise<File> {
  if (file.type === "image/avif" || typeof createImageBitmap === "undefined") return file;
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    return file;
  }
  const long = Math.max(bmp.width, bmp.height);
  if (file.size <= KEEP_BELOW && long <= MAX_SIDE) {
    bmp.close();
    return file;
  }
  const k = Math.min(1, MAX_SIDE / long);
  const w = Math.round(bmp.width * k);
  const h = Math.round(bmp.height * k);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    bmp.close();
    return file;
  }
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(bmp, 0, 0, w, h);
  bmp.close();
  const blob = await new Promise<Blob | null>((r) => canvas.toBlob(r, "image/webp", 0.86));
  // trình duyệt không hỗ trợ WebP sẽ trả PNG → không dùng; nén xong mà nặng hơn → giữ gốc
  if (!blob || blob.type !== "image/webp" || blob.size >= file.size) return file;
  return new File([blob], file.name.replace(/\.[^.]+$/, "") + ".webp", { type: "image/webp" });
}

/** Lỗi tải ảnh → câu tiếng Việt dễ hiểu */
function uploadError(status: number, body: string) {
  if (status === 0) return "Mất kết nối mạng.";
  if (status === 401 || status === 403) return "Phiên đăng nhập hết hạn hoặc không có quyền. Tải lại trang rồi thử lại.";
  if (status === 413 || /size|large/i.test(body)) return `Ảnh vẫn quá nặng sau khi nén (tối đa ${MAX_MB} MB).`;
  if (/mime|type/i.test(body)) return "Định dạng ảnh không được chấp nhận.";
  try {
    const m = JSON.parse(body).message;
    if (m) return `Lỗi kho ảnh: ${m}`;
  } catch {}
  return `Lỗi kho ảnh (mã ${status}).`;
}

let tokenCache: { token: string; until: number } | null = null;
async function accessToken() {
  if (tokenCache && tokenCache.until > Date.now()) return tokenCache.token;
  const { data } = await supabaseBrowser().auth.getSession();
  const token = data.session?.access_token;
  if (!token) throw new Error("Phiên đăng nhập hết hạn. Tải lại trang rồi thử lại.");
  tokenCache = { token, until: Date.now() + 30_000 };
  return token;
}

/**
 * Tải thẳng lên Supabase Storage bằng XHR để có % tiến trình (supabase-js không báo tiến trình).
 * Trả về đường dẫn trong kho + URL công khai.
 */
export async function uploadImage(
  file: File,
  folder: string,
  onProgress: (ratio: number) => void,
  signal?: AbortSignal,
): Promise<{ path: string; url: string }> {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const ext = file.name.split(".").pop()?.toLowerCase().replace(/[^a-z0-9]/g, "") || "jpg";
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  const token = await accessToken();

  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${base}/storage/v1/object/${IMAGE_BUCKET}/${path}`);
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("apikey", process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.setRequestHeader("Cache-Control", "max-age=31536000");
    xhr.setRequestHeader("x-upsert", "false");
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress(e.loaded / e.total);
    xhr.onload = () => (xhr.status < 300 ? resolve() : reject(new Error(uploadError(xhr.status, xhr.responseText))));
    xhr.onerror = () => reject(new Error(uploadError(0, "")));
    xhr.onabort = () => reject(new DOMException("Đã huỷ", "AbortError"));
    signal?.addEventListener("abort", () => xhr.abort(), { once: true });
    xhr.send(file);
  });

  const url = supabaseBrowser().storage.from(IMAGE_BUCKET).getPublicUrl(path).data.publicUrl;
  return { path, url };
}

/** Xoá file vừa tải khi lưu vào database thất bại (không để rác trong kho). */
export async function removeUploaded(path: string) {
  await supabaseBrowser().storage.from(IMAGE_BUCKET).remove([path]);
}

/** Chạy tối đa `limit` việc cùng lúc. */
export async function runPool<T>(items: T[], limit: number, fn: (item: T) => Promise<void>) {
  const queue = [...items];
  await Promise.all(
    Array.from({ length: Math.min(limit, queue.length) }, async () => {
      for (let it = queue.shift(); it !== undefined; it = queue.shift()) await fn(it);
    }),
  );
}
