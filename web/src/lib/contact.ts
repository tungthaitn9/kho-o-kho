import { site } from "./site";

/** Thông tin liên hệ + nội dung trang Liên hệ: sửa trong Admin → Liên hệ, lưu ở cột stage_settings.contact. */
export type ContactSettings = {
  /** kênh liên hệ: dùng chung cả web (chân trang, nút nổi Zalo/gọi, trang Liên hệ, lời kêu gọi cuối trang chủ) */
  phone: string;
  /** số Zalo hoặc link zalo.me/…; để trống thì dùng số hotline */
  zalo: string;
  email: string;
  facebook: string;
  messenger: string;
  tiktok: string;
  shopee: string;
  address: string;
  hours: string;
  /** bản đồ Google theo địa chỉ (hoặc mapQuery nếu có) */
  showMap: boolean;
  mapQuery: string;
  /** nội dung trang /lien-he */
  eyebrow: string;
  title: string;
  intro: string;
  form: { show: boolean; title: string; text: string; success: string };
  wholesale: { show: boolean; title: string; text: string; buttonLabel: string };
};

export const DEFAULT_CONTACT: ContactSettings = {
  phone: site.phone,
  zalo: "",
  email: site.email,
  facebook: site.facebook,
  messenger: site.messenger,
  tiktok: site.tiktok,
  shopee: "",
  address: site.address,
  hours: "8:00 – 21:00, tất cả các ngày trong tuần",
  showMap: true,
  mapQuery: "",
  eyebrow: "Liên hệ",
  title: "Cần gì,\nnhắn liền tay",
  intro: "Đặt hàng, hỏi vị, hỏi ship hay báo giá sỉ — nhắn Zalo là nhanh nhất, gọi hotline nếu cần gấp.",
  form: {
    show: true,
    title: "Để lại lời nhắn",
    text: "Để lại số điện thoại, chúng tôi gọi lại trong giờ làm việc.",
    success: "Đã nhận lời nhắn! Chúng tôi sẽ liên hệ lại sớm nhất.",
  },
  wholesale: {
    show: true,
    title: "Đặt sỉ & quà doanh nghiệp",
    text: "Nhận làm hộp quà in logo, đơn từ 20 hộp. Giá sỉ tốt cho đại lý, quán cà phê, cửa hàng tạp hoá.",
    buttonLabel: "Nhận báo giá qua Zalo",
  },
};

export const CONTACT_LIMITS = { short: 120, text: 400 } as const;

/* ---------- link ---------- */
const digits = (s: string) => s.replace(/\D/g, "");

export function telHref(phone: string) {
  const d = phone.trim().replace(/[^\d+]/g, "");
  return d ? `tel:${d}` : "";
}

/** Zalo: nhận số điện thoại hoặc link; trống thì dùng hotline */
export function zaloHref(c: Pick<ContactSettings, "zalo" | "phone">) {
  const z = c.zalo.trim();
  if (/^https?:\/\//i.test(z)) return z;
  const d = digits(z || c.phone).replace(/^84/, "0");
  return d ? `https://zalo.me/${d}` : "";
}

export function mapQueryOf(c: Pick<ContactSettings, "mapQuery" | "address">) {
  return (c.mapQuery.trim() || c.address.trim()).slice(0, 200);
}

export const mapEmbedUrl = (q: string) => `https://www.google.com/maps?q=${encodeURIComponent(q)}&output=embed&hl=vi`;
export const mapLinkUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

/** Link mạng xã hội còn là chữ mẫu ("your-page") thì coi như chưa có */
export const isPlaceholderLink = (url: string) => /your-page|example\.com/i.test(url);

/* ---------- làm sạch dữ liệu lưu ---------- */
const str = (v: unknown, fallback: string, max: number = CONTACT_LIMITS.short) =>
  typeof v === "string" ? v.replace(/\r\n/g, "\n").trim().slice(0, max) : fallback;
const bool = (v: unknown, fallback: boolean) => (typeof v === "boolean" ? v : fallback);
/** chỉ nhận http(s), để trống được */
const link = (v: unknown, fallback: string) => {
  if (typeof v !== "string") return fallback;
  const s = v.trim().slice(0, 300);
  if (!s) return "";
  if (/^https?:\/\//i.test(s)) return s;
  if (/^[\w-]+(\.[\w-]+)+(\/|$)/.test(s)) return `https://${s}`;
  return fallback;
};

export function normalizeContact(v: unknown): ContactSettings {
  const d = DEFAULT_CONTACT;
  const r = (v && typeof v === "object" ? v : {}) as Record<string, unknown>;
  const f = (r.form && typeof r.form === "object" ? r.form : {}) as Record<string, unknown>;
  const w = (r.wholesale && typeof r.wholesale === "object" ? r.wholesale : {}) as Record<string, unknown>;
  const zalo = str(r.zalo, d.zalo, 300);
  return {
    phone: str(r.phone, d.phone, 30),
    zalo: /^https?:\/\//i.test(zalo) ? link(zalo, "") : zalo.slice(0, 30),
    email: str(r.email, d.email, 120),
    facebook: link(r.facebook, d.facebook),
    messenger: link(r.messenger, d.messenger),
    tiktok: link(r.tiktok, d.tiktok),
    shopee: link(r.shopee, d.shopee),
    address: str(r.address, d.address, 200),
    hours: str(r.hours, d.hours),
    showMap: bool(r.showMap, d.showMap),
    mapQuery: str(r.mapQuery, d.mapQuery, 200),
    eyebrow: str(r.eyebrow, d.eyebrow, 40),
    title: str(r.title, d.title, 80) || d.title,
    intro: str(r.intro, d.intro, CONTACT_LIMITS.text),
    form: {
      show: bool(f.show, d.form.show),
      title: str(f.title, d.form.title) || d.form.title,
      text: str(f.text, d.form.text, CONTACT_LIMITS.text),
      success: str(f.success, d.form.success) || d.form.success,
    },
    wholesale: {
      show: bool(w.show, d.wholesale.show),
      title: str(w.title, d.wholesale.title) || d.wholesale.title,
      text: str(w.text, d.wholesale.text, CONTACT_LIMITS.text),
      buttonLabel: str(w.buttonLabel, d.wholesale.buttonLabel, 40),
    },
  };
}
