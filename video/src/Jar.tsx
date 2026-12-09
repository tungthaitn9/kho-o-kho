import { BRAND } from "./data";
import { fontFamily } from "./fonts";

/** Hũ sản phẩm vẽ bằng SVG (cùng kiểu với web). Thay bằng <Img src={staticFile(...)}/> khi có ảnh thật. */
export function Jar({ name, flavor, accent, accentDeep, id }: { name: string; flavor: string; accent: string; accentDeep: string; id: string }) {
  const words = name.split(" ");
  const mid = Math.ceil(words.length / 2);
  const [l1, l2] = name.length > 12 ? [words.slice(0, mid).join(" "), words.slice(mid).join(" ")] : [name, ""];
  const shreds = Array.from({ length: 30 }, (_, i) => {
    const x = 62 + ((i * 47) % 176);
    const y = 168 + ((i * 29) % 190);
    const dx = 18 + ((i * 13) % 26);
    const dy = ((i * 7) % 20) - 10;
    return `M${x} ${y} q ${dx / 2} ${dy - 8} ${dx} ${dy}`;
  });

  return (
    <svg viewBox="0 0 300 400" style={{ width: "100%", height: "100%", overflow: "visible" }}>
      <defs>
        <linearGradient id={`c${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <linearGradient id={`l${id}`} x1="0" x2="1">
          <stop offset="0" stopColor="#5b4a3c" />
          <stop offset=".3" stopColor="#d9c7a7" />
          <stop offset="1" stopColor="#3a2e25" />
        </linearGradient>
        <clipPath id={`j${id}`}>
          <path d="M52 120 Q52 104 68 104 H232 Q248 104 248 120 V350 Q248 372 226 372 H74 Q52 372 52 350 Z" />
        </clipPath>
      </defs>
      <ellipse cx="150" cy="382" rx="110" ry="11" fill="#000" opacity=".45" />
      <g clipPath={`url(#j${id})`}>
        <rect x="40" y="100" width="220" height="280" fill={`url(#c${id})`} />
        <g stroke={accentDeep} strokeWidth="5" strokeLinecap="round" fill="none" opacity=".55">
          {shreds.map((d, i) => <path key={i} d={d} />)}
        </g>
      </g>
      <rect x="62" y="64" width="176" height="46" rx="8" fill={`url(#l${id})`} />
      <rect x="52" y="188" width="196" height="122" fill="#F4EBDD" />
      <rect x="52" y="188" width="196" height="8" fill={accent} />
      <rect x="52" y="302" width="196" height="8" fill={accent} />
      <text x="150" y="216" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="3" fill={accentDeep} fontFamily={fontFamily}>
        {BRAND.toUpperCase()}
      </text>
      <text x="150" y={l2 ? 242 : 252} textAnchor="middle" fontSize="21" fontWeight="800" fill="#24150E" fontFamily={fontFamily}>{l1}</text>
      {l2 && <text x="150" y="265" textAnchor="middle" fontSize="21" fontWeight="800" fill="#24150E" fontFamily={fontFamily}>{l2}</text>}
      <text x="150" y="286" textAnchor="middle" fontSize="11" fill="#6B4A3A" fontFamily={fontFamily}>{flavor}</text>
      <path d="M70 130 Q66 240 72 350" stroke="#fff" strokeOpacity=".35" strokeWidth="7" strokeLinecap="round" fill="none" />
    </svg>
  );
}
