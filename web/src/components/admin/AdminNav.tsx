"use client";

import clsx from "clsx";
import Link, { useLinkStatus } from "next/link";
import { Spinner } from "./SubmitButton";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Đơn hàng", match: (p: string) => p === "/admin" || p.startsWith("/admin/don-hang") },
  { href: "/admin/san-pham", label: "Sản phẩm", match: (p: string) => p.startsWith("/admin/san-pham") },
  { href: "/admin/hieu-ung", label: "Hiệu ứng", match: (p: string) => p.startsWith("/admin/hieu-ung") },
  { href: "/admin/video", label: "Video", match: (p: string) => p.startsWith("/admin/video") },
  { href: "/admin/danh-gia", label: "Đánh giá", match: (p: string) => p.startsWith("/admin/danh-gia") },
];

export function AdminNav() {
  const pathname = usePathname() ?? "";
  return (
    <nav className="flex gap-1 text-sm">
      {links.map((l) => (
        <Link
          key={l.href}
          href={l.href}
          className={clsx(
            "rounded-full px-3 py-1.5 transition-colors",
            l.match(pathname) ? "bg-cream text-ink" : "text-muted hover:text-cream",
          )}
        >
          <NavLabel>{l.label}</NavLabel>
        </Link>
      ))}
    </nav>
  );
}

/** Bấm chuyển trang là có vòng xoay ngay, không phải chờ máy chủ trả trang mới. */
function NavLabel({ children }: { children: React.ReactNode }) {
  const { pending } = useLinkStatus();
  return (
    <span className="inline-flex items-center gap-1.5">
      {children}
      {pending && <Spinner className="size-3" />}
    </span>
  );
}
