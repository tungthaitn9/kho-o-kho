import Link from "next/link";
import { Suspense } from "react";
import { signOut } from "@/app/admin/actions";
import { AdminNav } from "@/components/admin/AdminNav";
import { NavProgress, PageWaiting } from "@/components/ui/NavProgress";
import { site } from "@/lib/site";
import { requireAdmin } from "@/lib/supabase/auth";
import { SubmitButton } from "@/components/admin/SubmitButton";

async function Account() {
  const { email } = await requireAdmin();
  return (
    <form action={signOut} className="flex items-center gap-3 text-sm text-muted">
      <span className="hidden sm:inline">{email}</span>
      <SubmitButton pendingText="Đang thoát…" className="rounded-full border border-cream/15 px-3 py-1.5 text-cream hover:border-accent">
        Đăng xuất
      </SubmitButton>
    </form>
  );
}

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="sticky top-0 z-20 border-b border-cream/10 bg-ink">
        <Suspense>
          <NavProgress />
        </Suspense>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3">
          <Link href="/admin" className="font-display text-lg font-extrabold">
            {site.name} <span className="text-accent">Admin</span>
          </Link>
          <Suspense>
            <AdminNav />
          </Suspense>
          <div className="ml-auto flex items-center gap-4">
            <Link href="/" target="_blank" className="text-sm text-muted hover:text-cream">
              Xem web ↗
            </Link>
            <Suspense>
              <Account />
            </Suspense>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-6xl px-5 py-8">
        <Suspense fallback={<PageWaiting />}>{children}</Suspense>
      </div>
    </>
  );
}
