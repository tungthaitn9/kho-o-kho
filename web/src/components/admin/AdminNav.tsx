"use client";

import clsx from "clsx";
import Link from "next/link";
import { usePathname } from "next/navigation";

/* icon nét mảnh 20px (vẽ tay, không cần thư viện) */
const I = {
  orders: "M5 4h10l1 3v9a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7l1-3Zm-1 3h12M8 10h4",
  products: "M7 3h6v2.5a3 3 0 0 0 1.5 2.6l.5.3V16a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V8.4l.5-.3A3 3 0 0 0 7 5.5V3Zm-1 0h8M5 11h10",
  reviews: "m10 3 2.1 4.3 4.7.7-3.4 3.3.8 4.7L10 13.8 5.8 16l.8-4.7L3.2 8l4.7-.7L10 3Z",
  home: "M3.5 9 10 3.5 16.5 9v7a1 1 0 0 1-1 1h-3.5v-5h-4v5H4.5a1 1 0 0 1-1-1V9Z",
  stage: "M10 4a6 3 0 1 1 0 .01M4 7v6c0 1.7 2.7 3 6 3s6-1.3 6-3V7M10 10v6",
  shelf: "M3 4h14v13H3V4Zm0 4.5h14M3 13h14M6 6.5v2M9 6.5v2M7 11v2M11 11v2",
  video: "M3 5h10a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1Zm11 3.5 4-2.5v8l-4-2.5",
  contact: "M4 4h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H9l-4 3v-3H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Zm3 4.5h6M7 11h4",
} as const;

type NavLink = { href: string; label: string; icon: string; match: (p: string) => boolean };
export const ADMIN_GROUPS: { title: string; links: NavLink[] }[] = [
  {
    title: "Bán hàng",
    links: [
      { href: "/admin", label: "Đơn hàng", icon: I.orders, match: (p: string) => p === "/admin" || p.startsWith("/admin/don-hang") },
      { href: "/admin/san-pham", label: "Sản phẩm", icon: I.products, match: (p: string) => p.startsWith("/admin/san-pham") },
      { href: "/admin/danh-gia", label: "Đánh giá", icon: I.reviews, match: (p: string) => p.startsWith("/admin/danh-gia") },
    ],
  },
  {
    title: "Giao diện web",
    links: [
      { href: "/admin/trang-chu", label: "Trang chủ", icon: I.home, match: (p: string) => p.startsWith("/admin/trang-chu") },
      { href: "/admin/hieu-ung", label: "Banner & hiệu ứng", icon: I.stage, match: (p: string) => p.startsWith("/admin/hieu-ung") },
      { href: "/admin/ke-trung-bay", label: "Kệ trưng bày", icon: I.shelf, match: (p: string) => p.startsWith("/admin/ke-trung-bay") },
      { href: "/admin/video", label: "Video", icon: I.video, match: (p: string) => p.startsWith("/admin/video") },
      { href: "/admin/lien-he", label: "Liên hệ", icon: I.contact, match: (p: string) => p.startsWith("/admin/lien-he") },
    ],
  },
];

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 20 20" className="size-[18px] shrink-0" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={d} />
    </svg>
  );
}

/** Menu admin: cột dọc bên trái (máy tính) hoặc hàng ngang cuộn được (điện thoại). */
export function AdminNav({ variant = "side" }: { variant?: "side" | "top" }) {
  const pathname = usePathname() ?? "";
  if (variant === "top") {
    return (
      <nav className="-mx-4 flex gap-1 overflow-x-auto px-4 pb-1 text-sm [scrollbar-width:none]">
        {ADMIN_GROUPS.flatMap((g) => g.links).map((l) => {
          const on = l.match(pathname);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={clsx(
                "flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 font-medium transition-colors",
                on ? "bg-cream text-ink" : "text-muted hover:bg-black/5 hover:text-cream",
              )}
            >
              <Icon d={l.icon} />
              {l.label}
            </Link>
          );
        })}
      </nav>
    );
  }
  return (
    <nav className="space-y-6">
      {ADMIN_GROUPS.map((g) => (
        <div key={g.title}>
          <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-muted/80">{g.title}</p>
          <ul className="space-y-0.5">
            {g.links.map((l) => {
              const on = l.match(pathname);
              return (
                <li key={l.href}>
                  <Link
                    href={l.href}
                    aria-current={on ? "page" : undefined}
                    className={clsx(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-[14px] font-medium transition-colors",
                      on ? "bg-accent/10 text-accent" : "text-cream/75 hover:bg-black/[.04] hover:text-cream",
                    )}
                  >
                    <Icon d={l.icon} />
                    {l.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}
