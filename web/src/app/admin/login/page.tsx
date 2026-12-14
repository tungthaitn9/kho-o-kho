import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginForm } from "@/components/admin/LoginForm";
import { site } from "@/lib/site";

export const metadata: Metadata = { title: "Đăng nhập" };

export default function LoginPage() {
  return (
    <div data-admin-light className="grid min-h-dvh place-items-center px-5">
      <div className="w-full max-w-sm rounded-2xl border border-cream/[.08] bg-ink-2 p-7 shadow-[0_1px_2px_rgba(0,0,0,.04),0_8px_30px_rgba(0,0,0,.06)]">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent">{site.name}</p>
        <h1 className="mt-2 font-display text-3xl font-extrabold">Quản trị</h1>
        <Suspense>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
