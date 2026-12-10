"use client";

import { useState, useTransition } from "react";
import { saveMarquee } from "@/app/admin/actions";
import { Marquee } from "@/components/sections/Marquee";
import {
  DEFAULT_MARQUEE,
  MARQUEE_MAX_ITEMS,
  MARQUEE_MAX_LEN,
  MARQUEE_SPEEDS,
  type MarqueeSettings,
} from "@/lib/stage";
import { Section, SelectRow, ToggleRow } from "./stage-controls";
import { Spinner } from "./SubmitButton";
import { inputCls } from "./ui";

type Row = { id: number; text: string };
let nextId = 0;
const toRows = (items: string[]): Row[] => items.map((text) => ({ id: nextId++, text }));

/** Admin → Hiệu ứng → "Dải chữ chạy": sửa từng dòng, tốc độ, độ nghiêng; xem trước ngay bên dưới. */
export function MarqueeForm({ initial }: { initial: MarqueeSettings }) {
  const [show, setShow] = useState(initial.show);
  const [rows, setRows] = useState<Row[]>(() => toRows(initial.items));
  const [speed, setSpeed] = useState(initial.speed);
  const [tilt, setTilt] = useState(initial.tilt);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSaving] = useTransition();

  const value: MarqueeSettings = { show, items: rows.map((r) => r.text.trim()).filter(Boolean), speed, tilt };
  const json = JSON.stringify(value);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const dirty = json !== saved;

  const edit = (id: number, text: string) => setRows((rs) => rs.map((r) => (r.id === id ? { ...r, text } : r)));
  const remove = (id: number) => setRows((rs) => rs.filter((r) => r.id !== id));
  const move = (i: number, d: -1 | 1) =>
    setRows((rs) => {
      const j = i + d;
      if (j < 0 || j >= rs.length) return rs;
      const next = [...rs];
      [next[i], next[j]] = [next[j], next[i]];
      return next;
    });
  const add = () => setRows((rs) => [...rs, { id: nextId++, text: "" }]);

  const save = () =>
    startSaving(async () => {
      const r = await saveMarquee(value);
      setStatus(r);
      if (r.ok) setSaved(json);
    });

  const iconBtn = "grid size-9 shrink-0 place-items-center rounded-lg border border-cream/15 text-muted hover:border-cream/40 hover:text-cream disabled:opacity-30";

  return (
    <div className="space-y-4">
      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Section title="Các dòng chữ">
          <ol className="space-y-2">
            {rows.map((r, i) => (
              <li key={r.id} className="flex items-center gap-2">
                <span className="w-5 shrink-0 text-right text-xs text-muted">{i + 1}</span>
                <input
                  value={r.text}
                  onChange={(e) => edit(r.id, e.target.value)}
                  maxLength={MARQUEE_MAX_LEN}
                  placeholder="Ví dụ: Ship toàn quốc 2–4 ngày"
                  aria-label={`Dòng ${i + 1}`}
                  className={inputCls}
                />
                <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Đưa lên" className={iconBtn}>
                  ↑
                </button>
                <button type="button" onClick={() => move(i, 1)} disabled={i === rows.length - 1} aria-label="Đưa xuống" className={iconBtn}>
                  ↓
                </button>
                <button type="button" onClick={() => remove(r.id)} aria-label={`Xoá dòng ${i + 1}`} className={`${iconBtn} hover:text-accent`}>
                  ✕
                </button>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={add}
              disabled={rows.length >= MARQUEE_MAX_ITEMS}
              className="rounded-full border border-cream/15 px-4 py-1.5 text-sm hover:border-cream/40 disabled:opacity-40"
            >
              + Thêm dòng
            </button>
            <button type="button" onClick={() => setRows(toRows(DEFAULT_MARQUEE.items))} className="text-sm text-muted hover:text-cream">
              Về nội dung gốc
            </button>
            <span className="ml-auto text-xs text-muted">
              Tối đa {MARQUEE_MAX_ITEMS} dòng, mỗi dòng {MARQUEE_MAX_LEN} ký tự. Dòng để trống sẽ bị bỏ.
            </span>
          </div>
        </Section>

        <Section title="Cách hiển thị">
          <ToggleRow label="Hiện dải chữ" hint="Tắt thì ẩn hẳn khỏi trang chủ" checked={show} onChange={setShow} />
          <SelectRow label="Tốc độ chạy" value={speed} options={MARQUEE_SPEEDS} onChange={setSpeed} />
          <ToggleRow label="Nghiêng nhẹ" checked={tilt} onChange={setTilt} />
          <p className="text-xs text-muted">Màu nền tự đổi theo màu của sản phẩm đang hiện trên banner.</p>
        </Section>
      </div>

      <div>
        <p className="mb-2 text-xs text-muted">Xem trước</p>
        <div className="overflow-hidden rounded-xl bg-ink py-6">
          {value.show && value.items.length ? (
            <Marquee settings={value} />
          ) : (
            <p className="text-center text-sm text-muted">{value.show ? "Chưa có dòng chữ nào." : "Dải chữ đang tắt, trang chủ sẽ không hiện."}</p>
          )}
        </div>
      </div>

      {status && (
        <p role="status" className={`rounded-lg px-3 py-2 text-sm ${status.ok ? "bg-emerald-400/15 text-emerald-300" : "bg-accent/15 text-cream"}`}>
          {status.message}
        </p>
      )}
      <button
        type="button"
        disabled={saving || !dirty}
        onClick={save}
        className="w-full rounded-full bg-accent py-3 font-semibold text-ink disabled:opacity-50 sm:w-auto sm:px-8"
      >
        {saving ? (
          <span className="inline-flex items-center justify-center gap-2">
            <Spinner />
            Đang lưu…
          </span>
        ) : dirty ? (
          "Lưu dải chữ"
        ) : (
          "Đã lưu"
        )}
      </button>
    </div>
  );
}
