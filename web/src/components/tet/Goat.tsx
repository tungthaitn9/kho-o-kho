/**
 * Dê Đinh Mùi (vẽ SVG, nhìn sang phải), ngậm bao lì xì. Chuyển động bằng CSS trong globals.css (mục "Tết"):
 *  - pose "hop": nhảy tưng tưng (co chân khi bay lên)
 *  - pose "idle": đứng nhún, vẫy đuôi, vẫy tai, chớp mắt
 */
export type GoatPose = "hop" | "idle";

const WOOL = "#f6eedd";
const WOOL_SHADE = "#e6d8bd";
const LEG = "#6b513d";

function Leg({ x, cls, far }: { x: number; cls: string; far?: boolean }) {
  return (
    <g className={`tet-gleg ${cls}`} style={{ transformOrigin: `${x}px 110px` }}>
      <rect x={x - 4} y={106} width={8} height={40} rx={4} fill={far ? "#56402f" : LEG} />
      <rect x={x - 5} y={142} width={10} height={7} rx={2} fill="#2c2018" />
    </g>
  );
}

export function Goat({ pose, className }: { pose: GoatPose; className?: string }) {
  return (
    <svg viewBox="0 0 180 160" className={`tet-goat is-${pose} overflow-visible ${className ?? ""}`} aria-hidden>
      <ellipse className="tet-shadow" cx="92" cy="152" rx="52" ry="5" fill="rgb(0 0 0 / 0.25)" />
      <g className="tet-gbody">
        <Leg x={70} cls="gleg-b" far />
        <Leg x={112} cls="gleg-f" far />

        {/* đuôi */}
        <path className="tet-gtail" style={{ transformOrigin: "50px 84px" }} d="M52 86 C42 78 38 70 42 64 C48 68 52 76 56 82 Z" fill={WOOL} />

        {/* thân lông xoăn */}
        <g>
          <circle cx="62" cy="96" r="20" fill={WOOL_SHADE} />
          <circle cx="80" cy="84" r="24" fill={WOOL} />
          <circle cx="104" cy="84" r="24" fill={WOOL} />
          <circle cx="122" cy="96" r="19" fill={WOOL} />
          <circle cx="72" cy="106" r="18" fill={WOOL} />
          <circle cx="98" cy="108" r="19" fill={WOOL} />
          <circle cx="118" cy="108" r="14" fill={WOOL_SHADE} />
          <path d="M70 80 q6 -6 12 0 M92 76 q6 -6 12 0 M84 98 q6 -6 12 0 M108 96 q5 -5 10 0" stroke="#e3d3b4" strokeWidth="2" fill="none" strokeLinecap="round" />
        </g>

        {/* vòng cổ đỏ + chuông vàng */}
        <path d="M124 74 C132 80 142 82 150 80 L151 87 C141 90 130 88 121 82 Z" fill="#d62828" />
        <circle cx="137" cy="90" r="5" fill="#ffd166" stroke="#b8860b" strokeWidth="1.2" />
        <circle cx="137" cy="92" r="1.3" fill="#7a5a10" />

        {/* đầu */}
        <g className="tet-ghead" style={{ transformOrigin: "128px 76px" }}>
          {/* sừng */}
          <path d="M133 50 C125 34 110 31 103 40 C110 37 119 42 126 54 Z" fill="#c9a27a" stroke="#a7825c" strokeWidth="1" />
          <path d="M140 48 C136 32 124 26 116 32 C124 31 131 38 134 51 Z" fill="#d8b48c" stroke="#a7825c" strokeWidth="1" />
          {/* tai */}
          <ellipse className="tet-gear" style={{ transformOrigin: "128px 62px" }} cx="120" cy="64" rx="12" ry="5.5" fill={WOOL_SHADE} transform="rotate(18 120 64)" />
          <ellipse cx="142" cy="64" rx="18" ry="16" fill={WOOL} />
          <ellipse cx="156" cy="72" rx="11" ry="9" fill="#efe1c6" />
          <ellipse cx="163" cy="69" rx="2.6" ry="2" fill="#e58f8f" />
          <path d="M156 78 q4 2.5 8 0" stroke="#7a5a44" strokeWidth="1.3" fill="none" strokeLinecap="round" />
          {/* râu */}
          <path d="M149 79 C150 88 152 95 155 99 C156 92 156 85 155 79 Z" fill="#e8dcc4" />
          {/* má hồng */}
          <ellipse cx="148" cy="71" rx="4" ry="2.6" fill="#f4a6a6" opacity="0.7" />
          <g className="tet-blink" style={{ transformOrigin: "147px 61px" }}>
            <circle cx="147" cy="61" r="3.4" fill="#2a1c12" />
            <circle cx="148.2" cy="59.8" r="1.1" fill="#fff" />
          </g>
          {/* bao lì xì ngậm ở miệng */}
          <g transform="rotate(-12 170 84)">
            <rect x="160" y="72" width="20" height="26" rx="2.5" fill="#d62828" stroke="#ffd166" strokeWidth="1.6" />
            <path d="M160 79 L170 86 L180 79" stroke="#ffd166" strokeWidth="1.4" fill="none" />
            <circle cx="170" cy="90" r="3.6" fill="#ffd166" />
          </g>
        </g>

        <Leg x={76} cls="gleg-bn" />
        <Leg x={118} cls="gleg-fn" />
      </g>
    </svg>
  );
}
