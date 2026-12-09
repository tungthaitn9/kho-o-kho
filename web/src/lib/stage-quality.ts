/**
 * Giữ banner luôn mượt (60fps): đo thời gian từng khung hình lúc chuyển cảnh,
 * máy không theo kịp thì tự hạ mức hiệu ứng. Mức được nhớ trong phiên (sessionStorage).
 *
 * 0 = đầy đủ · 1 = nhẹ (bỏ khói, hạt trôi, chữ chạy từng ký tự, tối đa 3 hạt)
 * 2 = tối thiểu (thêm: bỏ hạt bay, vòng sáng, nghiêng/lơ lửng hũ)
 */
import type { StageConfig } from "./stage";

export type Quality = 0 | 1 | 2;
const KEY = "stage-quality";
const listeners = new Set<() => void>();
let current: Quality | null = null;

function initial(): Quality {
  try {
    const saved = sessionStorage.getItem(KEY);
    if (saved === "0" || saved === "1" || saved === "2") return Number(saved) as Quality;
  } catch {}
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } };
  // máy ít nhân / ít RAM / bật tiết kiệm dữ liệu → bắt đầu ở mức nhẹ
  if (nav.connection?.saveData) return 1;
  if ((nav.hardwareConcurrency ?? 8) <= 4 || (nav.deviceMemory ?? 8) <= 4) return 1;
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
    if (q >= 2) return;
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

/**
 * Bộ canh FPS: gọi tick(delta) mỗi khung hình, markScene() khi vừa chuyển cảnh.
 * Bỏ qua 2 khung đầu sau khi chuyển (khung dựng cảnh mới), xét 1,2 giây sau đó.
 * Hai lần chuyển cảnh liên tiếp có >8% khung chậm (>25ms = rớt khung ở màn 60Hz) → hạ một mức.
 * (Đo trên Mac thật: mọi bố cục/mẫu ở mức đầy đủ chỉ 1–3% khung chậm, nên máy khoẻ không bị hạ.)
 */
export function createFrameGuard() {
  let until = 0;
  let skip = 0;
  let frames = 0;
  let slow = 0;
  let badStreak = 0;
  let mounted = false;
  return {
    markScene(now: number) {
      // lần đầu là lúc trang vừa tải (luôn nặng) — không tính
      if (!mounted) {
        mounted = true;
        return;
      }
      until = now + 1200;
      skip = 2;
      frames = 0;
      slow = 0;
    },
    tick(now: number, delta: number) {
      if (now > until) {
        if (frames >= 20) {
          badStreak = slow / frames > 0.08 ? badStreak + 1 : 0;
          if (badStreak >= 2) {
            badStreak = 0;
            qualityStore.downgrade();
          }
          frames = 0;
        }
        return;
      }
      if (skip > 0) {
        skip--;
        return;
      }
      if (delta > 250) return; // tab vừa quay lại, không tính
      frames++;
      if (delta > 25) slow++;
    },
  };
}
