/**
 * Ngựa Bính Ngọ (vẽ SVG, nhìn sang phải). Chuyển động bằng CSS trong globals.css (mục "Tết"):
 *  - pose "run": phi nước đại (chân đánh nhịp, thân nhún, bờm và đuôi bay)
 *  - pose "rear": chồm hai chân trước lên
 *  - pose "stand": đứng thở, vẫy đuôi
 */
export type HorsePose = "run" | "rear" | "stand";

const COAT = "#b5532a";
const COAT_FAR = "#8a3d1d";
const MANE = "#f5b83d";
const HOOF = "#3b2416";

function Leg({ x, y, far, cls }: { x: number; y: number; far?: boolean; cls: string }) {
  const fill = far ? COAT_FAR : COAT;
  return (
    <g className={`tet-leg ${cls}`} style={{ transformOrigin: `${x}px ${y}px` }}>
      <rect x={x - 7} y={y - 6} width={14} height={36} rx={7} fill={fill} />
      <g className="tet-shin" style={{ transformOrigin: `${x}px ${y + 27}px` }}>
        <rect x={x - 4.5} y={y + 24} width={9} height={30} rx={4.5} fill={fill} />
        <rect x={x - 6.5} y={y + 50} width={13} height={8} rx={2.5} fill={HOOF} />
      </g>
    </g>
  );
}

export function Horse({ pose, className }: { pose: HorsePose; className?: string }) {
  return (
    <svg viewBox="0 0 220 160" className={`tet-horse is-${pose} overflow-visible ${className ?? ""}`} aria-hidden>
      <ellipse className="tet-shadow" cx="108" cy="152" rx="70" ry="6" fill="rgb(0 0 0 / 0.28)" />
      <g className="tet-body">
        <g className="tet-rear-pivot" style={{ transformOrigin: "70px 140px" }}>
          {/* chân phía xa (tối hơn) vẽ trước thân */}
          <Leg x={74} y={90} far cls="leg-bf" />
          <Leg x={136} y={88} far cls="leg-ff" />

          {/* đuôi */}
          <path
            className="tet-tail"
            style={{ transformOrigin: "58px 70px" }}
            d="M58 68 C42 62 26 70 17 88 C12 98 14 110 21 116 C23 102 31 90 43 85 C37 96 35 107 40 116 C46 100 52 88 62 78 Z"
            fill={MANE}
          />

          {/* thân */}
          <ellipse cx="104" cy="78" rx="52" ry="26" fill={COAT} />
          <ellipse cx="104" cy="90" rx="40" ry="11" fill="#c8693c" opacity="0.6" />

          {/* khăn yên đỏ viền vàng */}
          <path d="M82 55 C96 50 114 50 126 55 L121 75 C108 80 95 80 86 75 Z" fill="#c1121f" stroke="#ffd166" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M90 64 h28" stroke="#ffd166" strokeWidth="1.5" strokeDasharray="2 4" strokeLinecap="round" />
          <circle cx="104" cy="66" r="4" fill="#ffd166" />

          {/* cổ + đầu */}
          <g className="tet-head" style={{ transformOrigin: "140px 70px" }}>
            <path d="M130 72 C132 52 145 33 160 24 L177 37 C167 47 159 63 157 82 Z" fill={COAT} />
            <path d="M156 22 C166 11 187 13 199 30 C205 39 201 47 191 47 L176 47 C165 45 157 35 156 22 Z" fill={COAT} />
            <ellipse cx="193" cy="41" rx="9" ry="6.5" fill="#d9875a" />
            <path d="M172 18 C178 22 184 28 188 35" stroke="#f6e7d0" strokeWidth="3.5" strokeLinecap="round" fill="none" />
            <circle cx="198" cy="39" r="1.5" fill={HOOF} />
            <path d="M186 46 q4 2 8 0" stroke={HOOF} strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <g className="tet-blink" style={{ transformOrigin: "175px 28px" }}>
              <circle cx="175" cy="28" r="3.6" fill="#24140c" />
              <circle cx="176.3" cy="26.8" r="1.2" fill="#fff" />
            </g>
            <path className="tet-ear" style={{ transformOrigin: "168px 18px" }} d="M163 19 L167 3 L174 18 Z" fill={COAT} />
            <path d="M166 16 L167.5 8 L171 17 Z" fill="#e7a07a" />
            {/* bờm vàng bay */}
            <path
              className="tet-mane"
              style={{ transformOrigin: "160px 20px" }}
              d="M162 13 C151 17 146 25 140 33 C136 39 132 46 127 55 C134 53 138 50 142 46 C140 53 137 59 135 66 C142 59 148 51 152 43 C150 51 148 58 147 64 C153 56 157 46 160 37 C161 29 164 21 170 16 Z"
              fill={MANE}
            />
            {/* khăn đỏ + đồng tiền vàng */}
            <path className="tet-scarf" style={{ transformOrigin: "138px 62px" }} d="M140 60 C128 62 116 58 106 53 L110 64 C119 69 130 70 140 68 Z" fill="#e63946" />
            <path d="M136 55 C146 60 158 62 168 57 L170 66 C159 71 146 71 134 66 Z" fill="#d62828" />
            <circle cx="152" cy="69" r="6" fill="#ffd166" stroke="#b8860b" strokeWidth="1.2" />
            <rect x="150" y="67" width="4" height="4" fill="#b8860b" />
          </g>

          {/* chân phía gần */}
          <Leg x={70} y={90} cls="leg-bn" />
          <Leg x={132} y={88} cls="leg-fn" />
        </g>
      </g>
    </svg>
  );
}
