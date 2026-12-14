/**
 * Nội dung các phần của trang chủ — sửa trong Admin → Trang chủ, lưu ở cột stage_settings.home.
 * Thiếu hoặc sai thì lấy mặc định bên dưới (đúng nội dung trang chủ trước khi có phần chỉnh sửa).
 */

export const HOME_SECTIONS = {
  stage: { label: "Banner sản phẩm", hint: "Vòng hũ xoay đầu trang" },
  marquee: { label: "Dải chữ chạy", hint: "Dòng chữ chạy dưới banner" },
  story: { label: "Quy trình", hint: "Các bước làm khô" },
  showcase: { label: "Kệ trưng bày / Video", hint: "Kệ gỗ các hũ, hoặc video" },
  gift: { label: "Hộp quà", hint: "Khối quà Tết lật xem bên trong" },
  reviews: { label: "Khách nói gì", hint: "Đánh giá chạy ngang" },
  faq: { label: "Câu hỏi thường gặp", hint: "Hỏi đáp, cũng dùng cho Google" },
  cta: { label: "Lời kêu gọi cuối trang", hint: "Khối màu lớn cuối trang" },
} as const;
export type HomeSectionId = keyof typeof HOME_SECTIONS;
export const HOME_SECTION_IDS = Object.keys(HOME_SECTIONS) as HomeSectionId[];

export type HomeStep = { title: string; text: string };
export type HomeGiftItem = { name: string; accent: string; deep: string };
export type HomeFaq = { question: string; answer: string };

export type HomeSettings = {
  order: HomeSectionId[];
  hidden: HomeSectionId[];
  story: { eyebrow: string; title: string; text: string; steps: HomeStep[] };
  gift: {
    eyebrow: string;
    title: string;
    text: string;
    buttonLabel: string;
    buttonHref: string;
    openLabel: string;
    closeLabel: string;
    boxName: string;
    items: HomeGiftItem[];
  };
  reviews: { title: string };
  faq: { title: string; items: HomeFaq[] };
  cta: { title: string; text: string; buttonLabel: string; buttonHref: string; zaloLabel: string };
};

export const HOME_LIMITS = { steps: 6, giftItems: 4, faqs: 12 } as const;

export const DEFAULT_HOME: HomeSettings = {
  order: [...HOME_SECTION_IDS],
  hidden: [],
  story: {
    eyebrow: "Quy trình",
    title: "Từ bếp than\nđến tay bạn",
    text: "Mỗi mẻ khô chỉ làm 30kg để giữ chất lượng đồng đều. Không phẩm màu, không hàn the, không chất bảo quản độc hại.",
    steps: [
      { title: "Chọn nguyên liệu", text: "Thịt tươi trong ngày từ lò mổ có kiểm dịch, lóc gân và xé sợi bằng tay." },
      { title: "Tẩm ướp 12 giờ", text: "Gia vị tự pha theo công thức gia truyền: sả, ớt, tỏi, mật ong, lá chanh." },
      { title: "Sấy than hồng", text: "Sấy chậm trên than củi nhãn để sợi khô săn lại, giữ mùi khói đặc trưng." },
      { title: "Đóng hũ kín", text: "Để nguội, hút ẩm và đóng nắp nhôm ngay — mở hộp là ăn, giữ vị đến 6 tháng." },
    ],
  },
  gift: {
    eyebrow: "Quà Tết 2027",
    title: "Hộp quà đặc sản\n4 vị khô",
    text: "Hộp cứng phủ nhũ vàng, lót giấy dó, kèm thiệp viết tay. In logo doanh nghiệp cho đơn từ 30 hộp.",
    buttonLabel: "Xem hộp quà",
    buttonHref: "/san-pham/hop-qua-tet-dac-san-kho",
    openLabel: "Mở hộp xem bên trong",
    closeLabel: "Đóng hộp",
    boxName: "Hộp quà Tết",
    items: [
      { name: "Khô bò", accent: "#E0452B", deep: "#5A140A" },
      { name: "Khô gà", accent: "#8DBB2C", deep: "#1F3307" },
      { name: "Khô heo", accent: "#C9773A", deep: "#3A1B07" },
      { name: "Cá cơm", accent: "#F2B705", deep: "#4A3500" },
    ],
  },
  reviews: { title: "Khách nói gì?" },
  faq: {
    title: "Câu hỏi thường gặp",
    items: [
      {
        question: "Khô ăn liền đóng hộp để được bao lâu?",
        answer:
          "Hũ chưa mở để được 3–6 tháng tùy loại (in trên nắp). Sau khi mở nên dùng trong 7 ngày, hoặc 30 ngày nếu để ngăn mát.",
      },
      {
        question: "Khô có dùng chất bảo quản không?",
        answer:
          "Không dùng hàn the, phẩm màu hay chất bảo quản độc hại. Khô được sấy đủ độ ẩm và đóng hũ kín nên tự giữ được lâu.",
      },
      {
        question: "Phí ship và thời gian giao hàng?",
        answer: "Đồng giá 30.000₫, miễn phí cho đơn từ 300.000₫. Nội thành TP.HCM giao trong ngày, tỉnh khác 2–4 ngày. Có COD.",
      },
      {
        question: "Nhận hàng bị lỗi thì sao?",
        answer: "Đổi mới trong 7 ngày nếu hũ móp, hở nắp hoặc sản phẩm có vấn đề. Chỉ cần chụp ảnh gửi Zalo.",
      },
    ],
  },
  cta: {
    title: "Đói rồi phải không?",
    text: "Miễn phí giao hàng cho đơn từ {freeship}. Thanh toán khi nhận hàng.",
    buttonLabel: "Chọn vị khô ngay",
    buttonHref: "/san-pham",
    zaloLabel: "Đặt qua Zalo",
  },
};

/* ---------- chuẩn hoá (dữ liệu từ DB / form) ---------- */
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const str = (v: unknown, def: string, max: number) => (typeof v === "string" ? v.replace(/\r/g, "").slice(0, max) : def);
/** ô bắt buộc: để trống thì quay về mặc định */
const req = (v: unknown, def: string, max: number) => str(v, def, max).trim() || def;
const color = (v: unknown, def: string) => (typeof v === "string" && /^#[0-9a-f]{6}$/i.test(v) ? v : def);
/** link nội bộ (/...) hoặc http(s) */
const href = (v: unknown, def: string) => {
  const s = typeof v === "string" ? v.trim() : "";
  return /^(\/[^\s]*|https?:\/\/[^\s]+)$/.test(s) ? s.slice(0, 300) : def;
};
const list = <T>(v: unknown, def: T[], max: number, map: (x: Obj) => T | null): T[] =>
  Array.isArray(v) ? v.map((x) => map(obj(x))).filter((x): x is T => x !== null).slice(0, max) : def;
const ids = (v: unknown): HomeSectionId[] =>
  Array.isArray(v) ? [...new Set(v.filter((x): x is HomeSectionId => typeof x === "string" && x in HOME_SECTIONS))] : [];

export function normalizeHome(v: unknown): HomeSettings {
  const r = obj(v);
  const d = DEFAULT_HOME;
  // thứ tự: giữ thứ tự đã lưu, phần mới (chưa có trong dữ liệu cũ) thêm vào cuối
  const saved = ids(r.order);
  const order = [...saved, ...HOME_SECTION_IDS.filter((id) => !saved.includes(id))];
  const s = obj(r.story);
  const g = obj(r.gift);
  const f = obj(r.faq);
  const c = obj(r.cta);
  return {
    order,
    hidden: r.hidden === undefined ? d.hidden : ids(r.hidden),
    story: {
      eyebrow: str(s.eyebrow, d.story.eyebrow, 40),
      title: req(s.title, d.story.title, 80),
      text: str(s.text, d.story.text, 400),
      steps: list(s.steps, d.story.steps, HOME_LIMITS.steps, (x) => {
        const title = str(x.title, "", 60).trim();
        return title ? { title, text: str(x.text, "", 240).trim() } : null;
      }),
    },
    gift: {
      eyebrow: str(g.eyebrow, d.gift.eyebrow, 40),
      title: req(g.title, d.gift.title, 80),
      text: str(g.text, d.gift.text, 300),
      buttonLabel: req(g.buttonLabel, d.gift.buttonLabel, 40),
      buttonHref: href(g.buttonHref, d.gift.buttonHref),
      openLabel: req(g.openLabel, d.gift.openLabel, 40),
      closeLabel: req(g.closeLabel, d.gift.closeLabel, 40),
      boxName: req(g.boxName, d.gift.boxName, 30),
      items: list(g.items, d.gift.items, HOME_LIMITS.giftItems, (x) => {
        const name = str(x.name, "", 24).trim();
        return name ? { name, accent: color(x.accent, "#E0452B"), deep: color(x.deep, "#3A1B07") } : null;
      }),
    },
    reviews: { title: req(obj(r.reviews).title, d.reviews.title, 60) },
    faq: {
      title: req(f.title, d.faq.title, 60),
      items: list(f.items, d.faq.items, HOME_LIMITS.faqs, (x) => {
        const question = str(x.question, "", 160).trim();
        const answer = str(x.answer, "", 600).trim();
        return question && answer ? { question, answer } : null;
      }),
    },
    cta: {
      title: req(c.title, d.cta.title, 60),
      text: str(c.text, d.cta.text, 200),
      buttonLabel: req(c.buttonLabel, d.cta.buttonLabel, 40),
      buttonHref: href(c.buttonHref, d.cta.buttonHref),
      zaloLabel: str(c.zaloLabel, d.cta.zaloLabel, 40).trim(),
    },
  };
}
