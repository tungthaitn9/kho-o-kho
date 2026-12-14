"use client";

import clsx from "clsx";
import Link from "next/link";
import { useEffect, useState, useTransition } from "react";
import { saveHome } from "@/app/admin/actions";
import {
  DEFAULT_HOME,
  HOME_LIMITS,
  HOME_SECTIONS,
  type HomeFaq,
  type HomeGiftItem,
  type HomeSectionId,
  type HomeSettings,
  type HomeStep,
} from "@/lib/home";
import { HomePreviewFrame } from "./HomePreviewFrame";
import { Spinner } from "./SubmitButton";
import { inputCls } from "./ui";

/* ---------- ô nhập nhỏ gọn ---------- */
function Text({
  label,
  value,
  onChange,
  hint,
  rows,
  placeholder,
  max,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: React.ReactNode;
  rows?: number;
  placeholder?: string;
  max?: number;
}) {
  return (
    <label className="block">
      <span className="mb-1 flex items-baseline justify-between text-[13px] font-medium text-cream/80">
        {label}
        {max && value.length > max * 0.8 && (
          <span className={clsx("text-[11px] font-normal", value.length > max ? "text-red-600" : "text-muted")}>
            {value.length}/{max}
          </span>
        )}
      </span>
      {rows ? (
        <textarea rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={clsx(inputCls, "resize-y")} />
      ) : (
        <input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={inputCls} />
      )}
      {hint && <span className="mt-1 block text-xs text-muted">{hint}</span>}
    </label>
  );
}

const smallBtn =
  "grid size-7 shrink-0 place-items-center rounded-md text-muted transition-colors hover:bg-black/5 hover:text-cream disabled:pointer-events-none disabled:opacity-30";

/** Danh sách có thêm / xoá / đổi chỗ (bước quy trình, câu hỏi, món trong hộp quà) */
function ListEditor<T>({
  items,
  onChange,
  max,
  make,
  addLabel,
  render,
  title,
}: {
  items: T[];
  onChange: (v: T[]) => void;
  max: number;
  make: () => T;
  addLabel: string;
  title: (item: T, i: number) => string;
  render: (item: T, set: (patch: Partial<T>) => void) => React.ReactNode;
}) {
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };
  return (
    <div className="space-y-2">
      {items.map((it, i) => (
        <div key={i} className="rounded-xl border border-cream/10 bg-ink p-3">
          <div className="mb-2 flex items-center gap-1">
            <span className="mr-auto truncate text-xs font-semibold text-muted">{title(it, i)}</span>
            <button type="button" className={smallBtn} onClick={() => move(i, -1)} disabled={i === 0} aria-label="Lên trên">
              ↑
            </button>
            <button type="button" className={smallBtn} onClick={() => move(i, 1)} disabled={i === items.length - 1} aria-label="Xuống dưới">
              ↓
            </button>
            <button
              type="button"
              className={clsx(smallBtn, "hover:!bg-red-50 hover:!text-red-600")}
              onClick={() => onChange(items.filter((_, k) => k !== i))}
              aria-label="Xoá"
            >
              ✕
            </button>
          </div>
          <div className="space-y-2">{render(it, (patch) => onChange(items.map((x, k) => (k === i ? { ...x, ...patch } : x))))}</div>
        </div>
      ))}
      {items.length < max ? (
        <button
          type="button"
          onClick={() => onChange([...items, make()])}
          className="w-full rounded-xl border border-dashed border-cream/20 py-2.5 text-sm font-medium text-muted transition-colors hover:border-accent hover:text-accent"
        >
          + {addLabel}
        </button>
      ) : (
        <p className="text-center text-xs text-muted">Tối đa {max} mục</p>
      )}
    </div>
  );
}

/** Phần có trang chỉnh riêng (banner, dải chữ, kệ): chỉ dẫn tới đó */
function ElsewhereNote({ children, links }: { children: React.ReactNode; links: { href: string; label: string }[] }) {
  return (
    <div className="space-y-3 text-sm text-cream/75">
      <p>{children}</p>
      <div className="flex flex-wrap gap-2">
        {links.map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="rounded-lg border border-cream/15 bg-ink-2 px-3 py-1.5 text-[13px] font-medium text-cream shadow-sm hover:border-accent hover:text-accent"
          >
            {l.label} →
          </Link>
        ))}
      </div>
    </div>
  );
}

/* ---------- ô sửa của từng phần ---------- */
function SectionFields({ id, home, set }: { id: HomeSectionId; home: HomeSettings; set: (h: HomeSettings) => void }) {
  switch (id) {
    case "stage":
      return (
        <ElsewhereNote links={[{ href: "/admin/hieu-ung", label: "Banner & hiệu ứng" }]}>
          Sản phẩm trên banner, kiểu xoay, chữ nhỏ phía trên, hiệu ứng từng món chỉnh ở trang Banner & hiệu ứng (có xem trước riêng).
        </ElsewhereNote>
      );
    case "marquee":
      return (
        <ElsewhereNote links={[{ href: "/admin/hieu-ung#dai-chu", label: "Sửa dải chữ chạy" }]}>
          Các dòng chữ, tốc độ, độ nghiêng của dải chữ chỉnh ở trang Banner & hiệu ứng.
        </ElsewhereNote>
      );
    case "showcase":
      return (
        <ElsewhereNote
          links={[
            { href: "/admin/ke-trung-bay", label: "Kệ trưng bày" },
            { href: "/admin/video", label: "Video" },
          ]}
        >
          Chọn món trên kệ, loại gỗ, tiêu đề kệ ở trang Kệ trưng bày. Tắt kệ thì chỗ này hiện video giới thiệu.
        </ElsewhereNote>
      );
    case "story": {
      const s = home.story;
      const up = (p: Partial<HomeSettings["story"]>) => set({ ...home, story: { ...s, ...p } });
      return (
        <div className="space-y-3">
          <Text label="Chữ nhỏ phía trên" value={s.eyebrow} onChange={(v) => up({ eyebrow: v })} max={40} />
          <Text label="Tiêu đề" value={s.title} onChange={(v) => up({ title: v })} rows={2} hint="Xuống dòng để ngắt tiêu đề." max={80} />
          <Text label="Đoạn giới thiệu" value={s.text} onChange={(v) => up({ text: v })} rows={3} max={400} />
          <p className="pt-1 text-[13px] font-medium text-cream/80">Các bước</p>
          <ListEditor<HomeStep>
            items={s.steps}
            onChange={(steps) => up({ steps })}
            max={HOME_LIMITS.steps}
            make={() => ({ title: "Bước mới", text: "" })}
            addLabel="Thêm bước"
            title={(_, i) => `Bước ${String(i + 1).padStart(2, "0")}`}
            render={(it, p) => (
              <>
                <Text label="Tên bước" value={it.title} onChange={(v) => p({ title: v })} max={60} />
                <Text label="Mô tả" value={it.text} onChange={(v) => p({ text: v })} rows={2} max={240} />
              </>
            )}
          />
        </div>
      );
    }
    case "gift": {
      const g = home.gift;
      const up = (p: Partial<HomeSettings["gift"]>) => set({ ...home, gift: { ...g, ...p } });
      return (
        <div className="space-y-3">
          <Text label="Chữ nhỏ phía trên" value={g.eyebrow} onChange={(v) => up({ eyebrow: v })} max={40} />
          <Text label="Tiêu đề" value={g.title} onChange={(v) => up({ title: v })} rows={2} hint="Xuống dòng để ngắt tiêu đề." max={80} />
          <Text label="Mô tả" value={g.text} onChange={(v) => up({ text: v })} rows={3} max={300} />
          <div className="grid gap-3 sm:grid-cols-2">
            <Text label="Chữ trên nút" value={g.buttonLabel} onChange={(v) => up({ buttonLabel: v })} max={40} />
            <Text label="Nút dẫn tới" value={g.buttonHref} onChange={(v) => up({ buttonHref: v })} placeholder="/san-pham/..." />
            <Text label="Nút mở hộp" value={g.openLabel} onChange={(v) => up({ openLabel: v })} max={40} />
            <Text label="Nút đóng hộp" value={g.closeLabel} onChange={(v) => up({ closeLabel: v })} max={40} />
          </div>
          <Text label="Chữ trên nắp hộp" value={g.boxName} onChange={(v) => up({ boxName: v })} max={30} />
          <p className="pt-1 text-[13px] font-medium text-cream/80">Món bên trong hộp</p>
          <ListEditor<HomeGiftItem>
            items={g.items}
            onChange={(items) => up({ items })}
            max={HOME_LIMITS.giftItems}
            make={() => ({ name: "Món mới", accent: "#E0452B", deep: "#5A140A" })}
            addLabel="Thêm món"
            title={(it) => it.name || "Món"}
            render={(it, p) => (
              <div className="flex items-end gap-2">
                <div className="flex-1">
                  <Text label="Tên món" value={it.name} onChange={(v) => p({ name: v })} max={24} />
                </div>
                <label className="text-center text-[11px] text-muted">
                  Màu nhãn
                  <input type="color" value={it.accent} onChange={(e) => p({ accent: e.target.value })} className="mt-1 block h-9 w-12 cursor-pointer rounded-md border border-cream/15 bg-ink-2 p-0.5" />
                </label>
                <label className="text-center text-[11px] text-muted">
                  Màu nắp
                  <input type="color" value={it.deep} onChange={(e) => p({ deep: e.target.value })} className="mt-1 block h-9 w-12 cursor-pointer rounded-md border border-cream/15 bg-ink-2 p-0.5" />
                </label>
              </div>
            )}
          />
        </div>
      );
    }
    case "reviews":
      return (
        <div className="space-y-3">
          <Text label="Tiêu đề" value={home.reviews.title} onChange={(v) => set({ ...home, reviews: { title: v } })} max={60} />
          <ElsewhereNote links={[{ href: "/admin/danh-gia", label: "Quản lý đánh giá" }]}>
            Các đánh giá chạy ngang lấy từ đánh giá của từng sản phẩm.
          </ElsewhereNote>
        </div>
      );
    case "faq": {
      const f = home.faq;
      const up = (p: Partial<HomeSettings["faq"]>) => set({ ...home, faq: { ...f, ...p } });
      return (
        <div className="space-y-3">
          <Text label="Tiêu đề" value={f.title} onChange={(v) => up({ title: v })} max={60} />
          <p className="pt-1 text-[13px] font-medium text-cream/80">Câu hỏi</p>
          <ListEditor<HomeFaq>
            items={f.items}
            onChange={(items) => up({ items })}
            max={HOME_LIMITS.faqs}
            make={() => ({ question: "", answer: "" })}
            addLabel="Thêm câu hỏi"
            title={(it, i) => it.question || `Câu hỏi ${i + 1}`}
            render={(it, p) => (
              <>
                <Text label="Câu hỏi" value={it.question} onChange={(v) => p({ question: v })} max={160} />
                <Text label="Trả lời" value={it.answer} onChange={(v) => p({ answer: v })} rows={3} max={600} />
              </>
            )}
          />
          <p className="text-xs text-muted">Câu hỏi bỏ trống câu hỏi hoặc câu trả lời sẽ không được lưu. Câu hỏi cũng được gửi cho Google để hiện trong kết quả tìm kiếm.</p>
        </div>
      );
    }
    case "cta": {
      const c = home.cta;
      const up = (p: Partial<HomeSettings["cta"]>) => set({ ...home, cta: { ...c, ...p } });
      return (
        <div className="space-y-3">
          <Text label="Tiêu đề" value={c.title} onChange={(v) => up({ title: v })} max={60} />
          <Text
            label="Dòng mô tả"
            value={c.text}
            onChange={(v) => up({ text: v })}
            rows={2}
            max={200}
            hint={
              <>
                Gõ <code className="rounded bg-black/5 px-1">{"{freeship}"}</code> để chèn mốc miễn phí giao hàng (tự cập nhật theo cài đặt).
              </>
            }
          />
          <div className="grid gap-3 sm:grid-cols-2">
            <Text label="Chữ trên nút chính" value={c.buttonLabel} onChange={(v) => up({ buttonLabel: v })} max={40} />
            <Text label="Nút chính dẫn tới" value={c.buttonHref} onChange={(v) => up({ buttonHref: v })} placeholder="/san-pham" />
          </div>
          <Text label="Chữ trên nút Zalo" value={c.zaloLabel} onChange={(v) => up({ zaloLabel: v })} hint="Để trống để ẩn nút Zalo." max={40} />
        </div>
      );
    }
  }
}

/* ---------- trang chính ---------- */
export function HomeEditor({ initial, noColumn, previewSrc }: { initial: HomeSettings; noColumn: boolean; previewSrc?: string }) {
  const [home, setHome] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [open, setOpen] = useState<HomeSectionId | null>(null);
  const [scroll, setScroll] = useState(0);
  const [drag, setDrag] = useState<HomeSectionId | null>(null);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const dirty = JSON.stringify(home) !== saved;

  // còn thay đổi chưa lưu mà rời trang → hỏi lại
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    addEventListener("beforeunload", warn);
    return () => removeEventListener("beforeunload", warn);
  }, [dirty]);

  const hidden = new Set(home.hidden);
  const toggle = (id: HomeSectionId) =>
    setHome((h) => ({ ...h, hidden: hidden.has(id) ? h.hidden.filter((x) => x !== id) : [...h.hidden, id] }));
  const moveTo = (id: HomeSectionId, to: number) =>
    setHome((h) => {
      const order = h.order.filter((x) => x !== id);
      order.splice(Math.max(0, Math.min(to, order.length)), 0, id);
      return { ...h, order };
    });
  const select = (id: HomeSectionId) => {
    setOpen((o) => (o === id ? null : id));
    setScroll((n) => n + 1);
  };

  const save = () =>
    startSaving(async () => {
      const r = await saveHome(home);
      setStatus(r);
      if (r.ok) setSaved(JSON.stringify(home));
    });

  return (
    <div className="grid gap-6 lg:h-[calc(100dvh-3rem)] lg:grid-cols-[minmax(360px,440px)_1fr]">
      {/* ===== Cột trái: các phần ===== */}
      <div className="flex min-h-0 flex-col">
        <div className="mb-4 flex items-start gap-3">
          <div className="mr-auto">
            <h1 className="font-display text-2xl font-extrabold">Trang chủ</h1>
            <p className="mt-0.5 text-sm text-muted">Kéo để đổi thứ tự, bấm 👁 để ẩn/hiện, bấm vào một phần để sửa chữ.</p>
          </div>
        </div>

        {noColumn && (
          <p className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            Supabase chưa có chỗ lưu. Chạy file <code>supabase/home.sql</code> trong Supabase → SQL Editor rồi tải lại trang.
          </p>
        )}

        <ol className="min-h-0 flex-1 space-y-2 overflow-y-auto pb-4 pr-1 lg:[scrollbar-width:thin]">
          {home.order.map((id, i) => {
            const meta = HOME_SECTIONS[id];
            const off = hidden.has(id);
            const isOpen = open === id;
            return (
              <li
                key={id}
                draggable
                onDragStart={(e) => {
                  setDrag(id);
                  e.dataTransfer.effectAllowed = "move";
                }}
                onDragEnd={() => setDrag(null)}
                onDragOver={(e) => {
                  if (!drag || drag === id) return;
                  e.preventDefault();
                  moveTo(drag, i);
                }}
                className={clsx(
                  "rounded-2xl border bg-ink-2 shadow-sm transition-[border-color,box-shadow,opacity]",
                  isOpen ? "border-accent/60 shadow-md" : "border-cream/10 hover:border-cream/25",
                  drag === id && "opacity-50",
                )}
              >
                <div className="flex items-center gap-2 p-2.5 pl-2">
                  <span className="cursor-grab select-none px-1 text-lg leading-none text-muted/60 active:cursor-grabbing" title="Kéo để đổi chỗ" aria-hidden>
                    ⠿
                  </span>
                  <button type="button" onClick={() => select(id)} className="min-w-0 flex-1 text-left" aria-expanded={isOpen}>
                    <span className={clsx("block truncate text-[15px] font-semibold", off && "text-muted line-through decoration-1")}>
                      {meta.label}
                    </span>
                    <span className="block truncate text-xs text-muted">{off ? "Đang ẩn trên trang chủ" : meta.hint}</span>
                  </button>
                  <button type="button" className={smallBtn} onClick={() => moveTo(id, i - 1)} disabled={i === 0} aria-label={`Đưa ${meta.label} lên`}>
                    ↑
                  </button>
                  <button
                    type="button"
                    className={smallBtn}
                    onClick={() => moveTo(id, i + 1)}
                    disabled={i === home.order.length - 1}
                    aria-label={`Đưa ${meta.label} xuống`}
                  >
                    ↓
                  </button>
                  <button
                    type="button"
                    onClick={() => toggle(id)}
                    aria-pressed={!off}
                    aria-label={off ? `Hiện ${meta.label}` : `Ẩn ${meta.label}`}
                    title={off ? "Đang ẩn — bấm để hiện" : "Đang hiện — bấm để ẩn"}
                    className={clsx(
                      "relative h-6 w-10 shrink-0 rounded-full transition-colors",
                      off ? "bg-black/15" : "bg-emerald-500",
                    )}
                  >
                    <span className={clsx("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", off ? "left-0.5" : "left-[18px]")} />
                  </button>
                </div>
                {isOpen && (
                  <div className="border-t border-cream/10 p-4">
                    <SectionFields id={id} home={home} set={setHome} />
                  </div>
                )}
              </li>
            );
          })}
        </ol>

        {/* thanh lưu */}
        <div className="sticky bottom-0 -mx-1 mt-2 flex items-center gap-2 rounded-2xl border border-cream/10 bg-ink-2 p-2.5 shadow-[0_-4px_20px_rgba(0,0,0,.06)]">
          <span className="mr-auto pl-1 text-sm">
            {saving ? (
              <span className="text-muted">Đang lưu…</span>
            ) : dirty ? (
              <span className="font-medium text-amber-700">● Có thay đổi chưa lưu</span>
            ) : status ? (
              <span className={status.ok ? "text-emerald-700" : "text-red-600"}>{status.message}</span>
            ) : (
              <span className="text-muted">Đã lưu</span>
            )}
          </span>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={() => {
              setHome(JSON.parse(saved));
              setStatus(null);
            }}
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-black/5 hover:text-cream disabled:opacity-40"
          >
            Hoàn tác
          </button>
          <button
            type="button"
            disabled={!dirty || saving}
            onClick={save}
            className="inline-flex items-center gap-2 rounded-lg bg-cream px-4 py-2 text-sm font-semibold text-ink shadow-sm hover:opacity-90 disabled:opacity-40"
          >
            {saving && <Spinner />}
            Lưu thay đổi
          </button>
        </div>
        <button
          type="button"
          onClick={() => {
            if (confirm("Đưa toàn bộ chữ, thứ tự các phần trang chủ về như ban đầu? (Chưa lưu cho tới khi bấm Lưu.)")) setHome(DEFAULT_HOME);
          }}
          className="mt-2 self-start text-xs text-muted underline-offset-2 hover:text-cream hover:underline"
        >
          Khôi phục nội dung mặc định
        </button>
      </div>

      {/* ===== Cột phải: xem trước ===== */}
      <HomePreviewFrame home={home} focus={open} scroll={scroll} src={previewSrc} className="min-h-[70dvh] lg:min-h-0" />
    </div>
  );
}
