import type { Metadata } from "next";
import clsx from "clsx";
import Link from "next/link";
import { deleteReview, setReviewApproved } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { Card, Empty, PageTitle } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/admin";
import { requireAdmin } from "@/lib/supabase/auth";
import { SubmitButton } from "@/components/admin/SubmitButton";

export const metadata: Metadata = { title: "Đánh giá" };

type Row = {
  id: string;
  author_name: string;
  rating: number;
  content: string | null;
  image_url: string | null;
  is_approved: boolean;
  created_at: string;
  products: { name: string; slug: string } | null;
};

export default async function ReviewsPage({ searchParams }: PageProps<"/admin/danh-gia">) {
  const { sb } = await requireAdmin();
  const tab = (await searchParams).tab === "da-duyet" ? "da-duyet" : "cho-duyet";

  const [{ data, error }, { count: pending }] = await Promise.all([
    sb
      .from("reviews")
      .select("id, author_name, rating, content, image_url, is_approved, created_at, products(name, slug)")
      .eq("is_approved", tab === "da-duyet")
      .order("created_at", { ascending: false })
      .limit(200),
    sb.from("reviews").select("id", { count: "exact", head: true }).eq("is_approved", false),
  ]);
  if (error) throw new Error(error.message);
  const reviews = (data ?? []) as unknown as Row[];

  return (
    <>
      <PageTitle>Đánh giá</PageTitle>
      <nav className="mb-5 flex gap-2 text-sm">
        {[
          { v: "cho-duyet", label: "Chờ duyệt", n: pending ?? 0 },
          { v: "da-duyet", label: "Đang hiển thị" },
        ].map((t) => (
          <Link
            key={t.v}
            href={t.v === "cho-duyet" ? "/admin/danh-gia" : "/admin/danh-gia?tab=da-duyet"}
            className={clsx(
              "rounded-full border px-3.5 py-1.5",
              tab === t.v ? "border-cream bg-cream text-ink" : "border-cream/15 text-muted hover:text-cream",
            )}
          >
            {t.label}
            {t.n != null && <span className="ml-1 tabular-nums opacity-70">{t.n}</span>}
          </Link>
        ))}
      </nav>

      {!reviews.length ? (
        <Empty>{tab === "cho-duyet" ? "Không có đánh giá nào chờ duyệt." : "Chưa có đánh giá nào được hiển thị."}</Empty>
      ) : (
        <div className="grid gap-3">
          {reviews.map((r) => (
            <Card key={r.id} className="flex flex-wrap gap-4 p-4">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span className="font-semibold">{r.author_name}</span>
                  <span className="text-amber-300" aria-label={`${r.rating} sao`}>
                    {"★".repeat(r.rating)}
                    <span className="text-cream/20">{"★".repeat(5 - r.rating)}</span>
                  </span>
                  <span className="text-sm text-muted">{formatDateTime(r.created_at)}</span>
                </div>
                {r.products && (
                  <Link href={`/san-pham/${r.products.slug}`} target="_blank" className="text-sm text-accent hover:underline">
                    {r.products.name}
                  </Link>
                )}
                {r.content && <p className="mt-2 text-cream/90">{r.content}</p>}
                {r.image_url && (
                  <a href={r.image_url} target="_blank" rel="noreferrer" className="mt-2 inline-block text-sm text-muted underline">
                    Xem ảnh khách gửi
                  </a>
                )}
              </div>
              <div className="flex items-start gap-2">
                <form action={setReviewApproved}>
                  <input type="hidden" name="id" value={r.id} />
                  <input type="hidden" name="approved" value={String(!r.is_approved)} />
                  <SubmitButton
                    pendingText={r.is_approved ? "Đang ẩn…" : "Đang duyệt…"}
                    className={clsx(
                      "rounded-full px-4 py-1.5 text-sm font-semibold disabled:opacity-70",
                      r.is_approved ? "border border-cream/15 text-cream hover:border-cream/40" : "bg-emerald-400 text-ink",
                    )}
                  >
                    {r.is_approved ? "Ẩn" : "Duyệt"}
                  </SubmitButton>
                </form>
                <form action={deleteReview}>
                  <input type="hidden" name="id" value={r.id} />
                  <ConfirmButton message={`Xoá vĩnh viễn đánh giá của ${r.author_name}?`}>Xoá</ConfirmButton>
                </form>
              </div>
            </Card>
          ))}
        </div>
      )}
    </>
  );
}
