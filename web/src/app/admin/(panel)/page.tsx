import type { Metadata } from "next";
import clsx from "clsx";
import Link from "next/link";
import { StatusSelect } from "@/components/admin/StatusSelect";
import { Card, Empty, PageTitle, inputCls } from "@/components/admin/ui";
import { ORDER_STATUSES, formatDateTime } from "@/lib/admin";
import { formatVnd } from "@/lib/site";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Đơn hàng" };

const PAGE = 100;

export default async function OrdersPage({ searchParams }: PageProps<"/admin">) {
  const { sb } = await requireAdmin();
  const sp = await searchParams;
  const status = ORDER_STATUSES.some((s) => s.value === sp.status) ? String(sp.status) : "";
  // Bỏ ký tự đặc biệt để không phá cú pháp bộ lọc của PostgREST
  const q = String(sp.q ?? "").replace(/[^\p{L}\p{N}\s+-]/gu, "").trim().slice(0, 40);

  let query = sb
    .from("orders")
    .select("id, code, customer_name, phone, province, total, status, created_at, order_items(quantity)")
    .order("created_at", { ascending: false })
    .limit(PAGE);
  if (status) query = query.eq("status", status);
  if (q) query = query.or(`code.ilike.%${q}%,phone.ilike.%${q}%,customer_name.ilike.%${q}%`);

  const [{ data: orders, error }, ...counts] = await Promise.all([
    query,
    ...ORDER_STATUSES.map((s) => sb.from("orders").select("id", { count: "exact", head: true }).eq("status", s.value)),
  ]);
  if (error) throw new Error(error.message);
  const countOf = (v: string) => counts[ORDER_STATUSES.findIndex((s) => s.value === v)]?.count ?? 0;
  const total = ORDER_STATUSES.reduce((n, s) => n + countOf(s.value), 0);

  const tabHref = (v: string) => {
    const p = new URLSearchParams();
    if (v) p.set("status", v);
    if (q) p.set("q", q);
    return `/admin${p.size ? `?${p}` : ""}`;
  };

  return (
    <>
      <PageTitle
        aside={
          <form className="w-full sm:w-72">
            {status && <input type="hidden" name="status" value={status} />}
            <input name="q" defaultValue={q} placeholder="Tìm mã đơn, SĐT, tên khách…" className={inputCls} />
          </form>
        }
      >
        Đơn hàng
      </PageTitle>

      <nav className="mb-5 flex flex-wrap gap-2 text-sm">
        {[{ value: "", label: "Tất cả", n: total }, ...ORDER_STATUSES.map((s) => ({ ...s, n: countOf(s.value) }))].map((t) => (
          <Link
            key={t.value}
            href={tabHref(t.value)}
            className={clsx(
              "rounded-full border px-3.5 py-1.5",
              status === t.value ? "border-cream bg-cream text-ink" : "border-cream/15 text-muted hover:text-cream",
            )}
          >
            {t.label} <span className="ml-1 tabular-nums opacity-70">{t.n}</span>
          </Link>
        ))}
      </nav>

      {!orders?.length ? (
        <Empty>{q || status ? "Không có đơn nào khớp bộ lọc." : "Chưa có đơn hàng nào."}</Empty>
      ) : (
        <Card className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-cream/10 text-xs uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Mã đơn</th>
                <th className="px-4 py-3 font-medium">Thời gian</th>
                <th className="px-4 py-3 font-medium">Khách hàng</th>
                <th className="px-4 py-3 text-right font-medium">Tổng</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => {
                const qty = (o.order_items ?? []).reduce((n: number, i: { quantity: number }) => n + i.quantity, 0);
                return (
                  <tr key={o.id} className="border-b border-cream/5 last:border-0 hover:bg-cream/[0.03]">
                    <td className="px-4 py-3">
                      <Link href={`/admin/don-hang/${o.id}`} className="font-semibold text-cream hover:text-accent">
                        {o.code}
                      </Link>
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-muted">{formatDateTime(o.created_at)}</td>
                    <td className="px-4 py-3">
                      <div>{o.customer_name}</div>
                      <a href={`tel:${o.phone}`} className="text-muted hover:text-cream">
                        {o.phone}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                      <div className="font-semibold">{formatVnd(o.total)}</div>
                      <div className="text-xs text-muted">{qty} món</div>
                    </td>
                    <td className="px-4 py-3">
                      <StatusSelect id={o.id} status={o.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </Card>
      )}
      {orders && orders.length === PAGE && (
        <p className="mt-3 text-sm text-muted">Đang hiện {PAGE} đơn mới nhất. Dùng ô tìm kiếm hoặc bộ lọc để xem đơn cũ hơn.</p>
      )}
    </>
  );
}
