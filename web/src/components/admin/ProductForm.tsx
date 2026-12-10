"use client";

import { startTransition, useActionState, useState } from "react";
import { saveProduct } from "@/app/admin/actions";
import type { StageSettings, StageTemplate } from "@/lib/stage";
import type { Ingredient } from "@/lib/types";
import { ProductEffectCard } from "./ProductEffectCard";
import { Card, Field, inputCls } from "./ui";
import { Spinner } from "./SubmitButton";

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

        <VariantsEditor key={p.product_variants.map((v) => v.id).join()} variants={p.product_variants} />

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
              <span className="block font-medium">Hiện trên web</span>
              <span className="text-xs text-muted">Tắt để ẩn: khách không thấy, không đặt được</span>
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
            {pending ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Spinner />
                Đang lưu…
              </span>
            ) : (
              "Lưu thay đổi"
            )}
          </button>
        </Card>
      </div>
    </form>
  );
}

type Variant = EditableProduct["product_variants"][number];
type Row = Omit<Variant, "id" | "sku" | "weight_g"> & { key: string; sku?: string };

/**
 * Danh sách quy cách: thêm dòng mới (khoá "new-N", server tạo SKU) hoặc bỏ dòng cũ (gửi remove_variant).
 * Được gắn key theo danh sách id, nên lưu xong (có id thật) thì tự dựng lại.
 */
function VariantsEditor({ variants }: { variants: Variant[] }) {
  const [rows, setRows] = useState<Row[]>(() => variants.map(({ id, ...v }) => ({ ...v, key: id })));
  const [removed, setRemoved] = useState<string[]>([]);
  const [defaultKey, setDefaultKey] = useState(() => variants.find((v) => v.is_default)?.id ?? variants[0]?.id ?? "");
  const [seq, setSeq] = useState(1);

  const add = () => {
    const key = `new-${seq}`;
    setSeq(seq + 1);
    setRows([...rows, { key, label: "", price: 0, compare_at_price: null, stock: 0, is_default: false }]);
    if (!rows.length) setDefaultKey(key);
  };
  const remove = (key: string) => {
    const left = rows.filter((r) => r.key !== key);
    setRows(left);
    if (!key.startsWith("new-")) setRemoved([...removed, key]);
    if (key === defaultKey) setDefaultKey(left[0]?.key ?? "");
  };

  return (
    <Card className="p-5">
      <h2 className="mb-1 font-semibold">Quy cách và giá</h2>
      <p className="mb-4 text-sm text-muted">
        Mỗi quy cách là một lựa chọn khi mua (ví dụ Hũ 200g, Hũ 500g). Giá tính bằng đồng; giá gạch để trống nếu không giảm.
      </p>
      {removed.map((id) => (
        <input key={id} type="hidden" name="remove_variant" value={id} />
      ))}
      <div className="space-y-3">
        {rows.map((v) => (
          <div key={v.key} className="grid gap-3 rounded-xl border border-cream/10 p-3 sm:grid-cols-[1.3fr_1fr_1fr_0.7fr_auto_auto] sm:items-end">
            <input type="hidden" name="variant_id" value={v.key} />
            <Field label="Quy cách" hint={v.sku ? `SKU ${v.sku}` : "Mới: lưu để tạo SKU"}>
              <input name={`label_${v.key}`} defaultValue={v.label} required placeholder="Hũ 200g" className={inputCls} />
            </Field>
            <Field label="Giá bán" hint=" ">
              <input name={`price_${v.key}`} defaultValue={v.price || ""} inputMode="numeric" required placeholder="129000" className={inputCls} />
            </Field>
            <Field label="Giá gạch" hint=" ">
              <input name={`compare_${v.key}`} defaultValue={v.compare_at_price ?? ""} inputMode="numeric" className={inputCls} />
            </Field>
            <Field label="Tồn kho" hint=" ">
              <input name={`stock_${v.key}`} defaultValue={v.stock ?? 0} inputMode="numeric" className={inputCls} />
            </Field>
            <label className="flex items-center gap-2 pb-7 text-sm text-muted">
              <input
                type="radio"
                name="default_variant"
                value={v.key}
                checked={v.key === defaultKey}
                onChange={() => setDefaultKey(v.key)}
                className="accent-[var(--accent)]"
              />
              Mặc định
            </label>
            <button
              type="button"
              onClick={() => remove(v.key)}
              disabled={rows.length < 2}
              title={rows.length < 2 ? "Cần ít nhất một quy cách" : "Bỏ quy cách này (áp dụng khi bấm Lưu)"}
              className="mb-6 rounded-full px-3 py-1.5 text-sm text-muted hover:text-accent disabled:opacity-30 disabled:hover:text-muted"
            >
              Bỏ
            </button>
          </div>
        ))}
      </div>
      <button type="button" onClick={add} className="mt-3 rounded-full border border-cream/15 px-4 py-1.5 text-sm hover:border-accent">
        + Thêm quy cách
      </button>
      {removed.length > 0 && <p className="mt-2 text-xs text-muted">Đã bỏ {removed.length} quy cách. Bấm &quot;Lưu thay đổi&quot; để áp dụng.</p>}
    </Card>
  );
}
