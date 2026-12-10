import type { Metadata } from "next";
import clsx from "clsx";
import Link from "next/link";
import { notFound } from "next/navigation";
import { setOrderStatus } from "@/app/admin/actions";
import { Card } from "@/components/admin/ui";
import { ORDER_STATUSES, formatDateTime, statusOf } from "@/lib/admin";
import { formatVnd } from "@/lib/site";
import { requireAdmin } from "@/lib/supabase/auth";
import { SubmitButton } from "@/components/admin/SubmitButton";

export const metadata: Metadata = { title: "Chi tiết đơn" };

export default async function OrderPage({ params }: PageProps<"/admin/don-hang/[id]">) {
  const { sb } = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();

  const { data: o } = await sb.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
  if (!o) notFound();
  const st = statusOf(o.status);
  const zaloPhone = String(o.phone).replace(/^\+84/, "0");

  return (
    <>
      <Link href="/admin" className="text-sm text-muted hover:text-cream">
        ← Danh sách đơn
      </Link>
      <div className="mt-3 mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-extrabold">{o.code}</h1>
        <span className={clsx("rounded-full px-3 py-1 text-xs font-semibold", st.tone)}>{st.label}</span>
        <span className="text-sm text-muted">{formatDateTime(o.created_at)}</span>
      </div>

      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Sản phẩm</h2>
          <ul className="divide-y divide-cream/10">
            {(o.order_items ?? []).map((i: { id: string; name: string; price: number; quantity: number }) => (
              <li key={i.id} className="flex justify-between gap-4 py-2.5 text-sm">
                <span>
                  <span className="text-muted tabular-nums">{i.quantity} ×</span> {i.name}
                </span>
                <span className="tabular-nums">{formatVnd(i.price * i.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-3 space-y-1.5 border-t border-cream/10 pt-3 text-sm tabular-nums">
            <div className="flex justify-between text-muted">
              <dt>Tạm tính</dt>
              <dd>{formatVnd(o.subtotal)}</dd>
            </div>
            <div className="flex justify-between text-muted">
              <dt>Phí ship</dt>
              <dd>{o.shipping_fee ? formatVnd(o.shipping_fee) : "Miễn phí"}</dd>
            </div>
            <div className="flex justify-between text-base font-semibold">
              <dt>Tổng thu</dt>
              <dd>{formatVnd(o.total)}</dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-muted">Thanh toán: {o.payment_method === "cod" ? "COD (thu tiền khi giao)" : o.payment_method}</p>
        </Card>

        <div className="space-y-5">
          <Card className="p-5 text-sm">
            <h2 className="mb-3 font-semibold">Khách hàng</h2>
            <p className="text-base">{o.customer_name}</p>
            <p className="mt-1 flex gap-3">
              <a href={`tel:${o.phone}`} className="text-accent hover:underline">
                {o.phone}
              </a>
              <a href={`https://zalo.me/${zaloPhone}`} target="_blank" rel="noreferrer" className="text-muted hover:text-cream">
                Zalo ↗
              </a>
            </p>
            <p className="mt-3 text-cream/90">{o.address}</p>
            {o.note && <p className="mt-3 rounded-lg bg-ink p-3 text-muted">Ghi chú: {o.note}</p>}
          </Card>

          <Card className="p-5">
            <h2 className="mb-3 font-semibold">Cập nhật trạng thái</h2>
            <div className="grid grid-cols-2 gap-2">
              {ORDER_STATUSES.map((s) => (
                <form key={s.value} action={setOrderStatus}>
                  <input type="hidden" name="id" value={o.id} />
                  <input type="hidden" name="status" value={s.value} />
                  <SubmitButton
                    pendingText="Đang lưu…"
                    disabled={s.value === o.status}
                    className={clsx(
                      "w-full rounded-lg border px-3 py-2 text-sm transition-colors",
                      s.value === o.status ? clsx(s.tone, "border-transparent font-semibold") : "border-cream/15 text-muted hover:border-cream/40 hover:text-cream",
                    )}
                  >
                    {s.label}
                  </SubmitButton>
                </form>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
