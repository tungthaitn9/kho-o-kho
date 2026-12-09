"use client";

import { useId } from "react";
import { site } from "@/lib/site";

type Props = {
  name: string;
  flavor?: string;
  weight?: string;
  accent: string;
  accentDeep: string;
  /** "jar" = hũ thủy tinh; "box" = hộp quà */
  shape?: "jar" | "box";
  className?: string;
};

/** Sợi khô bên trong hũ — tạo đường cong cố định (không random để SSR ổn định). */
const SHREDS = Array.from({ length: 34 }, (_, i) => {
  const x = 62 + ((i * 47) % 176);
  const y = 168 + ((i * 29) % 190);
  const dx = 18 + ((i * 13) % 26);
  const dy = ((i * 7) % 20) - 10;
  return `M${x} ${y} q ${dx / 2} ${dy - 8} ${dx} ${dy}`;
});

function splitName(name: string): [string, string?] {
  const words = name.split(" ");
  if (name.length <= 12 || words.length < 3) return [name];
  const mid = Math.ceil(words.length / 2);
  return [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
}

/**
 * Hũ / hộp sản phẩm vẽ bằng SVG — thay thế tạm thời cho ảnh packshot thật.
 * Khi có ảnh chụp tách nền, đặt `packshot` trong dữ liệu sản phẩm để dùng ảnh thật.
 */
export function JarArt({ name, flavor, weight, accent, accentDeep, shape = "jar", className }: Props) {
  const uid = useId().replace(/:/g, "");
  const [l1, l2] = splitName(name);

  if (shape === "box") {
    return (
      <svg viewBox="0 0 300 400" className={className} role="img" aria-label={name}>
        <defs>
          <linearGradient id={`bx${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#7A1616" />
            <stop offset="1" stopColor={accentDeep} />
          </linearGradient>
          <linearGradient id={`gd${uid}`} x1="0" x2="1">
            <stop offset="0" stopColor="#F7D98B" />
            <stop offset=".5" stopColor={accent} />
            <stop offset="1" stopColor="#A8781E" />
          </linearGradient>
        </defs>
        <ellipse cx="150" cy="378" rx="118" ry="12" fill="#000" opacity=".35" />
        <rect x="34" y="96" width="232" height="276" rx="14" fill={`url(#bx${uid})`} />
        <rect x="24" y="70" width="252" height="54" rx="10" fill="#8E1C1C" />
        <rect x="138" y="70" width="24" height="302" fill={`url(#gd${uid})`} />
        <rect x="24" y="88" width="252" height="16" fill={`url(#gd${uid})`} opacity=".9" />
        <path d="M150 72 C 110 20, 70 40, 120 70 M150 72 C 190 20, 230 40, 180 70" stroke={`url(#gd${uid})`} strokeWidth="12" fill="none" strokeLinecap="round" />
        <rect x="62" y="190" width="176" height="110" rx="8" fill="#F4EBDD" />
        <text x="150" y="222" textAnchor="middle" fontSize="13" fontWeight="700" fill="#7A1616" letterSpacing="3">
          {site.shortName.toUpperCase()}
        </text>
        <text x="150" y="252" textAnchor="middle" fontSize="22" fontWeight="800" fill="#2A120C">Quà Tết</text>
        <text x="150" y="278" textAnchor="middle" fontSize="13" fill="#6B4A3A">Đặc sản khô 4 vị</text>
        <rect x="34" y="96" width="30" height="276" fill="#fff" opacity=".06" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 300 400" className={className} role="img" aria-label={name}>
      <defs>
        <linearGradient id={`ct${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={accent} />
          <stop offset="1" stopColor={accentDeep} />
        </linearGradient>
        <linearGradient id={`gl${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".18" stopColor="#fff" stopOpacity=".05" />
          <stop offset=".8" stopColor="#000" stopOpacity=".05" />
          <stop offset="1" stopColor="#000" stopOpacity=".35" />
        </linearGradient>
        <linearGradient id={`ld${uid}`} x1="0" x2="1">
          <stop offset="0" stopColor="#5b4a3c" />
          <stop offset=".3" stopColor="#d9c7a7" />
          <stop offset=".55" stopColor="#8a755d" />
          <stop offset="1" stopColor="#3a2e25" />
        </linearGradient>
        <clipPath id={`jc${uid}`}>
          <path d="M52 120 Q52 104 68 104 H232 Q248 104 248 120 V350 Q248 372 226 372 H74 Q52 372 52 350 Z" />
        </clipPath>
      </defs>

      {/* bóng đổ */}
      <ellipse cx="150" cy="380" rx="110" ry="11" fill="#000" opacity=".4" />

      {/* thân hũ + nhân bên trong */}
      <g clipPath={`url(#jc${uid})`}>
        <rect x="40" y="100" width="220" height="280" fill={`url(#ct${uid})`} />
        <g stroke={accentDeep} strokeWidth="5" strokeLinecap="round" fill="none" opacity=".55">
          {SHREDS.map((d, i) => (
            <path key={i} d={d} />
          ))}
        </g>
        <g stroke="#fff" strokeWidth="2.5" strokeLinecap="round" fill="none" opacity=".18">
          {SHREDS.slice(0, 16).map((d, i) => (
            <path key={i} d={d} transform="translate(6 -4)" />
          ))}
        </g>
        <rect x="40" y="100" width="220" height="280" fill={`url(#gl${uid})`} />
      </g>

      {/* nắp */}
      <rect x="62" y="64" width="176" height="46" rx="8" fill={`url(#ld${uid})`} />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={70 + i * 12} y="68" width="3" height="38" rx="1.5" fill="#000" opacity=".18" />
      ))}
      <rect x="58" y="104" width="184" height="8" rx="4" fill="#2a211b" opacity=".6" />

      {/* nhãn giấy kraft */}
      <g>
        <rect x="52" y="188" width="196" height="122" fill="#F4EBDD" />
        <rect x="52" y="188" width="196" height="8" fill={accent} />
        <rect x="52" y="302" width="196" height="8" fill={accent} />
        <text x="150" y="216" textAnchor="middle" fontSize="11" fontWeight="700" letterSpacing="3" fill={accentDeep}>
          {site.shortName.toUpperCase()}
        </text>
        <text x="150" y={l2 ? 242 : 252} textAnchor="middle" fontSize="21" fontWeight="800" fill="#24150E">
          {l1}
        </text>
        {l2 && (
          <text x="150" y="265" textAnchor="middle" fontSize="21" fontWeight="800" fill="#24150E">
            {l2}
          </text>
        )}
        {flavor && (
          <text x="150" y="285" textAnchor="middle" fontSize="11" fill="#6B4A3A">
            {flavor}
          </text>
        )}
        {weight && (
          <text x="236" y="298" textAnchor="end" fontSize="10" fontWeight="700" fill={accentDeep}>
            {weight}
          </text>
        )}
        <rect x="52" y="188" width="196" height="122" fill={`url(#gl${uid})`} />
      </g>

      {/* vệt sáng thủy tinh */}
      <path d="M70 130 Q66 240 72 350" stroke="#fff" strokeOpacity=".35" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d="M86 136 Q84 170 86 196" stroke="#fff" strokeOpacity=".2" strokeWidth="3" strokeLinecap="round" fill="none" />
    </svg>
  );
}
