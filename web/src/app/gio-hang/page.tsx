import type { Metadata } from "next";
import { CartView, type CartImages } from "@/components/cart/CartView";
import { getProducts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Giỏ hàng & đặt hàng",
  robots: { index: false, follow: true },
};

export default async function CartPage() {
  // ảnh từng sản phẩm theo slug: ưu tiên ảnh tách nền, không có thì ảnh đầu bộ sưu tập
  const images: CartImages = {};
  for (const p of await getProducts()) {
    if (p.packshot) images[p.slug] = { src: p.packshot, cutout: true };
    else if (p.images?.[0]) images[p.slug] = { src: p.images[0].url, cutout: false };
  }
  return (
    <div className="mx-auto min-h-[70vh] max-w-7xl px-5 pb-24 pt-28 md:px-8">
      <CartView images={images} />
    </div>
  );
}
