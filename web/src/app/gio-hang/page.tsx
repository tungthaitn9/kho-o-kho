import type { Metadata } from "next";
import { CartView } from "@/components/cart/CartView";

export const metadata: Metadata = {
  title: "Giỏ hàng & đặt hàng",
  robots: { index: false, follow: true },
};

export default function CartPage() {
  return (
    <div className="mx-auto min-h-[70vh] max-w-7xl px-5 pb-24 pt-28 md:px-8">
      <CartView />
    </div>
  );
}
