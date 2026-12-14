import Link from "next/link";
import { isPlaceholderLink, telHref, zaloHref } from "@/lib/contact";
import { getContact } from "@/lib/queries";
import { site } from "@/lib/site";

export async function Footer() {
  const c = await getContact();
  const tel = telHref(c.phone);
  const zalo = zaloHref(c);
  const socials = [
    { label: "Zalo", href: zalo },
    { label: "Facebook", href: c.facebook },
    { label: "TikTok", href: c.tiktok },
    { label: "Shopee", href: c.shopee },
  ].filter((s) => s.href && !isPlaceholderLink(s.href));
  return (
    <footer className="border-t border-cream/10 bg-ink-2">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <p className="font-display text-2xl font-extrabold">{site.name}</p>
          <p className="mt-3 max-w-sm text-sm text-muted">{site.tagline}. Sấy than thủ công, đóng hũ kín, ship toàn quốc.</p>
          <address className="mt-5 space-y-1 text-sm not-italic text-cream/70">
            {c.address && <p>{c.address}</p>}
            {tel && (
              <p>
                Hotline: <a className="hover:text-accent" href={tel}>{c.phone}</a>
              </p>
            )}
            {c.email && (
              <p>
                Email: <a className="hover:text-accent" href={`mailto:${c.email}`}>{c.email}</a>
              </p>
            )}
            {c.hours && <p className="text-cream/50">{c.hours}</p>}
          </address>
          {socials.length > 0 && (
            <ul className="mt-5 flex flex-wrap gap-2 text-sm">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded-full border border-cream/15 px-3.5 py-1.5 text-cream/75 transition-colors hover:border-accent hover:text-accent"
                  >
                    {s.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
        <nav aria-label="Sản phẩm">
          <p className="text-sm font-semibold">Sản phẩm</p>
          <ul className="mt-3 space-y-2 text-sm text-cream/70">
            <li><Link href="/san-pham/kho-bo-soi-sa-te" className="hover:text-accent">Khô bò sợi sa tế</Link></li>
            <li><Link href="/san-pham/kho-ga-la-chanh" className="hover:text-accent">Khô gà lá chanh</Link></li>
            <li><Link href="/san-pham/kho-muc-nuong-xe" className="hover:text-accent">Khô mực nướng xé</Link></li>
            <li><Link href="/san-pham" className="hover:text-accent">Tất cả sản phẩm</Link></li>
          </ul>
        </nav>
        <nav aria-label="Chính sách">
          <p className="text-sm font-semibold">Hỗ trợ</p>
          <ul className="mt-3 space-y-2 text-sm text-cream/70">
            <li><Link href="/chinh-sach-giao-hang" className="hover:text-accent">Chính sách giao hàng</Link></li>
            <li><Link href="/chinh-sach-doi-tra" className="hover:text-accent">Chính sách đổi trả</Link></li>
            <li><Link href="/lien-he" className="hover:text-accent">Liên hệ</Link></li>
          </ul>
          {/* TODO: gắn logo "Đã thông báo Bộ Công Thương" sau khi đăng ký trên online.gov.vn */}
        </nav>
      </div>
      <p className="border-t border-cream/10 py-5 text-center text-xs text-cream/50">
        © 2026 {site.name}. Thực phẩm đã tự công bố theo quy định.
      </p>
    </footer>
  );
}
