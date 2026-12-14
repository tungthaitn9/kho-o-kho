import type { Metadata } from "next";
import clsx from "clsx";
import Link from "next/link";
import { deleteMessage, setMessageHandled } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { ContactEditor } from "@/components/admin/ContactEditor";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { Card, Empty } from "@/components/admin/ui";
import { formatDateTime } from "@/lib/admin";
import { normalizeSettings } from "@/lib/stage";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Liên hệ" };

type Message = { id: string; name: string; phone: string; message: string; handled: boolean; created_at: string };

export default async function ContactAdminPage({ searchParams }: PageProps<"/admin/lien-he">) {
  const { sb } = await requireAdmin();
  const tab = (await searchParams).tab === "loi-nhan" ? "messages" : "settings";

  const [s, unread] = await Promise.all([
    sb.from("stage_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("contact_messages").select("id", { count: "exact", head: true }).eq("handled", false),
  ]);
  const noTable = Boolean(unread.error);

  return (
    <>
      <div className="mb-4 flex flex-wrap items-end gap-x-6 gap-y-3">
        <div className="mr-auto">
          <h1 className="font-display text-2xl font-extrabold md:text-[28px]">Liên hệ</h1>
          <p className="mt-0.5 text-sm text-muted">
            Số hotline, Zalo, địa chỉ dùng chung cả web. Xem trang:{" "}
            <a href="/lien-he" target="_blank" className="font-medium text-accent hover:underline">
              /lien-he ↗
            </a>
          </p>
        </div>
        <nav className="flex rounded-xl bg-black/5 p-1 text-sm font-medium">
          {[
            { key: "settings", href: "/admin/lien-he", label: "Thông tin & trang" },
            { key: "messages", href: "/admin/lien-he?tab=loi-nhan", label: "Lời nhắn", n: unread.count ?? 0 },
          ].map((t) => (
            <Link
              key={t.key}
              href={t.href}
              className={clsx(
                "rounded-lg px-4 py-1.5 transition-colors",
                tab === t.key ? "bg-ink-2 text-cream shadow-sm" : "text-muted hover:text-cream",
              )}
            >
              {t.label}
              {t.n ? <span className="ml-1.5 rounded-full bg-accent px-1.5 py-px text-[11px] font-semibold text-white">{t.n}</span> : null}
            </Link>
          ))}
        </nav>
      </div>

      {tab === "settings" ? (
        <ContactEditor
          initial={normalizeSettings(s.data).contact}
          noColumn={!s.error && s.data != null && !("contact" in s.data)}
        />
      ) : noTable ? (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          Supabase chưa có hộp lời nhắn. Chạy file <code>supabase/contact.sql</code> trong Supabase → SQL Editor rồi tải lại trang.
        </p>
      ) : (
        <Messages sb={sb} />
      )}
    </>
  );
}

async function Messages({ sb }: { sb: Awaited<ReturnType<typeof requireAdmin>>["sb"] }) {
  const { data, error } = await sb
    .from("contact_messages")
    .select("id, name, phone, message, handled, created_at")
    .order("handled")
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  const list = (data ?? []) as Message[];
  if (!list.length) return <Empty>Chưa có lời nhắn nào. Khách gửi ở trang Liên hệ sẽ hiện ở đây (và báo qua Telegram nếu đã cài).</Empty>;

  return (
    <div className="grid gap-3 xl:grid-cols-2">
      {list.map((m) => (
        <Card key={m.id} className={clsx("flex flex-col gap-3 p-5", m.handled && "opacity-60")}>
          <div className="flex flex-wrap items-start gap-x-3 gap-y-1">
            <div className="mr-auto">
              <p className="font-semibold">
                {m.name}
                {!m.handled && <span className="ml-2 rounded-full bg-accent/10 px-2 py-0.5 text-[11px] font-semibold text-accent">Mới</span>}
              </p>
              <a href={`tel:${m.phone}`} className="text-sm text-muted hover:text-cream">
                {m.phone}
              </a>
            </div>
            <span className="text-xs text-muted">{formatDateTime(m.created_at)}</span>
          </div>
          <p className="whitespace-pre-line rounded-xl bg-ink p-3 text-[15px] leading-relaxed">{m.message}</p>
          <div className="flex flex-wrap items-center gap-2">
            <a
              href={`tel:${m.phone}`}
              className="rounded-full border border-cream/15 px-4 py-1.5 text-sm font-semibold hover:border-accent hover:text-accent"
            >
              Gọi lại
            </a>
            <a
              href={`https://zalo.me/${m.phone.replace(/^\+84/, "0").replace(/\D/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-cream/15 px-4 py-1.5 text-sm font-semibold hover:border-accent hover:text-accent"
            >
              Zalo
            </a>
            <form action={setMessageHandled} className="ml-auto">
              <input type="hidden" name="id" value={m.id} />
              <input type="hidden" name="handled" value={String(!m.handled)} />
              <SubmitButton
                pendingText="Đang lưu…"
                className={clsx(
                  "rounded-full px-4 py-1.5 text-sm font-semibold disabled:opacity-70",
                  m.handled ? "border border-cream/15 text-muted hover:text-cream" : "bg-emerald-600 text-white hover:bg-emerald-700",
                )}
              >
                {m.handled ? "Đánh dấu chưa xử lý" : "✓ Đã xử lý"}
              </SubmitButton>
            </form>
            <form action={deleteMessage}>
              <input type="hidden" name="id" value={m.id} />
              <ConfirmButton message={`Xoá vĩnh viễn lời nhắn của ${m.name}?`}>Xoá</ConfirmButton>
            </form>
          </div>
        </Card>
      ))}
    </div>
  );
}
