// Cấu hình thương hiệu: đổi tên, SĐT, mạng xã hội ở đây.
export const site = {
  name: "Khờ Ô Khô",
  shortName: "Khờ Ô Khô",
  tagline: "Khô ngon chuẩn vị nhà làm — mở hộp là ăn",
  description:
    "Khô bò, khô gà lá chanh, khô mực, cá cơm rim đóng hộp ăn liền. Sấy than thủ công, không chất bảo quản độc hại, ship toàn quốc, đổi trả 7 ngày.",
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  phone: "0900 000 000",
  zalo: "https://zalo.me/0900000000",
  messenger: "https://m.me/your-page",
  facebook: "https://facebook.com/your-page",
  tiktok: "https://tiktok.com/@your-page",
  email: "hello@example.com",
  address: "Địa chỉ xưởng của bạn, TP. Hồ Chí Minh",
  freeShipFrom: 300_000,
  shippingFee: 30_000,
} as const;

export const formatVnd = (n: number) =>
  new Intl.NumberFormat("vi-VN").format(n) + "₫";
