"use client";

import { startTransition, useActionState, useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import type { StageSettings, StageTemplate } from "@/lib/stage";
import type { Ingredient } from "@/lib/types";
import { ProductEffectCard } from "./ProductEffectCard";
import { Card, Field, inputCls } from "./ui";

export type EditableProduct = {
  id: string;
  slug: string;
  name: string;
  flavor: string | null;
  short_desc: string | null;
  description: string | null;
  ingredients: string | null;
  storage_guide: string | null;
  badge: string | null;
  spice_level: number;
  sort_order: number;
  is_published: boolean;
  is_featured: boolean;
  accent_color: string;
  accent_deep: string;
  particles: Ingredient[] | null;
  stage_template_id: string | null;
  stage_word: string | null;
  product_variants: {
    id: string;
    sku: string;
    label: string;
    weight_g: number | null;
    price: number;
    compare_at_price: number | null;
    stock: number | null;
    is_default: boolean;
  }[];
};

const spice = ["Không cay", "Cay nhẹ", "Cay vừa", "Rất cay"];

export function ProductForm({
  product: p,
  stage,
}: {
  product: EditableProduct;
  stage: { templates: StageTemplate[]; settings: StageSettings };
}) {
  const [state, action, pending] = useActionState(saveProduct, null);
  const [shortLen, setShortLen] = useState(p.short_desc?.length ?? 0);
  const defaultId = p.product_variants.find((v) => v.is_default)?.id ?? p.product_variants[0]?.id;

  return (
    <form
      // Tự gửi thay vì action={...}: React mặc định xoá form sau khi gửi, lỗi thì mất phần vừa sửa
      onSubmit={(e) => {
        e.preventDefault();
        const fd = new FormData(e.currentTarget);
        startTransition(() => action(fd));
      }}
      className="grid gap-5 lg:grid-cols-[1fr_340px]"
    >
      <input type="hidden" name="id" value={p.id} />

      <div className="space-y-5">
        <Card className="space-y-4 p-5">
          <h2 className="font-semibold">Thông tin</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tên sản phẩm">
              <input name="name" defaultValue={p.name} required className={inputCls} />
            </Field>
            <Field label="Dòng phụ trên banner" hint="Ví dụ: Sa tế cay nồng">
              <input name="flavor" defaultValue={p.flavor ?? ""} className={inputCls} />
            </Field>
          </div>
          <Field
            label="Mô tả ngắn"
            hint={
              <span className={shortLen > 160 ? "text-accent" : undefined}>
                {shortLen}/160 ký tự. Hiện trên Google và mạng xã hội.
              </span>
            }
          >
            <textarea
              name="short_desc"
              defaultValue={p.short_desc ?? ""}
              rows={3}
              required
              onChange={(e) => setShortLen(e.target.value.length)}
              className={inputCls}
            />
          </Field>
          <Field label="Mô tả chi tiết" hint="Cách đoạn bằng một dòng trống.">
            <textarea name="description" defaultValue={p.description ?? ""} rows={8} className={inputCls} />
          </Field>
          <Field label="Thành phần">
            <textarea name="ingredients" defaultValue={p.ingredients ?? ""} rows={2} className={inputCls} />
          </Field>
          <Field label="Hướng dẫn bảo quản">
            <textarea name="storage_guide" defaultValue={p.storage_guide ?? ""} rows={2} className={inputCls} />
          </Field>
        </Card>

        <Card className="p-5">
          <h2 className="mb-1 font-semibold">Quy cách và giá</h2>
          <p className="mb-4 text-sm text-muted">Giá tính bằng đồng. Giá gạch để trống nếu không giảm giá.</p>
          <div className="space-y-3">
            {p.product_variants.map((v) => (
              <div key={v.id} className="grid gap-3 rounded-xl border border-cream/10 p-3 sm:grid-cols-[1.3fr_1fr_1fr_0.7fr_auto] sm:items-end">
                <input type="hidden" name="variant_id" value={v.id} />
                <Field label="Quy cách" hint={`SKU ${v.sku}`}>
                  <input name={`label_${v.id}`} defaultValue={v.label} required className={inputCls} />
                </Field>
                <Field label="Giá bán" hint=" ">
                  <input name={`price_${v.id}`} defaultValue={v.price} inputMode="numeric" required className={inputCls} />
                </Field>
                <Field label="Giá gạch" hint=" ">
                  <input name={`compare_${v.id}`} defaultValue={v.compare_at_price ?? ""} inputMode="numeric" className={inputCls} />
                </Field>
                <Field label="Tồn kho" hint=" ">
                  <input name={`stock_${v.id}`} defaultValue={v.stock ?? 0} inputMode="numeric" className={inputCls} />
                </Field>
                <label className="flex items-center gap-2 pb-7 text-sm text-muted">
                  <input type="radio" name="default_variant" value={v.id} defaultChecked={v.id === defaultId} className="accent-[var(--accent)]" />
                  Mặc định
                </label>
              </div>
            ))}
          </div>
        </Card>

        <ProductEffectCard
          slug={p.slug}
          accent={p.accent_color}
          accentDeep={p.accent_deep}
          particles={p.particles ?? []}
          templateId={p.stage_template_id}
          stageWord={p.stage_word ?? ""}
          name={p.name}
          templates={stage.templates}
          settings={stage.settings}
        />
      </div>

      <div className="space-y-5">
        <Card className="sticky top-20 space-y-4 p-5">
          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block font-medium">Đang bán</span>
              <span className="text-xs text-muted">Tắt để ẩn khỏi web</span>
            </span>
            <input type="checkbox" name="is_published" defaultChecked={p.is_published} className="size-5 accent-[var(--accent)]" />
          </label>
          <label className="flex items-center justify-between gap-3">
            <span>
              <span className="block font-medium">Nổi bật</span>
              <span className="text-xs text-muted">Lên banner khi cài đặt chọn &quot;chỉ sản phẩm nổi bật&quot;</span>
            </span>
            <input type="checkbox" name="is_featured" defaultChecked={p.is_featured} className="size-5 accent-[var(--accent)]" />
          </label>
          <Field label="Nhãn" hint="Ví dụ: Bán chạy, Mới. Để trống nếu không cần.">
            <input name="badge" defaultValue={p.badge ?? ""} className={inputCls} />
          </Field>
          <Field label="Độ cay">
            <select name="spice_level" defaultValue={p.spice_level} className={inputCls}>
              {spice.map((s, i) => (
                <option key={i} value={i}>
                  {i} — {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Thứ tự hiển thị" hint="Số nhỏ hiện trước.">
            <input name="sort_order" type="number" defaultValue={p.sort_order} className={inputCls} />
          </Field>

          {state && (
            <p role="status" className={`rounded-lg px-3 py-2 text-sm ${state.ok ? "bg-emerald-400/15 text-emerald-300" : "bg-accent/15 text-cream"}`}>
              {state.message}
            </p>
          )}
          <button disabled={pending} className="w-full rounded-full bg-accent py-3 font-semibold text-ink disabled:opacity-60">
            {pending ? "Đang lưu…" : "Lưu thay đổi"}
          </button>
        </Card>
      </div>
    </form>
  );
}
