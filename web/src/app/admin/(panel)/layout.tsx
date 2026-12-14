import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { NavProgress, PageWaiting } from "@/components/ui/NavProgress";
import { site } from "@/lib/site";
import { requireAdmin } from "@/lib/supabase/auth";

async function Account({ compact }: { compact?: boolean }) {
  const { email } = await requireAdmin();
  return (
    <form action={signOut} className={compact ? "flex items-center" : "flex items-center gap-2"}>
      {!compact && (
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-accent/10 text-sm font-bold uppercase text-accent" aria-hidden>
          {email?.[0] ?? "A"}
        </span>
      )}
      {!compact && <span className="min-w-0 flex-1 truncate text-[13px] text-muted">{email}</span>}
      <SubmitButton
        pendingText="…"
        className="shrink-0 rounded-lg px-2 py-1.5 text-[13px] font-medium text-muted hover:bg-black/5 hover:text-cream"
      >
        Đăng xuất
      </SubmitButton>
    </form>
  );
}

function Brand() {
  return (
    <Link href="/admin" className="flex items-center gap-2.5">
      <span className="grid size-8 place-items-center rounded-lg bg-accent font-display text-sm font-extrabold text-white">K</span>
      <span className="leading-tight">
        <span className="block font-display text-[15px] font-extrabold">{site.name}</span>
        <span className="block text-[11px] text-muted">Quản trị cửa hàng</span>
      </span>
    </Link>
  );
}

/** Khung admin: nền sáng, menu trái (máy tính) / thanh trên (điện thoại). */
export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <div data-admin-light className="min-h-dvh lg:grid lg:grid-cols-[240px_minmax(0,1fr)]">
      <Suspense>
        <NavProgress />
      </Suspense>

      {/* máy tính: cột menu cố định */}
      <aside className="sticky top-0 hidden h-dvh flex-col border-r border-cream/[.08] bg-ink-2 px-3 py-5 lg:flex">
        <div className="mb-7 px-2">
          <Brand />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          <Suspense>
            <AdminNav />
          </Suspense>
        </div>
        <div className="space-y-2 border-t border-cream/[.08] pt-3">
          <Link
            href="/"
            target="_blank"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-[13px] font-medium text-cream/75 hover:bg-black/[.04] hover:text-cream"
          >
            Xem trang web <span aria-hidden>↗</span>
          </Link>
          <div className="px-1">
            <Suspense>
              <Account />
            </Suspense>
          </div>
        </div>
      </aside>

      {/* điện thoại: thanh trên */}
      <header className="sticky top-0 z-20 border-b border-cream/[.08] bg-ink-2/95 px-4 pt-3 backdrop-blur lg:hidden">
        <div className="mb-2 flex items-center gap-3">
          <Brand />
          <Link href="/" target="_blank" className="ml-auto text-[13px] font-medium text-muted">
            Xem web ↗
          </Link>
          <Suspense>
            <Account compact />
          </Suspense>
        </div>
        <Suspense>
          <AdminNav variant="top" />
        </Suspense>
      </header>

      <main className="min-w-0 px-4 py-6 md:px-8">
        <div className="mx-auto max-w-[1400px]">
          <Suspense fallback={<PageWaiting />}>{children}</Suspense>
        </div>
      </main>
    </div>
  );
}
