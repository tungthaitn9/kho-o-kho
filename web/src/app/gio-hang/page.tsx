import type { Metadata } from "next";
import { CartView, type CartCatalog } from "@/components/cart/CartView";
import { getProducts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Giỏ hàng & đặt hàng",
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  // tên, giá, ảnh mới nhất theo SKU. Ảnh: ưu tiên ảnh tách nền, không có thì ảnh đầu bộ sưu tập
  const catalog: CartCatalog = {};
  for (const p of await getProducts()) {
    const image = p.packshot
      ? { src: p.packshot, cutout: true }
      : p.images?.[0] && { src: p.images[0].url, cutout: false };
    for (const v of p.variants) {
      catalog[v.sku] = { slug: p.slug, name: p.name, label: v.label, price: v.price, accent: p.accent, image };
    }
  }
  return (
    <div className="mx-auto min-h-[70vh] max-w-7xl px-5 pb-24 pt-28 md:px-8">
      <CartView catalog={catalog} />
    </div>
  );
}
