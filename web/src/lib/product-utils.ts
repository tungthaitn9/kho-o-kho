import type { Product } from "@/lib/types";

export function defaultVariantOf(p: Product) {
  return p.variants.find((v) => v.isDefault) ?? p.variants[0];
}

export function averageRating(p: Product) {
  if (!p.reviews.length) return 0;
  return p.reviews.reduce((s, r) => s + r.rating, 0) / p.reviews.length;
}
