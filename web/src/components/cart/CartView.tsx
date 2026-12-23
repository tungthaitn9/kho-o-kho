"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useActionState, useEffect, useRef } from "react";
import { createOrder, type OrderState } from "@/actions/order";
import { JarArt } from "@/components/art/JarArt";
import { focusInvalid, submitKeepingValues } from "@/lib/form";
import { formatVnd, site } from "@/lib/site";
import { useCart } from "./CartProvider";
import { Spinner } from "@/components/admin/SubmitButton";

/** Hàng đang bán theo SKU (lấy mới từ máy chủ): giỏ lưu trong trình duyệt có thể đã cũ tên, giá, ảnh */
export type CartCatalog = Record<
  string,
  { slug: string; name: string; label: string; price: number; accent: string; image?: { src: string; cutout: boolean } }
>;

export function CartView({ catalog }: { catalog: CartCatalog }) {
  const { items: stored, setQty, clear } = useCart();
  const rows = stored.map((it) => ({ ...it, image: undefined, ...catalog[it.sku], gone: !catalog[it.sku] }));
  // món đã ngừng bán: vẫn hiện để khách biết, nhưng không tính tiền và không gửi vào đơn
  const items = rows.filter((it) => !it.gone);
  const subtotal = items.reduce((s, i) => s + i.qty * i.price, 0);
  const form = useRef<HTMLFormElement>(null);
  const [state, action, pending] = useActionState<OrderState, FormData>(createOrder, null);
  const shipping = subtotal === 0 || subtotal >= site.freeShipFrom ? 0 : site.shippingFee;

  useEffect(() => {
    if (state?.ok) clear();
    else if (state) focusInvalid(form.current);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  if (state?.ok) {
    return (
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="mx-auto max-w-xl rounded-[32px] bg-ink-2 p-10 text-center">
        <motion.div initial={{ scale: 0 }} animate={{ scale: [0, 1.2, 1] }} transition={{ delay: 0.2 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-accent text-4xl text-ink">
          ✓
        </motion.div>
        <h1 className="mt-6 font-display text-4xl font-extrabold">Đặt hàng thành công!</h1>
        <p className="mt-3 text-cream/70">
          Mã đơn <strong className="text-cream">{state.code}</strong> — tổng {formatVnd(state.total)}. Chúng tôi sẽ gọi xác nhận trong 30 phút (giờ hành chính).
        </p>
        <Link href="/" className="mt-8 inline-block rounded-full bg-cream px-8 py-4 font-semibold text-ink">
          Về trang chủ
        </Link>
      </motion.div>
    );
  }

  const err = state && !state.ok ? state : null;

  return (
    <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
      <section aria-labelledby="cart-title">
        <h1 id="cart-title" className="font-display text-4xl font-extrabold md:text-5xl">Giỏ hàng</h1>
        {rows.length === 0 ? (
          <div className="mt-8 rounded-[24px] border border-dashed border-cream/20 p-10 text-center text-cream/60">
            Giỏ hàng đang trống.{" "}
            <Link href="/san-pham" className="font-semibold text-accent underline-offset-4 hover:underline">
              Chọn vị khô ngay →
            </Link>
          </div>
        ) : (
          <ul className="mt-8 space-y-3">
            <AnimatePresence initial={false}>
              {rows.map((it) => (
                <motion.li
                  key={it.sku}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 40, height: 0, marginTop: 0 }}
                  className="flex items-center gap-4 overflow-hidden rounded-[20px] bg-ink-2 p-4"
                >
                  <Link
                    href={it.gone ? "/san-pham" : `/san-pham/${it.slug}`}
                    aria-hidden
                    tabIndex={-1}
                    className="relative h-20 w-16 shrink-0 overflow-hidden rounded-xl"
                    style={{ background: it.accent + "33" }}
                  >
                    {it.image ? (
                      <Image
                        src={it.image.src}
                        alt=""
                        fill
                        sizes="64px"
                        className={it.image.cutout ? "object-contain p-1 drop-shadow-[0_6px_8px_rgba(0,0,0,.4)]" : "object-cover"}
                      />
                    ) : (
                      <JarArt name={it.name} accent={it.accent} accentDeep="#1a0f0a" className="h-full w-full p-1" />
                    )}
                  </Link>
                  <div className="min-w-0 flex-1">
                    {it.gone ? (
                      <>
                        <p className="font-semibold text-cream/50 line-through">{it.name}</p>
                        <p className="text-sm text-[#ff7a62]">Đã ngừng bán, không tính vào đơn</p>
                      </>
                    ) : (
                      <>
                        <Link href={`/san-pham/${it.slug}`} className="font-semibold hover:text-accent">{it.name}</Link>
                        <p className="text-sm text-cream/60">{it.label} · {formatVnd(it.price)}</p>
                      </>
                    )}
                  </div>
                  {it.gone ? (
                    <button
                      type="button"
                      onClick={() => setQty(it.sku, 0)}
                      className="h-9 shrink-0 rounded-full border border-cream/15 px-4 text-sm hover:border-accent hover:text-accent"
                    >
                      Bỏ ra
                    </button>
                  ) : (
                  <>
                  <div className="flex items-center rounded-full border border-cream/15">
                    <button type="button" aria-label="Giảm" onClick={() => setQty(it.sku, it.qty - 1)} className="h-9 w-9">−</button>
                    <span className="w-6 text-center tabular-nums">{it.qty}</span>
                    <button type="button" aria-label="Tăng" onClick={() => setQty(it.sku, Math.min(99, it.qty + 1))} className="h-9 w-9">+</button>
                  </div>
                  <p className="hidden w-24 text-right font-semibold sm:block">{formatVnd(it.price * it.qty)}</p>
                  </>
                  )}
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        )}

        <dl className="mt-6 space-y-2 rounded-[20px] border border-cream/10 p-5 text-sm">
          <div className="flex justify-between"><dt className="text-cream/60">Tạm tính</dt><dd>{formatVnd(subtotal)}</dd></div>
          <div className="flex justify-between">
            <dt className="text-cream/60">Phí giao hàng</dt>
            <dd>{shipping === 0 && subtotal > 0 ? "Miễn phí" : formatVnd(shipping)}</dd>
          </div>
          {subtotal > 0 && subtotal < site.freeShipFrom && (
            <p className="text-xs text-accent">Mua thêm {formatVnd(site.freeShipFrom - subtotal)} để được miễn phí ship.</p>
          )}
          <div className="flex justify-between border-t border-cream/10 pt-3 text-lg font-bold">
            <dt>Tổng cộng</dt><dd>{formatVnd(subtotal + shipping)}</dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="checkout-title" className="rounded-[28px] bg-ink-2 p-6 md:p-8">
        <h2 id="checkout-title" className="font-display text-2xl font-bold">Thông tin giao hàng</h2>
        <form ref={form} action={action} onSubmit={submitKeepingValues(action)} className="mt-6 space-y-4">
          <input type="hidden" name="items" value={JSON.stringify(items.map((i) => ({ sku: i.sku, qty: i.qty })))} />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
          <Field label="Họ và tên" name="name" autoComplete="name" error={err?.fieldErrors?.name?.[0]} />
          <Field label="Số điện thoại" name="phone" type="tel" autoComplete="tel" inputMode="tel" error={err?.fieldErrors?.phone?.[0]} />
          <Field label="Địa chỉ nhận hàng" name="address" autoComplete="street-address" error={err?.fieldErrors?.address?.[0]} />
          <label className="block">
            <span className="text-sm text-cream/70">Ghi chú (không bắt buộc)</span>
            <textarea name="note" rows={3} className="mt-1.5 w-full rounded-2xl border border-cream/15 bg-ink px-4 py-3 outline-none focus:border-accent" />
          </label>
          <p className="text-sm text-cream/60">Thanh toán khi nhận hàng (COD).</p>
          {err && <p role="alert" className="text-sm text-[#ff7a62]">{err.fieldErrors?.items?.[0] ?? err.error}</p>}
          <button
            type="submit"
            disabled={pending || items.length === 0}
            className="h-14 w-full rounded-full bg-accent font-semibold text-ink transition-[filter,opacity] hover:brightness-110 disabled:opacity-50"
          >
            {pending ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Spinner />
                Đang gửi đơn…
              </span>
            ) : (
              `Đặt hàng — ${formatVnd(subtotal + shipping)}`
            )}
          </button>
        </form>
      </section>
    </div>
  );
}

function Field({ label, error, ...props }: { label: string; error?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className="text-sm text-cream/70">{label}</span>
      <input
        required
        {...props}
        aria-invalid={Boolean(error)}
        className="mt-1.5 h-12 w-full rounded-2xl border border-cream/15 bg-ink px-4 outline-none focus:border-accent aria-[invalid=true]:border-[#ff7a62]"
      />
      {error && <span className="mt-1 block text-xs text-[#ff7a62]">{error}</span>}
    </label>
  );
}
