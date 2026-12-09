import type { Product } from "@/lib/types";

/**
 * DỮ LIỆU MẪU — dùng khi chưa cấu hình Supabase.
 * Giá, thành phần, dinh dưỡng và đánh giá chỉ là ví dụ: thay bằng số liệu thật
 * (theo hồ sơ tự công bố / kết quả kiểm nghiệm) trước khi ra mắt.
 */
const commonFaqs = [
  {
    question: "Mở hộp rồi để được bao lâu?",
    answer:
      "Sau khi mở, đậy kín nắp và dùng trong 7 ngày ở nhiệt độ phòng, hoặc 30 ngày nếu để ngăn mát tủ lạnh.",
  },
  {
    question: "Có ship toàn quốc không?",
    answer:
      "Có. Giao toàn quốc 2–4 ngày, nội thành TP.HCM trong ngày. Hỗ trợ thanh toán khi nhận hàng (COD).",
  },
];

export const seedProducts: Product[] = [
  {
    slug: "kho-bo-soi-sa-te",
    name: "Khô bò sợi sa tế",
    flavor: "Sa tế cay nồng",
    shortDesc:
      "Khô bò sợi sấy than, tẩm sa tế cay nồng, mềm dai vừa phải. Hũ 200g/500g ăn liền, không chất bảo quản độc hại. Ship toàn quốc.",
    description: [
      "Thịt bắp bò tươi được lóc gân, xé sợi bằng tay rồi ướp sa tế, sả và mật ong trong 12 tiếng trước khi sấy trên than hồng. Thành phẩm có màu đỏ nâu óng, sợi mềm dai, cay vừa đủ để nhâm nhi cả buổi.",
      "Mỗi hũ được hút ẩm và đóng nắp nhôm kín ngay sau khi nguội, giữ trọn mùi khói than đặc trưng. Phù hợp làm đồ ăn vặt văn phòng, đồ nhắm cuối tuần hay quà biếu.",
    ],
    ingredients: "Thịt bò, sa tế, sả, ớt, tỏi, mật ong, đường, muối, nước mắm.",
    nutrition: [
      { label: "Năng lượng", value: "~ 320 kcal / 100g" },
      { label: "Đạm", value: "~ 45g / 100g" },
      { label: "Chất béo", value: "~ 8g / 100g" },
    ],
    storage: "Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.",
    shelfLifeDays: 180,
    spiceLevel: 2,
    accent: "#E0452B",
    accentDeep: "#5A140A",
    particles: ["chili", "sesame", "shred", "lemongrass"],
    badge: "Bán chạy",
    pairing: ["Bia lạnh", "Cơm trắng", "Bánh mì"],
    variants: [
      { sku: "KB-01-200", label: "Hũ 200g", weightG: 200, price: 129_000, compareAtPrice: 149_000, isDefault: true },
      { sku: "KB-01-500", label: "Hộp 500g", weightG: 500, price: 299_000, compareAtPrice: 350_000 },
    ],
    faqs: [
      { question: "Khô bò có cay lắm không?", answer: "Độ cay ở mức 2/3 — cay nồng nhưng vẫn ăn được nhiều. Nếu ăn kém cay, bạn có thể chọn khô heo cháy tỏi." },
      ...commonFaqs,
    ],
    reviews: [
      { author: "Minh Anh", rating: 5, content: "Sợi bò mềm, cay vừa, thơm mùi than. Mua lần 3 rồi!", date: "2026-11-02" },
      { author: "Quốc Huy", rating: 5, content: "Nhắm bia số một, hũ nhỏ tiện mang đi.", date: "2026-10-18" },
    ],
    reviewsVerified: false,
    keywords: ["khô bò sợi", "khô bò sa tế", "khô bò ăn liền", "khô bò hũ 500g"],
    updatedAt: "2026-12-01",
  },
  {
    slug: "kho-ga-la-chanh",
    name: "Khô gà lá chanh",
    flavor: "Lá chanh thơm lừng",
    shortDesc:
      "Khô gà lá chanh xé sợi, sấy giòn mềm, thơm lá chanh tươi và ớt. Hũ 200g/500g ăn liền tiện lợi, đồ ăn vặt văn phòng số 1.",
    description: [
      "Ức gà ta luộc chín, xé sợi nhỏ rồi xào khô cùng lá chanh thái chỉ, ớt và tỏi cho đến khi từng sợi thấm vị và săn lại. Thành phẩm vàng óng, thơm nức mùi lá chanh tươi.",
      "Vị mặn ngọt hài hòa, cay nhẹ, hợp khẩu vị cả nhà. Hũ PET trong suốt nhìn rõ sản phẩm, nắp nhôm giữ độ giòn lâu hơn.",
    ],
    ingredients: "Thịt ức gà, lá chanh, ớt, tỏi, sả, đường, muối, nước mắm, dầu ăn.",
    nutrition: [
      { label: "Năng lượng", value: "~ 290 kcal / 100g" },
      { label: "Đạm", value: "~ 50g / 100g" },
      { label: "Chất béo", value: "~ 6g / 100g" },
    ],
    storage: "Nơi khô ráo, thoáng mát. Đậy kín nắp sau khi dùng.",
    shelfLifeDays: 120,
    spiceLevel: 1,
    accent: "#8DBB2C",
    accentDeep: "#1F3307",
    particles: ["leaf", "chili", "shred", "garlic"],
    badge: "Yêu thích",
    pairing: ["Trà đá", "Xôi trắng", "Cơm cháy"],
    variants: [
      { sku: "KG-01-200", label: "Hũ 200g", weightG: 200, price: 89_000, compareAtPrice: 105_000, isDefault: true },
      { sku: "KG-01-500", label: "Hộp 500g", weightG: 500, price: 199_000, compareAtPrice: 240_000 },
    ],
    faqs: [
      { question: "Khô gà lá chanh có cho trẻ em ăn được không?", answer: "Độ cay chỉ 1/3 nên trẻ trên 6 tuổi ăn được. Nên ăn lượng vừa phải vì vị khá đậm." },
      ...commonFaqs,
    ],
    reviews: [
      { author: "Thu Trang", rating: 5, content: "Thơm lá chanh cực, cả phòng xin ăn ké.", date: "2026-11-20" },
      { author: "Hải Yến", rating: 4, content: "Ngon, sợi gà mềm. Mong có hũ to hơn.", date: "2026-11-05" },
    ],
    reviewsVerified: false,
    keywords: ["khô gà lá chanh", "khô gà xé sợi", "khô gà hũ", "đồ ăn vặt văn phòng"],
    updatedAt: "2026-12-01",
  },
  {
    slug: "kho-muc-nuong-xe",
    name: "Khô mực nướng xé",
    flavor: "Nướng than, chấm tương ớt",
    shortDesc:
      "Khô mực câu nướng than, xé sợi sẵn, ngọt thịt, kèm gói tương ớt. Hộp 100g/250g ăn liền, đặc sản biển miền Trung.",
    description: [
      "Mực câu được phơi một nắng, nướng trên than hoa rồi cán và xé sợi thủ công. Sợi mực dày, ngọt tự nhiên, thơm mùi nướng than.",
      "Mỗi hộp kèm một gói tương ớt chua ngọt pha theo công thức riêng — chấm là “dính”.",
    ],
    ingredients: "Mực câu, muối, đường. Gói kèm: tương ớt (ớt, tỏi, đường, giấm).",
    nutrition: [
      { label: "Năng lượng", value: "~ 300 kcal / 100g" },
      { label: "Đạm", value: "~ 60g / 100g" },
      { label: "Chất béo", value: "~ 3g / 100g" },
    ],
    storage: "Nơi khô ráo; sau khi mở nên bảo quản ngăn mát.",
    shelfLifeDays: 90,
    spiceLevel: 1,
    accent: "#F08A2C",
    accentDeep: "#4D2104",
    particles: ["shred", "chili", "star", "sesame"],
    badge: "Đặc sản",
    pairing: ["Bia", "Rượu vang trắng", "Dưa leo"],
    variants: [
      { sku: "KM-01-100", label: "Hộp 100g", weightG: 100, price: 159_000, isDefault: true },
      { sku: "KM-01-250", label: "Hộp 250g", weightG: 250, price: 369_000, compareAtPrice: 399_000 },
    ],
    faqs: [
      { question: "Mực có bị dai cứng không?", answer: "Mực được cán mỏng trước khi xé nên mềm, dễ nhai. Nếu muốn mềm hơn, hâm lò vi sóng 10 giây." },
      ...commonFaqs,
    ],
    reviews: [
      { author: "Văn Long", rating: 5, content: "Mực ngọt, thơm, tương ớt chấm hợp.", date: "2026-11-11" },
    ],
    reviewsVerified: false,
    keywords: ["khô mực nướng", "mực xé sợi", "khô mực ăn liền", "mực câu nướng"],
    updatedAt: "2026-12-01",
  },
  {
    slug: "ca-com-rim-toi-ot",
    name: "Cá cơm rim tỏi ớt",
    flavor: "Rim mắm tỏi ớt giòn rụm",
    shortDesc:
      "Cá cơm rim mắm tỏi ớt giòn rụm, mặn ngọt đậm đà. Hũ 150g/300g ăn liền với cơm nóng hoặc nhâm nhi, tiện mang theo.",
    description: [
      "Cá cơm săng loại nhỏ được chiên giòn rồi rim cùng nước mắm nhĩ, tỏi phi và ớt cho đến khi nước sốt keo lại, bám đều từng con cá.",
      "Giòn rụm, mặn ngọt đậm đà — món “cứu đói” hoàn hảo cho những bữa cơm vội.",
    ],
    ingredients: "Cá cơm, nước mắm, đường, tỏi, ớt, mè, dầu ăn.",
    nutrition: [
      { label: "Năng lượng", value: "~ 410 kcal / 100g" },
      { label: "Đạm", value: "~ 38g / 100g" },
      { label: "Chất béo", value: "~ 18g / 100g" },
    ],
    storage: "Nơi khô ráo, đậy kín để giữ độ giòn.",
    shelfLifeDays: 90,
    spiceLevel: 2,
    accent: "#F2B705",
    accentDeep: "#4A3500",
    particles: ["garlic", "chili", "sesame", "star"],
    pairing: ["Cơm nóng", "Cháo trắng", "Bia"],
    variants: [
      { sku: "KC-01-150", label: "Hũ 150g", weightG: 150, price: 69_000, isDefault: true },
      { sku: "KC-01-300", label: "Hũ 300g", weightG: 300, price: 129_000, compareAtPrice: 138_000 },
    ],
    faqs: [...commonFaqs],
    reviews: [],
    reviewsVerified: false,
    keywords: ["cá cơm rim", "cá cơm rim tỏi ớt", "cá cơm khô ăn liền"],
    updatedAt: "2026-12-01",
  },
  {
    slug: "kho-heo-chay-toi",
    name: "Khô heo cháy tỏi",
    flavor: "Tỏi phi thơm, không cay",
    shortDesc:
      "Khô heo cháy tỏi sấy giòn mềm, thơm tỏi phi, vị mặn ngọt không cay. Hũ 200g/500g ăn liền, hợp cả nhà.",
    description: [
      "Thịt nạc đùi heo thái sợi, ướp nước mắm và đường thốt nốt rồi sấy, sau đó xào lửa lớn với tỏi phi cho cháy cạnh thơm lừng.",
      "Không cay nên trẻ em và người lớn tuổi đều ăn được. Ăn kèm xôi, bánh mì hay cơm trắng đều ngon.",
    ],
    ingredients: "Thịt heo, tỏi, đường thốt nốt, nước mắm, tiêu, dầu ăn.",
    nutrition: [
      { label: "Năng lượng", value: "~ 350 kcal / 100g" },
      { label: "Đạm", value: "~ 42g / 100g" },
      { label: "Chất béo", value: "~ 12g / 100g" },
    ],
    storage: "Nơi khô ráo, thoáng mát.",
    shelfLifeDays: 120,
    spiceLevel: 0,
    accent: "#C9773A",
    accentDeep: "#3A1B07",
    particles: ["garlic", "sesame", "shred", "star"],
    pairing: ["Xôi", "Bánh mì", "Cơm trắng"],
    variants: [
      { sku: "KH-01-200", label: "Hũ 200g", weightG: 200, price: 99_000, isDefault: true },
      { sku: "KH-01-500", label: "Hộp 500g", weightG: 500, price: 229_000, compareAtPrice: 250_000 },
    ],
    faqs: [...commonFaqs],
    reviews: [],
    reviewsVerified: false,
    keywords: ["khô heo cháy tỏi", "khô heo", "khô heo ăn liền"],
    updatedAt: "2026-12-01",
  },
  {
    slug: "hop-qua-tet-dac-san-kho",
    name: "Hộp quà Tết đặc sản khô",
    flavor: "4 vị — quà biếu sang trọng",
    shortDesc:
      "Hộp quà Tết gồm 4 hũ khô: bò sa tế, gà lá chanh, heo cháy tỏi, cá cơm rim. Hộp cứng cao cấp, kèm thiệp, giao tận nơi.",
    description: [
      "Bốn vị bán chạy nhất được xếp trong hộp giấy cứng phủ nhũ vàng, lót giấy dó và kèm thiệp chúc Tết viết tay theo yêu cầu.",
      "Món quà “ăn được” ý nghĩa cho đối tác, gia đình và bạn bè dịp Tết, Trung thu hay tân gia.",
    ],
    ingredients: "Gồm: khô bò sa tế 150g, khô gà lá chanh 150g, khô heo cháy tỏi 150g, cá cơm rim 150g.",
    nutrition: [{ label: "Tổng khối lượng", value: "600g" }],
    storage: "Nơi khô ráo, thoáng mát.",
    shelfLifeDays: 90,
    spiceLevel: 1,
    accent: "#E8B64C",
    accentDeep: "#4A0E0E",
    particles: ["star", "chili", "leaf", "garlic"],
    badge: "Quà Tết",
    pairing: ["Trà", "Rượu", "Bánh chưng"],
    variants: [
      { sku: "QT-01", label: "Hộp 4 vị", weightG: 600, price: 499_000, compareAtPrice: 560_000, isDefault: true },
    ],
    faqs: [
      { question: "Có in logo công ty lên hộp quà không?", answer: "Có, với đơn từ 30 hộp. Liên hệ Zalo để được báo giá in ấn." },
      ...commonFaqs,
    ],
    reviews: [],
    reviewsVerified: false,
    keywords: ["hộp quà tết", "quà tết đặc sản", "hộp quà khô bò khô gà", "quà biếu doanh nghiệp"],
    updatedAt: "2026-12-01",
  },
];
