import type { Ingredient } from "@/lib/types";

/** Hình nguyên liệu nhỏ bay trong animation chuyển cảnh. */
export function IngredientIcon({ kind, className }: { kind: Ingredient; className?: string }) {
  switch (kind) {
    case "chili":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <path d="M14 40 C 18 20, 40 10, 54 14 C 46 24, 34 46, 16 50 Z" fill="#D7261E" />
          <path d="M20 40 C 26 28, 38 20, 48 17" stroke="#fff" strokeOpacity=".35" strokeWidth="3" fill="none" strokeLinecap="round" />
          <path d="M52 14 C 56 8, 60 8, 62 4" stroke="#3E7D1E" strokeWidth="4" fill="none" strokeLinecap="round" />
        </svg>
      );
    case "leaf":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <path d="M8 56 C 8 24, 30 6, 58 6 C 58 34, 38 56, 8 56 Z" fill="#5C9A1B" />
          <path d="M10 54 L 50 14" stroke="#CDE88A" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case "lemongrass":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <circle cx="32" cy="32" r="22" fill="#D9E3A1" />
          <circle cx="32" cy="32" r="15" fill="none" stroke="#9DB24A" strokeWidth="3" />
          <circle cx="32" cy="32" r="7" fill="none" stroke="#9DB24A" strokeWidth="3" />
        </svg>
      );
    case "garlic":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <path d="M32 6 C 36 16, 54 24, 54 42 C 54 54, 44 60, 32 60 C 20 60, 10 54, 10 42 C 10 24, 28 16, 32 6 Z" fill="#F6EEDC" />
          <path d="M32 16 C 28 30, 26 44, 30 58 M32 16 C 38 30, 42 44, 38 58" stroke="#D9C8A8" strokeWidth="2.5" fill="none" />
        </svg>
      );
    case "sesame":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <ellipse cx="32" cy="32" rx="12" ry="22" fill="#F3DFB2" transform="rotate(25 32 32)" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <path d="M32 4 L38 26 L60 32 L38 38 L32 60 L26 38 L4 32 L26 26 Z" fill="#F7D98B" />
        </svg>
      );
    case "shred":
    default:
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden>
          <path d="M8 44 C 20 30, 30 44, 42 28 S 56 20, 58 16" stroke="#9C4A22" strokeWidth="7" fill="none" strokeLinecap="round" />
          <path d="M10 42 C 20 32, 30 44, 42 30" stroke="#E7A06B" strokeWidth="2" fill="none" strokeLinecap="round" />
        </svg>
      );
  }
}
