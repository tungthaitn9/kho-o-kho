import { cacheLife, cacheTag } from "next/cache";

export type HeroVideo = { mp4: string; poster: string; renderedAt: string | null; products: string[] };

/** File đi kèm code — dùng khi chưa có video nào được xuất lên Supabase. */
const BUNDLED: HeroVideo = { mp4: "/videos/hero.mp4", poster: "/videos/hero-poster.jpg", renderedAt: null, products: [] };

export const videoLatestUrl = () =>
  process.env.NEXT_PUBLIC_SUPABASE_URL
    ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/site-media/hero/latest.json`
    : null;

/**
 * Video giới thiệu mới nhất (GitHub Actions xuất rồi ghi hero/latest.json trên Supabase).
 * Cache theo tag "video": workflow gọi /api/revalidate?tag=video khi xong nên web đổi ngay.
 */
export async function getHeroVideo(): Promise<HeroVideo> {
  "use cache";
  cacheTag("video");
  cacheLife("hours");

  const url = videoLatestUrl();
  if (!url) return BUNDLED;
  try {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return BUNDLED;
    const j = await res.json();
    if (typeof j.mp4 !== "string" || typeof j.poster !== "string") return BUNDLED;
    return { mp4: j.mp4, poster: j.poster, renderedAt: j.renderedAt ?? null, products: Array.isArray(j.products) ? j.products : [] };
  } catch {
    return BUNDLED;
  }
}
