"use client";

import { submitKeepingValues } from "@/lib/form";
import { useActionState, useState } from "react";
import { createProduct } from "@/app/admin/actions";
import { Card, Field, inputCls } from "./ui";
import { Spinner } from "./SubmitButton";

/** Tạo nhanh sản phẩm: tên + một quy cách + giá. Phần còn lại điền ở trang sửa. */
export function NewProductForm() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState(createProduct, null);

  if (!open) {
    return (
      <button onClick={() => setOpen(true)} className="rounded-full bg-accent px-5 py-2 text-sm font-semibold text-ink">
        + Thêm sản phẩm
      </button>
    );
  }
  return (
    <Card className="mb-5 w-full p-5">
      <form onSubmit={submitKeepingValues(action)} className="grid gap-4 sm:grid-cols-[2fr_1fr_1fr_auto] sm:items-end">
        <Field label="Tên sản phẩm">
          <input name="name" required autoFocus placeholder="Khô cá lóc" className={inputCls} />
        </Field>
        <Field label="Quy cách">
          <input name="label" required defaultValue="Hũ 200g" className={inputCls} />
        </Field>
        <Field label="Giá bán (đồng)">
          <input name="price" required inputMode="numeric" placeholder="99000" className={inputCls} />
        </Field>
        <div className="flex gap-2 pb-px">
          <button disabled={pending} className="rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-ink disabled:opacity-60">
            {pending ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Spinner />
                Đang tạo…
              </span>
            ) : (
              "Tạo"
            )}
          </button>
          <button type="button" onClick={() => setOpen(false)} className="rounded-full px-3 py-2.5 text-sm text-muted hover:text-cream">
            Huỷ
          </button>
        </div>
      </form>
      <p className="mt-3 text-xs text-muted">
        Sản phẩm mới được tạo ở trạng thái <b>đang ẩn</b>. Điền mô tả, ảnh rồi bật &quot;Hiện trên web&quot; khi đã sẵn sàng.
      </p>
      {state && !state.ok && <p role="alert" className="mt-3 rounded-lg bg-accent/15 px-3 py-2 text-sm">{state.message}</p>}
    </Card>
  );
}
