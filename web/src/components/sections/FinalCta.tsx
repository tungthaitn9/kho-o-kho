import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { formatVnd, site } from "@/lib/site";

export function FinalCta() {
  return (
    <section className="px-5 pb-24 md:px-8">
      <Reveal>
        <div className="mx-auto max-w-7xl overflow-hidden rounded-[36px] bg-accent px-8 py-16 text-center text-ink transition-colors duration-700 md:py-24">
          <h2 className="font-display text-4xl font-extrabold tracking-tight md:text-7xl">Đói rồi phải không?</h2>
          <p className="mx-auto mt-4 max-w-xl text-lg font-medium text-ink/75">
            Miễn phí giao hàng cho đơn từ {formatVnd(site.freeShipFrom)}. Thanh toán khi nhận hàng.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/san-pham" className="rounded-full bg-ink px-8 py-4 font-semibold text-cream transition-transform hover:scale-105">
              Chọn vị khô ngay
            </Link>
            <a href={site.zalo} target="_blank" rel="noopener noreferrer" className="rounded-full border-2 border-ink px-8 py-4 font-semibold hover:bg-ink/10">
              Đặt qua Zalo
            </a>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
