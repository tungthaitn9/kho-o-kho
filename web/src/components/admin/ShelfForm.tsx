"use client";

import { useState, useTransition } from "react";
import { saveShelf } from "@/app/admin/actions";
import { SHELF_MAX_ITEMS, SHELF_WOODS, type ShelfSettings } from "@/lib/stage";
import { Section, SelectRow, ToggleRow } from "./stage-controls";
import { Spinner } from "./SubmitButton";
import { inputCls } from "./ui";

export type ShelfProductOption = { slug: string; name: string; image?: string; accent: string; published: boolean };

const PER_ROW = { "3": "3 món", "4": "4 món", "5": "5 món" } as const;

/** Admin → Kệ trưng bày: bật/tắt kệ, chữ tiêu đề, chọn món và thứ tự trên kệ. */
export function ShelfForm({ initial, products }: { initial: ShelfSettings; products: ShelfProductOption[] }) {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  const [show, setShow] = useState(initial.show);
  const [eyebrow, setEyebrow] = useState(initial.eyebrow);
  const [title, setTitle] = useState(initial.title);
  const [subtitle, setSubtitle] = useState(initial.subtitle);
  const [wood, setWood] = useState(initial.wood);
  const [perRow, setPerRow] = useState(String(initial.perRow) as keyof typeof PER_ROW);
  // chưa chọn món nào = cả cửa hàng; ở form thì hiện sẵn danh sách đang bán để sắp xếp
  const [slugs, setSlugs] = useState<string[]>(() =>
    initial.slugs.length ? initial.slugs.filter((s) => bySlug.has(s)) : products.filter((p) => p.published).map((p) => p.slug),
  );
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const value: ShelfSettings = { show, eyebrow, title, subtitle, slugs, wood, perRow: Number(perRow) };
  const json = JSON.stringify(value);
  const [saved, setSaved] = useState(() => JSON.stringify({ ...initial, slugs: slugs }));
  const dirty = json !== saved;

  const off = products.filter((p) => !slugs.includes(p.slug));
  const move = (i: number, d: -1 | 1) =>
    setSlugs((xs) => {
      const j = i + d;
      if (j < 0 || j >= xs.length) return xs;
      const next = [...xs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });

  const save = () =>
    startSaving(async () => {
      const r = await saveShelf(value);
      setStatus(r);
      if (r.ok) setSaved(json);
    });

  const iconBtn =
    "grid size-9 shrink-0 place-items-center rounded-lg border border-cream/15 text-muted hover:border-cream/40 hover:text-cream disabled:opacity-30";
  const thumb = (p: ShelfProductOption) => (
    <span className="grid size-10 shrink-0 place-items-center overflow-hidden rounded-lg" style={{ background: p.accent }}>
      {/* eslint-disable-next-line @next/next/no-img-element -- ảnh nhỏ trong admin */}
      {p.image ? <img src={p.image} alt="" className="h-full w-full object-contain" /> : <span className="text-xs">🫙</span>}
    </span>
  );

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
        <Section title={`Món trên kệ (${slugs.length}/${SHELF_MAX_ITEMS})`}>
          {slugs.length === 0 ? (
            <p className="text-sm text-muted">Chưa có món nào. Thêm từ danh sách bên dưới.</p>
          ) : (
            <ol className="space-y-2">
              {slugs.map((slug, i) => {
                const p = bySlug.get(slug)!;
                return (
                  <li key={slug} className="flex items-center gap-2">
                    <span className="w-5 shrink-0 text-right text-xs text-muted">{i + 1}</span>
                    {thumb(p)}
                    <span className="min-w-0 flex-1 truncate text-sm">
                      {p.name}
                      {!p.published && <span className="ml-2 text-xs text-accent">đang ẩn — sẽ không hiện</span>}
                    </span>
                    <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Đưa lên" className={iconBtn}>
                      ↑
                    </button>
                    <button type="button" onClick={() => move(i, 1)} disabled={i === slugs.length - 1} aria-label="Đưa xuống" className={iconBtn}>
                      ↓
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlugs((xs) => xs.filter((x) => x !== slug))}
                      aria-label={`Bỏ ${p.name} khỏi kệ`}
                      className={`${iconBtn} hover:text-accent`}
                    >
                      ✕
                    </button>
                  </li>
                );
              })}
            </ol>
          )}

          {off.length > 0 && (
            <div className="border-t border-cream/10 pt-3">
              <p className="mb-2 text-xs text-muted">Bấm để đặt thêm lên kệ</p>
              <div className="flex flex-wrap gap-2">
                {off.map((p) => (
                  <button
                    key={p.slug}
                    type="button"
                    disabled={slugs.length >= SHELF_MAX_ITEMS}
                    onClick={() => setSlugs((xs) => [...xs, p.slug])}
                    className="flex items-center gap-2 rounded-full border border-cream/15 py-1 pr-3 pl-1 text-sm hover:border-cream/40 disabled:opacity-40"
                  >
                    {thumb(p)}+ {p.name}
                  </button>
                ))}
              </div>
            </div>
          )}
          <p className="text-xs text-muted">Thêm sản phẩm mới ở mục Sản phẩm, rồi quay lại đây để đặt lên kệ.</p>
        </Section>

        <Section title="Cách hiển thị">
          <ToggleRow label="Hiện kệ trên trang chủ" hint="Tắt thì trang chủ hiện lại video giới thiệu" checked={show} onChange={setShow} />
          <SelectRow label="Màu gỗ" value={wood} options={SHELF_WOODS} onChange={setWood} />
          <SelectRow label="Món mỗi tầng" value={perRow} options={PER_ROW} onChange={setPerRow} />
          <label className="block space-y-1 text-sm">
            <span className="text-cream/80">Dòng chữ nhỏ</span>
            <input value={eyebrow} onChange={(e) => setEyebrow(e.target.value)} maxLength={40} className={inputCls} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-cream/80">Tiêu đề</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} maxLength={80} className={inputCls} />
          </label>
          <label className="block space-y-1 text-sm">
            <span className="text-cream/80">Mô tả</span>
            <textarea value={subtitle} onChange={(e) => setSubtitle(e.target.value)} maxLength={200} rows={3} className={inputCls} />
          </label>
          <p className="text-xs text-muted">Điện thoại luôn xếp 2 món mỗi tầng, máy tính bảng 3 món.</p>
        </Section>
      </div>

      {status && (
        <p role="status" className={`rounded-lg px-3 py-2 text-sm ${status.ok ? "bg-emerald-400/15 text-emerald-300" : "bg-accent/15 text-cream"}`}>
          {status.message}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-4">
        <button
          type="button"
          disabled={saving || !dirty || (show && slugs.length === 0)}
          onClick={save}
          className="w-full rounded-full bg-accent py-3 font-semibold text-ink disabled:opacity-50 sm:w-auto sm:px-8"
        >
          {saving ? (
            <span className="inline-flex items-center justify-center gap-2">
              <Spinner />
              Đang lưu…
            </span>
          ) : dirty ? (
            "Lưu kệ trưng bày"
          ) : (
            "Đã lưu"
          )}
        </button>
        <a href="/#shelf-title" target="_blank" className="text-sm text-muted hover:text-cream">
          Xem kệ trên trang chủ ↗
        </a>
      </div>
    </div>
  );
}
