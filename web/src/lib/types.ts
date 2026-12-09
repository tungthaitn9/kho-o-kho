export type Ingredient = "chili" | "leaf" | "garlic" | "sesame" | "shred" | "star" | "lemongrass";

export type Variant = {
  sku: string;
  label: string;
  weightG: number;
  price: number;
  compareAtPrice?: number;
  isDefault?: boolean;
};

export type ProductImage = { url: string; alt: string };

export type Faq = { question: string; answer: string };

export type Review = {
  author: string;
  rating: number;
  content: string;
  date: string;
};

export type Product = {
  slug: string;
  name: string;
  /** Dòng phụ ngắn trên Stage, vd "Sa tế cay nồng" */
  flavor: string;
  shortDesc: string; // ≤ 160 ký tự, dùng làm meta description
  description: string[]; // các đoạn văn
  ingredients: string;
  nutrition: { label: string; value: string }[];
  storage: string;
  shelfLifeDays: number;
  spiceLevel: 0 | 1 | 2 | 3;
  accent: string; // màu nhận diện
  accentDeep: string; // màu đậm cho nền gradient
  particles: Ingredient[];
  badge?: string;
  /** Hiện ở banner khi cài đặt chọn "chỉ sản phẩm nổi bật" */
  isFeatured?: boolean;
  /** Mẫu hiệu ứng riêng (null = theo mẫu mặc định) */
  stageTemplateId?: string | null;
  /** Chữ nền khổng lồ trên banner (trống = lấy theo tên) */
  stageWord?: string;
  packshot?: string; // URL ảnh tách nền thật (nếu có). Không có thì vẽ hũ SVG
  /** Bộ sưu tập ảnh ở trang chi tiết */
  images?: ProductImage[];
  pairing: string[];
  variants: Variant[];
  faqs: Faq[];
  reviews: Review[];
  /** true khi review lấy từ DB thật → mới xuất AggregateRating JSON-LD */
  reviewsVerified: boolean;
  keywords: string[];
  updatedAt: string;
};
