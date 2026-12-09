import type { Metadata } from "next";
import { ProductGrid } from "@/components/sections/ProductGrid";
import { getProducts } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Tất cả sản phẩm khô ăn liền — Khô bò, khô gà, khô mực, cá cơm",
  description:
    "Danh sách khô ăn liền đóng hũ: khô bò sợi sa tế, khô gà lá chanh, khô mực nướng xé, cá cơm rim, khô heo cháy tỏi và hộp quà Tết. Giá tốt, ship toàn quốc.",
  alternates: { canonical: "/san-pham" },
};

export default async function ProductsPage() {
  const products = await getProducts();
  return (
    <div className="pt-16">
      <ProductGrid products={products} title="Khô ăn liền đóng hũ" headingLevel="h1" />
    </div>
  );
}
