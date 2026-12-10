"use client";

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { SubmitButton } from "./SubmitButton";
import { signIn, signOut } from "@/app/admin/actions";
import { Field, inputCls } from "./ui";
import { Spinner } from "./SubmitButton";

const notes: Record<string, string> = {
  config: "Chưa cấu hình Supabase: điền NEXT_PUBLIC_SUPABASE_URL và NEXT_PUBLIC_SUPABASE_ANON_KEY trong .env.local.",
  forbidden: "Tài khoản đang đăng nhập chưa có quyền admin. Thêm tài khoản vào bảng admins rồi đăng nhập lại.",
};

export function LoginForm() {
  const [state, action, pending] = useActionState(signIn, null);
  const e = useSearchParams().get("e");
  const note = state?.message ?? (e ? notes[e] : undefined);

  return (
    <>
      <form action={action} className="mt-6 space-y-4">
        <Field label="Email">
          <input name="email" type="email" required autoComplete="username" className={inputCls} />
        </Field>
        <Field label="Mật khẩu">
          <input name="password" type="password" required autoComplete="current-password" className={inputCls} />
        </Field>
        {note && (
          <p role="alert" className="rounded-lg bg-accent/15 px-3 py-2 text-sm text-cream">
            {note}
          </p>
        )}
        <button
          disabled={pending}
          className="w-full rounded-full bg-accent py-3 font-semibold text-ink transition-opacity disabled:opacity-60"
        >
          {pending ? (
            <span className="inline-flex items-center justify-center gap-2">
              <Spinner />
              Đang đăng nhập…
            </span>
          ) : (
            "Đăng nhập"
          )}
        </button>
      </form>
      {e === "forbidden" && (
        <form action={signOut} className="mt-3 text-center">
          <SubmitButton pendingText="Đang đăng xuất…" className="text-sm text-muted underline">
            Đăng xuất tài khoản hiện tại
          </SubmitButton>
        </form>
      )}
    </>
  );
}
