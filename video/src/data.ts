// Dữ liệu sản phẩm cho video: lấy từ Supabase qua `npm run sync` (ghi src/products.json).
// Danh sách bên dưới chỉ là dự phòng khi chưa sync được.
import synced from "./products.json";

export type VideoProduct = {
  slug: string;
  name: string;
  flavor: string;
  price: string;
  accent: string;
  accentDeep: string;
};

export const BRAND = "Khờ Ô Khô";

const fallback: VideoProduct[] = [
  { slug: "kho-bo-soi-sa-te", name: "Khô bò sợi sa tế", flavor: "Sa tế cay nồng", price: "129.000₫", accent: "#E0452B", accentDeep: "#5A140A" },
  { slug: "kho-ga-la-chanh", name: "Khô gà lá chanh", flavor: "Lá chanh thơm lừng", price: "89.000₫", accent: "#8DBB2C", accentDeep: "#1F3307" },
  { slug: "kho-muc-nuong-xe", name: "Khô mực nướng xé", flavor: "Nướng than, chấm tương ớt", price: "159.000₫", accent: "#F08A2C", accentDeep: "#4D2104" },
  { slug: "ca-com-rim-toi-ot", name: "Cá cơm rim tỏi ớt", flavor: "Giòn rụm đậm đà", price: "69.000₫", accent: "#F2B705", accentDeep: "#4A3500" },
  { slug: "kho-heo-chay-toi", name: "Khô heo cháy tỏi", flavor: "Tỏi phi thơm, không cay", price: "99.000₫", accent: "#C9773A", accentDeep: "#3A1B07" },
];

export const products: VideoProduct[] = (synced as VideoProduct[]).length ? (synced as VideoProduct[]) : fallback;
