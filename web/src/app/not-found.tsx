import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Không tìm thấy trang" };

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[80vh] max-w-xl flex-col items-center justify-center px-5 text-center">
      <p className="font-display text-[28vw] font-extrabold leading-none text-accent md:text-[180px]">404</p>
      <h1 className="font-display text-3xl font-extrabold">Hũ này hết mất rồi!</h1>
      <p className="mt-3 text-cream/70">Trang bạn tìm không tồn tại. Xem các vị khô đang có nhé.</p>
      <Link href="/san-pham" className="mt-8 rounded-full bg-cream px-8 py-4 font-semibold text-ink">
        Xem sản phẩm
      </Link>
    </div>
  );
}
