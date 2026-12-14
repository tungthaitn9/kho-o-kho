import { DEFAULT_CONTACT, normalizeContact, type ContactSettings } from "./contact";
import { DEFAULT_HOME, normalizeHome, type HomeSettings } from "./home";
/**
 * Mẫu hiệu ứng (template) cho banner sản phẩm ở trang chủ.
 * Dùng chung cho server (trang chủ), trang admin và khung xem trước — không import gì của server.
 */
import type { Ingredient, Product } from "@/lib/types";

/** Bố cục tổng của cả banner (chọn trong Cài đặt chung) */
export const LAYOUTS = {
  split: { label: "Cổ điển", desc: "Chữ bên trái, hũ bên phải" },
  mirror: { label: "Đảo chiều", desc: "Hũ bên trái, chữ bên phải" },
  center: { label: "Sân khấu", desc: "Hũ ở giữa, chữ căn giữa bên dưới" },
  coverflow: { label: "Băng chuyền", desc: "Hũ ở giữa, hũ trước và sau mờ hai bên" },
  orbit: { label: "Vòng xoay", desc: "Các hũ xếp thành vòng tròn 3D, xoay đưa sản phẩm ra trước" },
  poster: { label: "Áp phích", desc: "Hũ lớn ở giữa, thông tin trong thẻ ở góc" },
} as const;
export type Layout = keyof typeof LAYOUTS;

export const JAR_MOVES = {
  fly: "Bay chéo",
  zoom: "Phóng to",
  drop: "Rơi từ trên",
  rise: "Trồi từ dưới",
  flip: "Lật 3D",
  spin: "Xoay tròn",
  fade: "Hiện mờ",
} as const;
export const BG_STYLES = {
  radial: "Toả tròn",
  spotlight: "Đèn rọi",
  linear: "Chéo",
  duo: "Hai nửa",
  solid: "Màu trơn",
} as const;
export const TITLE_EFFECTS = {
  rise: "Từng chữ trồi lên",
  pop: "Từng chữ bật ra",
  fade: "Hiện mờ",
  slide: "Trượt ngang",
  zoom: "Thu nhỏ vào",
} as const;
export const TEXT_EFFECTS = {
  rise: "Trồi lên",
  fade: "Hiện mờ",
  slide: "Trượt từ trái",
  scale: "Phóng nhẹ",
} as const;
export const TITLE_SOURCES = {
  custom: "Chữ nền riêng của sản phẩm",
  short: "2 chữ đầu của tên",
  name: "Cả tên sản phẩm",
  flavor: "Hương vị",
} as const;
export const PARTICLE_EFFECTS = {
  burst: "Bay tới",
  rain: "Rơi như mưa",
  pop: "Bung từ hũ",
  rise: "Bay lên",
} as const;
export const INGREDIENTS: Record<Ingredient, string> = {
  chili: "Ớt",
  leaf: "Lá chanh",
  garlic: "Tỏi",
  sesame: "Mè",
  shred: "Khô xé",
  star: "Hoa hồi",
  lemongrass: "Sả",
};

export type JarMove = keyof typeof JAR_MOVES;
export type BgStyle = keyof typeof BG_STYLES;
export type TitleEffect = keyof typeof TITLE_EFFECTS;
export type TextEffect = keyof typeof TEXT_EFFECTS;
export type ParticleEffect = keyof typeof PARTICLE_EFFECTS;

export type StageConfig = {
  /** giây mỗi cảnh khi tự chuyển */
  duration: number;
  jar: {
    enter: JarMove;
    exit: JarMove;
    /** 0.4–2.5: nhân tốc độ */
    speed: number;
    /** 0–1: độ nảy */
    bounce: number;
    /** 0.6–1.3 */
    size: number;
    float: boolean;
    /** 0–2: nghiêng theo chuột */
    tilt: number;
    shadow: boolean;
  };
  bg: {
    style: BgStyle;
    /** 0–1: viền tối */
    vignette: number;
    /** giây chuyển màu nền */
    fade: number;
    ring: boolean;
    smoke: boolean;
  };
  title: {
    show: boolean;
    /** custom: chữ riêng của sản phẩm (trống thì lấy 2 chữ đầu của tên) */
    source: keyof typeof TITLE_SOURCES;
    effect: TitleEffect;
    look: "outline" | "solid";
    /** 0.4–1.2: cỡ chữ (chữ dài vẫn tự co cho vừa màn hình) */
    size: number;
    uppercase: boolean;
    /** 0–2 */
    parallax: number;
  };
  text: {
    effect: TextEffect;
    /** giây chờ trước khi chữ hiện */
    delay: number;
    /** giây giữa từng dòng */
    stagger: number;
  };
  particles: {
    /** 0–6 */
    count: number;
    enter: ParticleEffect;
    /** 0.5–1.6 */
    size: number;
    /** 0–2 */
    parallax: number;
    drift: boolean;
  };
};

/** Giống hệt giao diện ban đầu ("Lửa than"). */
export const DEFAULT_CONFIG: StageConfig = {
  duration: 6.5,
  jar: { enter: "fly", exit: "fly", speed: 1, bounce: 0.6, size: 1, float: true, tilt: 1, shadow: true },
  bg: { style: "radial", vignette: 0.55, fade: 0.8, ring: true, smoke: true },
  title: { show: true, source: "custom", effect: "rise", look: "outline", size: 1, uppercase: true, parallax: 1 },
  text: { effect: "rise", delay: 0.35, stagger: 0.07 },
  particles: { count: 6, enter: "burst", size: 1, parallax: 1, drift: false },
};

export type StageSettings = {
  layout: Layout;
  defaultTemplateId: string | null;
  /** per_product: mỗi sản phẩm một mẫu; all: cả bộ dùng mẫu mặc định */
  mode: "per_product" | "all";
  /** all: mọi sản phẩm đang bán; featured: chỉ sản phẩm "Nổi bật" */
  source: "all" | "featured";
  autoplay: boolean;
  pauseOnHover: boolean;
  showThumbs: boolean;
  showCounter: boolean;
  showArrows: boolean;
  eyebrow: string;
  marquee: MarqueeSettings;
  shelf: ShelfSettings;
  /** nội dung, thứ tự, ẩn/hiện các phần trang chủ */
  home: HomeSettings;
  /** thông tin liên hệ + nội dung trang Liên hệ */
  contact: ContactSettings;
};

/** Kệ trưng bày sản phẩm trên trang chủ (thay chỗ video) */
export type ShelfSettings = {
  show: boolean;
  eyebrow: string;
  title: string;
  subtitle: string;
  /** slug sản phẩm theo thứ tự trên kệ; rỗng = mọi sản phẩm đang bán */
  slugs: string[];
  wood: ShelfWood;
  /** số món trên một tầng kệ (máy tính) */
  perRow: number;
};
export const SHELF_WOODS = { walnut: "Gỗ óc chó", oak: "Gỗ sồi sáng", ebony: "Gỗ mun đen" } as const;
export type ShelfWood = keyof typeof SHELF_WOODS;
export const SHELF_MAX_ITEMS = 24;
export const DEFAULT_SHELF: ShelfSettings = {
  show: true,
  eyebrow: "Kệ nhà Khờ",
  title: "Chọn một hũ, ngắm cho kỹ",
  subtitle: "Bấm vào hũ bất kỳ trên kệ để xem cận cảnh, chọn khối lượng và thêm vào giỏ.",
  slugs: [],
  wood: "walnut",
  perRow: 4,
};

/** Làm sạch cài đặt kệ (từ DB hoặc form) */
export function normalizeShelf(v: unknown): ShelfSettings {
  const r = obj(v);
  const d = DEFAULT_SHELF;
  const text = (x: unknown, def: string, max: number) => (typeof x === "string" ? x.trim().slice(0, max) : def);
  const slugs = Array.isArray(r.slugs)
    ? [...new Set(r.slugs.filter((x): x is string => typeof x === "string" && /^[a-z0-9-]{1,120}$/.test(x)))].slice(0, SHELF_MAX_ITEMS)
    : d.slugs;
  return {
    show: bool(r.show, d.show),
    eyebrow: text(r.eyebrow, d.eyebrow, 40),
    title: text(r.title, d.title, 80) || d.title,
    subtitle: text(r.subtitle, d.subtitle, 200),
    slugs,
    wood: pick(r.wood, SHELF_WOODS, d.wood),
    perRow: Math.round(num(r.perRow, 3, 5, d.perRow)),
  };
}

/** Sản phẩm lên kệ theo thứ tự admin chọn; chưa chọn món nào thì lấy tất cả. */
export function shelfProducts(products: Product[], shelf: ShelfSettings): Product[] {
  if (!shelf.slugs.length) return products;
  const by = new Map(products.map((p) => [p.slug, p]));
  return shelf.slugs.map((s) => by.get(s)).filter((p): p is Product => Boolean(p));
}

/** Dải chữ chạy dưới banner trang chủ */
export type MarqueeSettings = {
  show: boolean;
  items: string[];
  speed: MarqueeSpeed;
  tilt: boolean;
};
export const MARQUEE_SPEEDS = { slow: "Chậm", normal: "Vừa", fast: "Nhanh" } as const;
export type MarqueeSpeed = keyof typeof MARQUEE_SPEEDS;
/** số giây cho một vòng chạy, theo tốc độ (dải càng dài càng cần lâu hơn) */
export const MARQUEE_SECONDS: Record<MarqueeSpeed, number> = { slow: 48, normal: 32, fast: 20 };
export const MARQUEE_MAX_ITEMS = 12;
export const MARQUEE_MAX_LEN = 60;

export const DEFAULT_MARQUEE: MarqueeSettings = {
  show: true,
  items: [
    "Sấy than thủ công",
    "Không chất bảo quản độc hại",
    "Ship toàn quốc 2–4 ngày",
    "Đổi trả trong 7 ngày",
    "Đã tự công bố sản phẩm",
    "Hũ kín — mở là ăn",
  ],
  speed: "normal",
  tilt: true,
};

/** Làm sạch dữ liệu dải chữ (từ DB hoặc form): bỏ dòng trống, cắt độ dài, giới hạn số dòng */
export function normalizeMarquee(v: unknown): MarqueeSettings {
  const r = obj(v);
  const d = DEFAULT_MARQUEE;
  const items = Array.isArray(r.items)
    ? r.items
        .filter((x): x is string => typeof x === "string")
        .map((x) => x.trim().slice(0, MARQUEE_MAX_LEN))
        .filter(Boolean)
        .slice(0, MARQUEE_MAX_ITEMS)
    : d.items;
  return {
    show: bool(r.show, d.show),
    items: Array.isArray(r.items) ? items : d.items,
    speed: pick(r.speed, Object.keys(MARQUEE_SPEEDS) as MarqueeSpeed[], d.speed),
    tilt: bool(r.tilt, d.tilt),
  };
}

export const DEFAULT_SETTINGS: StageSettings = {
  layout: "split",
  defaultTemplateId: null,
  mode: "per_product",
  source: "all",
  autoplay: true,
  pauseOnHover: true,
  showThumbs: true,
  showCounter: true,
  showArrows: true,
  eyebrow: "Khô ăn liền đóng hộp · Sấy than thủ công",
  marquee: DEFAULT_MARQUEE,
  shelf: DEFAULT_SHELF,
  home: DEFAULT_HOME,
  contact: DEFAULT_CONTACT,
};

export type StageTemplate = { id: string; name: string; config: StageConfig };
export type StageData = { settings: StageSettings; templates: StageTemplate[] };

/* ---------- chuẩn hoá dữ liệu từ DB / form (thiếu hoặc sai thì lấy mặc định) ---------- */
type Obj = Record<string, unknown>;
const obj = (v: unknown): Obj => (v && typeof v === "object" && !Array.isArray(v) ? (v as Obj) : {});
const num = (v: unknown, min: number, max: number, def: number) => {
  const n = typeof v === "number" ? v : typeof v === "string" && v !== "" ? Number(v) : NaN;
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : def;
};
const bool = (v: unknown, def: boolean) => (typeof v === "boolean" ? v : def);
const pick = <T extends string>(v: unknown, opts: Record<T, unknown> | readonly T[], def: T): T => {
  const keys = (Array.isArray(opts) ? opts : Object.keys(opts)) as T[];
  return keys.includes(v as T) ? (v as T) : def;
};

export function normalizeConfig(raw: unknown): StageConfig {
  const r = obj(raw);
  const d = DEFAULT_CONFIG;
  const jar = obj(r.jar);
  const bg = obj(r.bg);
  const title = obj(r.title);
  const text = obj(r.text);
  const pt = obj(r.particles);
  return {
    duration: num(r.duration, 2, 20, d.duration),
    jar: {
      enter: pick(jar.enter, JAR_MOVES, d.jar.enter),
      exit: pick(jar.exit, JAR_MOVES, d.jar.exit),
      speed: num(jar.speed, 0.4, 2.5, d.jar.speed),
      bounce: num(jar.bounce, 0, 1, d.jar.bounce),
      size: num(jar.size, 0.6, 1.3, d.jar.size),
      float: bool(jar.float, d.jar.float),
      tilt: num(jar.tilt, 0, 2, d.jar.tilt),
      shadow: bool(jar.shadow, d.jar.shadow),
    },
    bg: {
      style: pick(bg.style, BG_STYLES, d.bg.style),
      vignette: num(bg.vignette, 0, 1, d.bg.vignette),
      fade: num(bg.fade, 0.1, 2.5, d.bg.fade),
      ring: bool(bg.ring, d.bg.ring),
      smoke: bool(bg.smoke, d.bg.smoke),
    },
    title: {
      show: bool(title.show, d.title.show),
      source: pick(title.source, TITLE_SOURCES, d.title.source),
      effect: pick(title.effect, TITLE_EFFECTS, d.title.effect),
      look: pick(title.look, ["outline", "solid"] as const, d.title.look),
      size: num(title.size, 0.4, 1.2, d.title.size),
      uppercase: bool(title.uppercase, d.title.uppercase),
      parallax: num(title.parallax, 0, 2, d.title.parallax),
    },
    text: {
      effect: pick(text.effect, TEXT_EFFECTS, d.text.effect),
      delay: num(text.delay, 0, 1.5, d.text.delay),
      stagger: num(text.stagger, 0, 0.3, d.text.stagger),
    },
    particles: {
      count: Math.round(num(pt.count, 0, 6, d.particles.count)),
      enter: pick(pt.enter, PARTICLE_EFFECTS, d.particles.enter),
      size: num(pt.size, 0.5, 1.6, d.particles.size),
      parallax: num(pt.parallax, 0, 2, d.particles.parallax),
      drift: bool(pt.drift, d.particles.drift),
    },
  };
}

/** Hàng stage_settings (snake_case) → StageSettings */
export function normalizeSettings(row: unknown): StageSettings {
  const r = obj(row);
  const d = DEFAULT_SETTINGS;
  return {
    layout: pick(r.layout, LAYOUTS, d.layout),
    defaultTemplateId: typeof r.default_template_id === "string" ? r.default_template_id : null,
    mode: pick(r.mode, ["per_product", "all"] as const, d.mode),
    source: pick(r.source, ["all", "featured"] as const, d.source),
    autoplay: bool(r.autoplay, d.autoplay),
    pauseOnHover: bool(r.pause_on_hover, d.pauseOnHover),
    showThumbs: bool(r.show_thumbs, d.showThumbs),
    showCounter: bool(r.show_counter, d.showCounter),
    showArrows: bool(r.show_arrows, d.showArrows),
    eyebrow: typeof r.eyebrow === "string" && r.eyebrow.trim() ? r.eyebrow.trim() : d.eyebrow,
    marquee: r.marquee == null ? d.marquee : normalizeMarquee(r.marquee),
    shelf: r.shelf == null ? d.shelf : normalizeShelf(r.shelf),
    home: r.home == null ? d.home : normalizeHome(r.home),
    contact: r.contact == null ? d.contact : normalizeContact(r.contact),
  };
}

/** Sản phẩm nào lên banner: "featured" mà chưa đánh dấu sản phẩm nào thì vẫn hiện tất cả. */
export function stageProducts(products: Product[], settings: StageSettings): Product[] {
  if (settings.source !== "featured") return products;
  const f = products.filter((p) => p.isFeatured);
  return f.length ? f : products;
}

/** Cấu hình hiệu ứng cho từng sản phẩm (theo slug). */
export function resolveConfigs(products: Product[], { settings, templates }: StageData): Record<string, StageConfig> {
  const byId = new Map(templates.map((t) => [t.id, t.config]));
  const fallback = (settings.defaultTemplateId && byId.get(settings.defaultTemplateId)) || templates[0]?.config || DEFAULT_CONFIG;
  const out: Record<string, StageConfig> = {};
  for (const p of products) {
    out[p.slug] =
      settings.mode === "all" ? fallback : (p.stageTemplateId && byId.get(p.stageTemplateId)) || fallback;
  }
  return out;
}

/** Chữ nền khổng lồ của một sản phẩm theo mẫu */
export function stageWord(p: Pick<Product, "name" | "flavor" | "stageWord">, cfg: StageConfig["title"]): string {
  const short = p.name.split(" ").slice(0, 2).join(" ");
  const text =
    cfg.source === "name"
      ? p.name
      : cfg.source === "flavor"
        ? p.flavor || short
        : cfg.source === "custom"
          ? p.stageWord?.trim() || short
          : short;
  return cfg.uppercase ? text.toLocaleUpperCase("vi") : text;
}

/** Nền theo kiểu đã chọn */
export function stageBackground(cfg: StageConfig, accent: string, deep: string, focusX = 68): string {
  const v = cfg.bg.vignette;
  const vig = v > 0 ? `radial-gradient(transparent 40%, rgba(0,0,0,${v.toFixed(2)}) 100%), ` : "";
  switch (cfg.bg.style) {
    case "spotlight":
      return `${vig}radial-gradient(45% 60% at ${focusX}% 45%, ${accent} 0%, ${deep} 60%, #0c0806 100%)`;
    case "linear":
      return `${vig}linear-gradient(135deg, #0c0806 0%, ${deep} 40%, ${accent} 100%)`;
    case "duo":
      return focusX < 50
        ? `${vig}linear-gradient(270deg, #0c0806 0%, #0c0806 38%, ${deep} 62%, ${accent} 100%)`
        : focusX === 50
          ? `${vig}linear-gradient(180deg, #0c0806 0%, ${deep} 35%, ${accent} 70%, ${deep} 100%)`
          : `${vig}linear-gradient(90deg, #0c0806 0%, #0c0806 38%, ${deep} 62%, ${accent} 100%)`;
    case "solid":
      return `${vig}${deep}`;
    default:
      return `${vig}radial-gradient(120% 90% at ${focusX}% 45%, ${accent} 0%, ${deep} 48%, #0c0806 100%)`;
  }
}

/** Tin nhắn trang admin gửi cho khung xem trước (iframe) */
export type PreviewMessage = {
  type: "stage-preview";
  /** chỉ hiện các sản phẩm này (theo thứ tự) */
  slugs?: string[];
  /** áp một mẫu cho mọi sản phẩm trong khung */
  config?: StageConfig;
  settings?: Partial<StageSettings>;
  templates?: StageTemplate[];
  overrides?: Record<string, Partial<Pick<Product, "accent" | "accentDeep" | "particles" | "stageTemplateId" | "stageWord">>>;
  replay?: number;
};
