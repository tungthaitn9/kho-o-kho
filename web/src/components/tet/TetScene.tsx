"use client";

import { AnimatePresence, motion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Goat, type GoatPose } from "./Goat";
import { Horse, type HorsePose } from "./Horse";

/** Mùng 1 Tết Đinh Mùi */
export const TET_DAY = new Date("2027-02-06T00:00:00+07:00");

/**
 * Các cảnh nối nhau:
 * horse-in (ngựa phi vào) → rear (chồm lên chào) → farewell (pháo hoa, chữ chúc) →
 * swap (ngựa phi đi, dê nhảy vào) → goat (dê đứng ngậm lì xì, chờ bấm) → leave (dê nhảy đi, tắt)
 */
export type Phase = "horse-in" | "rear" | "farewell" | "swap" | "goat" | "leave";

/** Câu chúc trong bao lì xì: mỗi lần mở bốc ngẫu nhiên một câu, không trùng câu lần trước. */
const WISHES = [
  // sức khoẻ & bình an
  "Chúc bạn năm mới thân khoẻ, tâm an, ngủ ngon mỗi tối và thức dậy với nụ cười.",
  "Một năm bình an từ những điều nhỏ nhất: đi đâu cũng thuận, về nhà luôn ấm.",
  "Sức khoẻ là lộc lớn nhất. Chúc bạn dồi dào cả năm, để còn đi khắp nơi mình muốn.",
  "Chúc ba mẹ bạn mạnh khoẻ, sống lâu, để Tết nào cũng được quây quần bên nhau.",
  // gia đình & yêu thương
  "Chúc nhà bạn năm nay đông vui, mâm cơm tối nào cũng đủ người, đủ chuyện để kể.",
  "Chúc bạn có thêm thời gian cho người thương, vì đó là thứ quý nhất không mua được.",
  "Năm mới, chúc những người bạn yêu luôn ở gần, những người bạn nhớ sớm gặp lại.",
  "Chúc bạn một mái nhà luôn sáng đèn, có người chờ cơm và có tiếng cười trẻ nhỏ.",
  "Chúc bạn đang xa nhà sớm có chuyến xe về quê, ôm thật chặt người thân mình.",
  // công việc & tài lộc
  "Năm Mùi vững chãi: việc gì bắt tay vào cũng tới nơi tới chốn, tiền vào đều như nước.",
  "Chúc bạn làm việc mình thích, được trả xứng đáng, và có đồng nghiệp tử tế bên cạnh.",
  "Chúc việc buôn bán của bạn đông khách, chắc lời, khách cũ quay lại, khách mới tìm tới.",
  "Chúc bạn năm nay tăng lương, thưởng to, và có đủ tiền cho những chuyến đi mơ ước.",
  "Tiền bạc đủ đầy để không phải lo, rảnh rang đủ để biết tận hưởng. Chúc bạn có cả hai!",
  "Chúc kế hoạch còn dang dở năm cũ, năm nay đều thành sự thật.",
  // học hành & phát triển
  "Chúc bạn năm mới học được điều hay, gặp được người giỏi và mạnh dạn thử điều mới.",
  "Chúc các bạn nhỏ trong nhà học giỏi, ngoan ngoãn, lớn nhanh như cây xuân.",
  "Chúc bạn kiên nhẫn như chú dê leo núi: chậm mà chắc, bước nào cũng vững.",
  "Năm mới, chúc bạn dám mơ lớn hơn một chút và tin vào bản thân nhiều hơn một chút.",
  // niềm vui & tâm thế
  "Chúc bạn một năm ít lo âu, nhiều thảnh thơi, chuyện gì khó cũng có cách gỡ.",
  "Chúc bạn giữ được lòng tốt, gặp được người tốt, và được đối xử tử tế mỗi ngày.",
  "Mong năm mới của bạn có nhiều buổi sáng đẹp trời, nhiều cuộc hẹn vui và nhiều bữa ngon.",
  "Chúc bạn biết ơn những điều đã qua và háo hức với những điều sắp tới.",
  "Chúc bạn đủ bận để không buồn chán, đủ rảnh để không mệt mỏi.",
  "Năm cũ có gì chưa vui, để lại hết sau giao thừa. Năm mới, mình bắt đầu lại thật nhẹ nhàng.",
  // truyền thống
  "An khang thịnh vượng, vạn sự như ý, mã đáo thành công, dương khai thái bình!",
  "Tấn tài tấn lộc tấn bình an, gia đình sum họp, phúc lộc đầy nhà.",
  "Xuân Đinh Mùi phát tài phát lộc, cung chúc tân xuân, vạn sự hanh thông.",
  // vui vẻ, hợp với nhà Khờ
  "Chúc bạn Tết này ăn ngon, ngủ kỹ, lì xì dày, và không ai hỏi \"bao giờ cưới\".",
  "Chúc bạn năm mới mặn mà như khô, đậm đà như sa tế, và ngọt ngào như mứt Tết.",
  "Chúc bạn năm nay cứ mở hũ là có lộc, mở cửa là có tin vui.",
  "Chúc đĩa mồi ngày Tết của bạn luôn đầy và câu chuyện bên bàn luôn rôm rả.",
];


const LAST_WISH = "tet-last-wish";

/** Số giả ngẫu nhiên cố định theo chỉ số (để vẽ hoa mai không đổi giữa các lần render) */
const rnd = (i: number, salt = 1) => {
  const x = Math.sin(i * 12.9898 * salt + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

function Blossom({ size, color }: { size: number; color: string }) {
  return (
    <svg viewBox="0 0 40 40" width={size} height={size} aria-hidden>
      {[0, 72, 144, 216, 288].map((r) => (
        <ellipse key={r} cx="20" cy="10" rx="7.5" ry="10" fill={color} transform={`rotate(${r} 20 20)`} />
      ))}
      <circle cx="20" cy="20" r="5" fill="#e07a1f" />
      {[0, 60, 120, 180, 240, 300].map((r) => (
        <circle key={r} cx="20" cy="13" r="1.3" fill="#c0392b" transform={`rotate(${r} 20 20)`} />
      ))}
    </svg>
  );
}

/**
 * Hoa mai/đào rơi. Chạy bằng Web Animations API với giá trị cụ thể (không dùng biến CSS)
 * để trình duyệt giao hẳn cho GPU — không phải tính lại style mỗi khung hình.
 */
function Petals() {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const anims: Animation[] = [];
    const few = matchMedia("(max-width: 767px)").matches; // điện thoại: ít hoa hơn cho nhẹ máy
    el.querySelectorAll<HTMLElement>("[data-petal]").forEach((p) => {
      const i = Number(p.dataset.petal);
      if (few && i % 2) {
        p.style.display = "none";
        return;
      }
      const dur = (8 + rnd(i, 7) * 6) * 1000;
      const drift = Math.round((rnd(i, 9) - 0.3) * 160);
      const spin = Math.round((rnd(i, 11) > 0.5 ? 1 : -1) * (300 + rnd(i, 13) * 400));
      const delay = -rnd(i, 3) * 10_000;
      anims.push(
        p.animate(
          [{ transform: "translate3d(0, -12vh, 0) rotate(0deg)" }, { transform: `translate3d(${drift}px, 112vh, 0) rotate(${spin}deg)` }],
          { duration: dur, delay, iterations: Infinity, easing: "linear" },
        ),
      );
      const sway = p.firstElementChild;
      if (sway)
        anims.push(
          sway.animate([{ transform: "translate3d(0, 0, 0)" }, { transform: "translate3d(28px, 0, 0)" }], {
            duration: dur / 6,
            delay,
            iterations: Infinity,
            direction: "alternate",
            easing: "ease-in-out",
          }),
        );
    });
    return () => anims.forEach((x) => x.cancel());
  }, []);

  return (
    <div ref={box} aria-hidden className="absolute inset-0 overflow-hidden">
      {Array.from({ length: 18 }, (_, i) => {
        const peach = i % 4 === 0; // xen vài bông đào hồng giữa hoa mai vàng
        return (
          <span
            key={i}
            data-petal={i}
            className="absolute top-0 will-change-transform"
            style={{ left: `${rnd(i) * 100}%`, opacity: 0.75 + rnd(i, 5) * 0.25, transform: "translate3d(0, -12vh, 0)" }}
          >
            <span className="block">
              <Blossom size={12 + Math.round(rnd(i, 17) * 14)} color={peach ? "#ffb3c1" : "#ffd23f"} />
            </span>
          </span>
        );
      })}
    </div>
  );
}

function Lantern({ side, delay }: { side: "left" | "right"; delay: number }) {
  return (
    <motion.div
      aria-hidden
      className={`absolute top-0 ${side === "left" ? "left-[4%] md:left-[7%]" : "right-[4%] md:right-[7%]"}`}
      initial={{ y: -260 }}
      animate={{ y: 0 }}
      exit={{ y: -260, transition: { duration: 0.5, ease: "easeIn" } }}
      transition={{ type: "spring", stiffness: 70, damping: 9, delay }}
    >
      <div className="tet-lantern" style={{ animationDelay: `${-delay * 3}s` }}>
        <svg viewBox="0 0 80 190" className="h-36 w-auto md:h-48">
          <line x1="40" y1="0" x2="40" y2="70" stroke="#ffd166" strokeWidth="2" />
          <rect x="28" y="66" width="24" height="10" rx="2" fill="#ffd166" />
          <ellipse cx="40" cy="112" rx="34" ry="38" fill="#d62828" />
          <ellipse cx="40" cy="112" rx="22" ry="38" fill="none" stroke="#a4161a" strokeWidth="2" />
          <ellipse cx="40" cy="112" rx="8" ry="38" fill="none" stroke="#a4161a" strokeWidth="2" />
          <ellipse cx="30" cy="96" rx="8" ry="14" fill="#ff6b6b" opacity="0.45" />
          <text x="40" y="121" textAnchor="middle" fontSize="24" fontWeight="800" fill="#ffd166" fontFamily="serif">
            Lộc
          </text>
          <rect x="28" y="148" width="24" height="9" rx="2" fill="#ffd166" />
          <path d="M34 157 L32 186 M40 157 L40 188 M46 157 L48 186" stroke="#ffd166" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </div>
    </motion.div>
  );
}

/** Một chùm pháo hoa nổ tại (x%, y%) — toàn bộ bằng CSS keyframes (chỉ transform/opacity, chạy trên GPU) */
function Burst({ x, y, delay, hue }: { x: number; y: number; delay: number; hue: string[] }) {
  const n = 18;
  const box = useRef<HTMLDivElement>(null);
  // hạt pháo: Web Animations API với toạ độ cụ thể để chạy trên GPU
  useEffect(() => {
    const anims: Animation[] = [];
    const few = matchMedia("(max-width: 767px)").matches;
    box.current?.querySelectorAll<HTMLElement>("[data-spark]").forEach((el) => {
      const i = Number(el.dataset.spark);
      if (few && i % 3 === 2) {
        el.style.display = "none";
        return;
      }
      const a = (i / n) * Math.PI * 2;
      const r = 70 + (i % 3) * 22;
      const [x1, y1] = [Math.round(Math.cos(a) * r), Math.round(Math.sin(a) * r)];
      const [x2, y2] = [Math.round(Math.cos(a) * r * 1.1), Math.round(Math.sin(a) * r + 46)];
      anims.push(
        el.animate(
          [
            { transform: "translate3d(0, 0, 0) scale(0.6)", opacity: 0 },
            { transform: `translate3d(${x1}px, ${y1}px, 0) scale(1)`, opacity: 1, offset: 0.45 },
            { transform: `translate3d(${x2}px, ${y2}px, 0) scale(0.2)`, opacity: 0 },
          ],
          { duration: 1500, delay: (delay + 0.68) * 1000, easing: "cubic-bezier(0.15, 0.7, 0.4, 1)", fill: "both" },
        ),
      );
    });
    return () => anims.forEach((x) => x.cancel());
  }, [delay]);
  return (
    <div ref={box} aria-hidden className="absolute" style={{ left: `${x}%`, top: `${y}%` }}>
      {/* vệt pháo bay lên */}
      <span
        className="tet-rocket absolute -left-0.5 size-1 rounded-full bg-[#ffe9a8] shadow-[0_0_8px_#ffd166]"
        style={{ animationDelay: `${delay}s` }}
      />
      <span
        className="tet-flash absolute -left-10 -top-10 size-20 rounded-full"
        style={{ background: `radial-gradient(circle, ${hue[0]}cc, transparent 65%)`, animationDelay: `${delay + 0.65}s` }}
      />
      {Array.from({ length: n }, (_, i) => {
        const c = hue[i % hue.length];
        return (
          <span
            key={i}
            data-spark={i}
            className="absolute -left-1 -top-1 size-2 rounded-full opacity-0"
            style={{ background: c, boxShadow: `0 0 10px ${c}` }}
          />
        );
      })}
    </div>
  );
}

function Bubble({ children, side = "left" }: { children: React.ReactNode; side?: "left" | "right" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.8 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -6, scale: 0.9 }}
      transition={{ type: "spring", stiffness: 420, damping: 22 }}
      className={`absolute bottom-full mb-2 w-max max-w-[15rem] rounded-2xl bg-cream px-3.5 py-2 text-center text-sm font-semibold leading-snug text-ink shadow-[0_10px_30px_-8px_rgb(0_0_0/0.6)] ${side === "left" ? "left-1/2 -translate-x-1/3" : "right-0"}`}
    >
      {children}
      <span className="absolute -bottom-1.5 left-1/3 size-3 rotate-45 bg-cream" />
    </motion.div>
  );
}

/** Bao lì xì mở ra: lời chúc ngẫu nhiên + đếm ngược tới Tết */
function LuckyEnvelope({ onClose, onNever }: { onClose: () => void; onNever: () => void }) {
  const [opened, setOpened] = useState(false);
  const [wish, setWish] = useState(WISHES[0]);
  const [days, setDays] = useState<number | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      // bốc một câu, tránh trùng câu vừa nhận lần trước
      let last = -1;
      try {
        last = Number(localStorage.getItem(LAST_WISH) ?? -1);
      } catch {}
      let i = Math.floor(Math.random() * WISHES.length);
      if (i === last) i = (i + 1 + Math.floor(Math.random() * (WISHES.length - 1))) % WISHES.length;
      try {
        localStorage.setItem(LAST_WISH, String(i));
      } catch {}
      setWish(WISHES[i]);
      setDays(Math.ceil((TET_DAY.getTime() - Date.now()) / 86_400_000));
      setOpened(true);
    }, 650);
    return () => clearTimeout(t);
  }, []);

  return (
    <motion.div
      data-tet-ui
      className="pointer-events-auto fixed inset-0 z-[80] grid place-items-center bg-black/70 p-5"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={(e) => e.target === e.currentTarget && onClose()}
      role="dialog"
      aria-modal="true"
      aria-label="Lì xì đầu năm"
    >
      <motion.div
        className="relative w-full max-w-[19rem]"
        initial={{ y: 120, rotate: -8, scale: 0.6 }}
        animate={{ y: 0, rotate: 0, scale: 1 }}
        transition={{ type: "spring", stiffness: 220, damping: 16 }}
      >
        {/* thiệp chúc trượt lên khỏi bao */}
        <motion.div
          className="absolute inset-x-4 top-40 z-0 rounded-2xl bg-[#fff8e7] px-5 pb-6 pt-5 text-center text-ink shadow-xl"
          initial={{ y: 0 }}
          animate={{ y: opened ? -152 : 0 }}
          transition={{ type: "spring", stiffness: 160, damping: 18 }}
        >
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#c1121f]">Lộc đầu năm</p>
          <p className="mt-2 font-display text-[15px] font-extrabold leading-snug">{wish}</p>
        </motion.div>

        {/* bao lì xì */}
        <div className="relative z-10 mt-36 overflow-hidden rounded-3xl bg-gradient-to-b from-[#e63946] to-[#a4161a] px-6 pb-7 pt-16 text-center shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)] ring-2 ring-[#ffd166]/70">
          <motion.div
            aria-hidden
            className="absolute inset-x-0 top-0 h-24 origin-top bg-gradient-to-b from-[#c1121f] to-[#d62828]"
            style={{ clipPath: "polygon(0 0, 100% 0, 100% 40%, 50% 100%, 0 40%)" }}
            animate={{ rotateX: opened ? 180 : 0 }}
            transition={{ duration: 0.5 }}
          />
          <div className="absolute left-1/2 top-14 grid size-16 -translate-x-1/2 place-items-center rounded-full bg-[#ffd166] font-serif text-2xl font-black text-[#a4161a] shadow-lg ring-4 ring-[#ffd166]/40">
            福
          </div>
          <p className="relative mt-14 font-display text-2xl font-extrabold text-[#ffe9a8]">Xuân Đinh Mùi</p>
          <p className="relative mt-1 text-sm text-[#ffe9a8]/80">Khờ Ô Khô chúc bạn năm mới phát tài</p>
          {days !== null && (
            <p className="relative mx-auto mt-3 w-max rounded-full bg-black/20 px-3 py-1 text-xs font-semibold text-[#ffd166] ring-1 ring-[#ffd166]/30">
              {days > 0 ? `Còn ${days} ngày nữa là Tết` : "Chúc mừng năm mới!"}
            </p>
          )}
          <div className="relative mt-5 grid gap-2">
            <Link
              href="/san-pham/hop-qua-tet-dac-san-kho"
              onClick={onClose}
              className="grid h-11 place-items-center rounded-full bg-[#ffd166] font-semibold text-[#7a1010] transition hover:brightness-110"
            >
              Xem hộp quà Tết →
            </Link>
            <button type="button" onClick={onClose} className="h-10 rounded-full text-sm font-semibold text-[#ffe9a8] ring-1 ring-[#ffe9a8]/40 hover:bg-white/10">
              Cảm ơn, đóng lại
            </button>
          </div>
          <button type="button" onClick={onNever} className="relative mt-3 text-[11px] text-[#ffe9a8]/60 underline-offset-2 hover:underline">
            Không tự hiện hiệu ứng nữa
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

/**
 * Màn diễn Tết: chạy hết các cảnh rồi gọi onDone. `phase` do component cha giữ để còn
 * cho dê "rời sân" khi khách thao tác lại.
 */
export function TetScene({
  phase,
  setPhase,
  onDone,
  onNever,
  afterTet,
}: {
  phase: Phase;
  setPhase: (p: Phase) => void;
  onDone: () => void;
  onNever: () => void;
  /** đã qua mùng 1 Tết chưa (đổi lời thoại) */
  afterTet: boolean;
}) {
  const [envelope, setEnvelope] = useState(false);

  // lịch các cảnh
  // báo cho trang bên dưới tạm dừng chuyển động (banner, dải chữ…) trong lúc diễn
  useEffect(() => {
    const root = document.documentElement;
    root.dataset.tetPlaying = "1";
    return () => {
      delete root.dataset.tetPlaying;
    };
  }, []);

  useEffect(() => {
    const next: Partial<Record<Phase, [Phase, number]>> = {
      "horse-in": ["rear", 2600],
      rear: ["farewell", 1700],
      farewell: ["swap", 3000],
      swap: ["goat", 3300],
      goat: ["leave", 22000],
    };
    const step = next[phase];
    if (phase === "leave") {
      const t = setTimeout(onDone, 1800);
      return () => clearTimeout(t);
    }
    if (!step || envelope) return;
    const t = setTimeout(() => setPhase(step[0]), step[1]);
    return () => clearTimeout(t);
  }, [phase, envelope, setPhase, onDone]);

  const horsePose: HorsePose = phase === "rear" ? "rear" : phase === "farewell" ? "stand" : "run";
  const goatPose: GoatPose = phase === "goat" ? "idle" : "hop";
  const showHorse = phase === "horse-in" || phase === "rear" || phase === "farewell" || phase === "swap";
  const showGoat = phase === "swap" || phase === "goat" || phase === "leave";
  const festive = phase !== "leave";

  return (
    <div aria-hidden={!showGoat} className="pointer-events-none fixed inset-0 z-[55] overflow-hidden">
      {/* sân khấu: phủ tối trang, ấm đỏ phía dưới, để con vật và chữ chúc nổi bật */}
      <motion.div
        className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_35%,rgb(70_10_8/0.68),rgb(12_5_3/0.86)_70%)]"
        initial={{ opacity: 0 }}
        animate={{ opacity: festive ? 1 : 0 }}
        transition={{ duration: 0.9 }}
      />
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#9d0208]/60 via-[#c1121f]/15 to-transparent"
        initial={{ opacity: 0 }}
        animate={{ opacity: festive ? 1 : 0 }}
        transition={{ duration: 1 }}
      />

      <motion.div initial={{ opacity: 0 }} animate={{ opacity: festive ? 1 : 0 }} transition={{ duration: 1.2 }}>
        <Petals />
      </motion.div>

      <AnimatePresence>
        {festive && <Lantern key="l" side="left" delay={0.2} />}
        {festive && <Lantern key="r" side="right" delay={0.45} />}
      </AnimatePresence>

      {/* pháo hoa + chữ chúc */}
      <AnimatePresence>
        {(phase === "farewell" || phase === "swap") && (
          <motion.div key="fw" className="absolute inset-0" exit={{ opacity: 0, transition: { duration: 0.6 } }}>
            <Burst x={22} y={24} delay={0} hue={["#ffd166", "#ff5d5d", "#fff1c1"]} />
            <Burst x={76} y={20} delay={0.45} hue={["#ff9f1c", "#ffd166", "#ffb3c1"]} />
            <Burst x={50} y={14} delay={0.9} hue={["#ff5d5d", "#ffe9a8", "#ffd166"]} />
            <Burst x={34} y={36} delay={1.5} hue={["#ffd166", "#ffb3c1", "#fff"]} />
            <Burst x={66} y={38} delay={1.9} hue={["#ff9f1c", "#fff1c1", "#ff5d5d"]} />
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {(phase === "farewell" || phase === "swap" || phase === "goat") && (
          <motion.div
            key="title"
            className="absolute inset-x-0 top-[26%] px-4 text-center md:top-[22%]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1, y: phase === "goat" ? -30 : 0, scale: phase === "goat" ? 0.85 : 1 }}
            exit={{ opacity: 0, y: -30, transition: { duration: 0.5 } }}
            transition={{ type: "spring", stiffness: 120, damping: 16 }}
          >
            <motion.p
              className="text-sm font-semibold uppercase tracking-[0.3em] text-[#ffe9a8] [text-shadow:0_2px_10px_rgb(0_0_0/0.7)] md:text-base"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              {afterTet ? "Chúc mừng năm mới" : "Tạm biệt Bính Ngọ 2026"}
            </motion.p>
            <p className="mt-1 whitespace-nowrap font-display text-[2.6rem] font-black leading-none sm:text-5xl md:text-7xl">
              {"Xuân Đinh Mùi".split("").map((ch, i) => (
                <motion.span
                  key={i}
                  className="tet-gold-text inline-block"
                  initial={{ opacity: 0, y: 40, scale: 0.4, rotate: -12 }}
                  animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 380, damping: 14, delay: 0.45 + i * 0.06 }}
                >
                  {ch === " " ? " " : ch}
                </motion.span>
              ))}
            </p>
            <motion.p
              className="tet-gold-text mt-1 font-display text-3xl font-black md:text-5xl"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ type: "spring", stiffness: 260, damping: 12, delay: 1.3 }}
            >
              2027
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* mặt đất: ngựa và dê chạy dọc đáy màn hình */}
      <div className="absolute inset-x-0 bottom-24 h-0 md:bottom-8">
        {showHorse && (
          <motion.div
            className="absolute bottom-0 left-1/2 -ml-[85px] w-[170px] md:-ml-[130px] md:w-[260px]"
            initial={{ x: "-75vw" }}
            animate={{ x: phase === "swap" ? "75vw" : "0vw" }}
            transition={
              phase === "swap"
                ? { duration: 1.5, ease: [0.45, 0, 0.85, 0.7] }
                : { duration: 2.6, ease: [0.2, 0.7, 0.35, 1] }
            }
          >
            <AnimatePresence>
              {phase === "rear" && <Bubble key="b">{afterTet ? "Hí hí! Năm Ngọ qua rồi, chào nhé!" : "Hí hí! Năm Ngọ sắp qua rồi đó!"}</Bubble>}
            </AnimatePresence>
            {/* bụi + kim tuyến sau vó */}
            {horsePose === "run" && (
              <div aria-hidden className="absolute bottom-1 left-[22%]">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="tet-puff absolute size-4 rounded-full bg-[#e9d5b5]/70"
                    style={{ animationDelay: `${-i * 0.23}s`, left: i * 8 }}
                  />
                ))}
                {[0, 1].map((i) => (
                  <span
                    key={`g${i}`}
                    className="tet-puff absolute size-1.5 rounded-full bg-[#ffd166] shadow-[0_0_6px_#ffd166]"
                    style={{ animationDelay: `${-i * 0.35 - 0.1}s`, top: -10 - i * 6 }}
                  />
                ))}
              </div>
            )}
            <Horse pose={horsePose} className="h-auto w-full" />
          </motion.div>
        )}

        {showGoat && (
          <motion.div
            data-tet-ui
            className={`absolute bottom-0 left-1/2 -ml-[75px] w-[150px] md:-ml-[105px] md:w-[210px] ${phase === "goat" ? "pointer-events-auto cursor-pointer" : ""}`}
            initial={{ x: "-75vw" }}
            animate={{ x: phase === "leave" ? "-75vw" : "0vw", scaleX: phase === "leave" ? -1 : 1 }}
            transition={
              phase === "leave"
                ? { x: { duration: 1.6, ease: [0.5, 0, 0.9, 0.6] }, scaleX: { duration: 0.2 } }
                : { duration: 2.4, ease: [0.25, 0.6, 0.4, 1], delay: 0.9 }
            }
            onClick={() => phase === "goat" && setEnvelope(true)}
            whileHover={phase === "goat" ? { scale: 1.06 } : undefined}
            role={phase === "goat" ? "button" : undefined}
            aria-label={phase === "goat" ? "Bấm để nhận lì xì" : undefined}
          >
            <AnimatePresence>
              {phase === "goat" && !envelope && (
                <Bubble key="g">
                  Be he! Bấm vào mình
                  <br />
                  để nhận lì xì nè 🧧
                </Bubble>
              )}
            </AnimatePresence>
            {phase === "goat" && (
              <motion.span
                aria-hidden
                className="absolute -inset-4 -z-10 rounded-full bg-[radial-gradient(circle,rgb(255_209_102/0.45),transparent_65%)]"
                animate={{ scale: [0.9, 1.1, 0.9], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
            )}
            <Goat pose={goatPose} className="h-auto w-full" />
          </motion.div>
        )}
      </div>

      {/* nút tắt */}
      {phase !== "leave" && (
        <motion.button
          data-tet-ui
          type="button"
          onClick={() => setPhase("leave")}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="pointer-events-auto absolute left-1/2 top-4 -translate-x-1/2 rounded-full bg-black/45 px-3.5 py-1.5 text-xs font-semibold text-cream ring-1 ring-white/15 backdrop-blur hover:bg-black/60"
        >
          Bỏ qua ✕
        </motion.button>
      )}

      <AnimatePresence>
        {envelope && (
          <LuckyEnvelope
            key="env"
            onClose={() => {
              setEnvelope(false);
              setPhase("leave");
            }}
            onNever={() => {
              setEnvelope(false);
              onNever();
              setPhase("leave");
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
