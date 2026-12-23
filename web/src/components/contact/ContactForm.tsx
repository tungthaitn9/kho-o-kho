"use client";

import { useActionState, useEffect, useRef } from "react";
import { sendContactMessage, type ContactState } from "@/actions/contact";
import { focusInvalid, submitKeepingValues } from "@/lib/form";

const field =
  "mt-1.5 w-full rounded-2xl border border-cream/15 bg-ink px-4 outline-none transition-colors focus:border-accent aria-[invalid=true]:border-[#ff7a62]";

/** Form để lại lời nhắn. preview: trong admin xem trước thì không gửi thật. */
export function ContactForm({ success, preview = false }: { success: string; preview?: boolean }) {
  const [state, action, pending] = useActionState<ContactState, FormData>(sendContactMessage, null);
  // thời điểm mở form (chống bot điền ngay); đặt sau khi vào trang để không lệch với bản dựng sẵn
  const openedAt = useRef(0);
  useEffect(() => {
    openedAt.current = Date.now();
  }, []);
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state && !state.ok) focusInvalid(form.current);
  }, [state]);
  const err = state && !state.ok ? state : null;

  if (state?.ok) {
    return (
      <div role="status" className="mt-6 flex items-start gap-3 rounded-2xl border border-emerald-400/30 bg-emerald-400/10 p-5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full bg-emerald-400 text-ink">✓</span>
        <p className="pt-1 font-medium">{success}</p>
      </div>
    );
  }

  return (
    <form
      ref={form}
      action={action} // giữ action để gửi được cả khi trang chưa nạp xong JavaScript
      onSubmit={(e) => {
        if (preview) return e.preventDefault();
        submitKeepingValues((fd) => {
          fd.set("t", String(openedAt.current));
          action(fd);
        })(e);
      }}
      className="mt-6 space-y-4"
    >
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-sm text-cream/70">Tên của bạn</span>
          <input name="name" required autoComplete="name" aria-invalid={Boolean(err?.fieldErrors?.name)} className={`${field} h-12`} />
          {err?.fieldErrors?.name && <span className="mt-1 block text-xs text-[#ff7a62]">{err.fieldErrors.name[0]}</span>}
        </label>
        <label className="block">
          <span className="text-sm text-cream/70">Số điện thoại</span>
          <input
            name="phone"
            type="tel"
            required
            autoComplete="tel"
            inputMode="tel"
            aria-invalid={Boolean(err?.fieldErrors?.phone)}
            className={`${field} h-12`}
          />
          {err?.fieldErrors?.phone && <span className="mt-1 block text-xs text-[#ff7a62]">{err.fieldErrors.phone[0]}</span>}
        </label>
      </div>
      <label className="block">
        <span className="text-sm text-cream/70">Lời nhắn</span>
        <textarea
          name="message"
          rows={4}
          required
          maxLength={1000}
          placeholder="Ví dụ: Mình muốn đặt 30 hộp quà Tết in logo công ty…"
          aria-invalid={Boolean(err?.fieldErrors?.message)}
          className={`${field} resize-y py-3 placeholder:text-cream/30`}
        />
        {err?.fieldErrors?.message && <span className="mt-1 block text-xs text-[#ff7a62]">{err.fieldErrors.message[0]}</span>}
      </label>
      {err && !err.fieldErrors && (
        <p role="alert" className="text-sm text-[#ff7a62]">
          {err.error}
        </p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="h-13 w-full rounded-full bg-accent px-8 font-semibold text-ink transition-[filter,opacity] hover:brightness-110 disabled:opacity-50 sm:w-auto"
      >
        {pending ? "Đang gửi…" : "Gửi lời nhắn"}
      </button>
    </form>
  );
}
