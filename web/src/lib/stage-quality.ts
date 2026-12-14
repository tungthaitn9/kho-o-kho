/**
 * Mức hiệu ứng của banner. Mặc định luôn đầy đủ; chỉ nhẹ đi khi khách bật "tiết kiệm dữ liệu".
 * (Trước đây có bộ đo FPS tự hạ mức, nhưng nó hay tắt hiệu ứng oan khi máy bận việc khác — đã bỏ.)
 *
 * 0 = đầy đủ · 1 = nhẹ (bỏ khói, hạt trôi, chữ chạy từng ký tự, tối đa 3 hạt)
 * 2 = tối thiểu (thêm: bỏ hạt bay, vòng sáng, nghiêng/lơ lửng hũ)
 */
import type { StageConfig } from "./stage";

export type Quality = 0 | 1 | 2;
const KEY = "stage-quality-v2";
const listeners = new Set<() => void>();
let current: Quality | null = null;

function initial(): Quality {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved === "0" || saved === "1" || saved === "2") return Number(saved) as Quality;
  } catch {}
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  // chỉ bật tiết kiệm dữ liệu mới bắt đầu ở mức nhẹ. Không đoán theo số nhân/RAM: iPhone, nhiều Android
  // khoẻ vẫn báo số nhỏ → trước đây bị tắt hiệu ứng oan ngay từ đầu.
  if (nav.connection?.saveData) return 1;
  return 0;
}

export const qualityStore = {
  subscribe(cb: () => void) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  },
  get(): Quality {
    if (current === null) current = initial();
    return current;
  },
  /** máy chủ luôn render mức đầy đủ; trình duyệt chỉnh sau khi hydrate */
  server: (): Quality => 0,
  downgrade() {
    const q = qualityStore.get();
    if (q >= 1) return; // tự động chỉ xuống tới mức nhẹ, không bao giờ tắt hẳn hiệu ứng
    current = (q + 1) as Quality;
    try {
      sessionStorage.setItem(KEY, String(current));
    } catch {}
    listeners.forEach((l) => l());
  },
};

/** Áp mức chất lượng lên cấu hình mẫu */
export function applyQuality(cfg: StageConfig, q: Quality): StageConfig {
  if (q === 0) return cfg;
  const perLetter = cfg.title.effect === "rise" || cfg.title.effect === "pop";
  const lite: StageConfig = {
    ...cfg,
    bg: { ...cfg.bg, smoke: false },
    title: { ...cfg.title, effect: perLetter ? "fade" : cfg.title.effect },
    particles: { ...cfg.particles, drift: false, count: Math.min(cfg.particles.count, 3) },
  };
  if (q === 1) return lite;
  return {
    ...lite,
    bg: { ...lite.bg, ring: false },
    jar: { ...lite.jar, tilt: 0, float: false },
    particles: { ...lite.particles, count: 0 },
  };
}
