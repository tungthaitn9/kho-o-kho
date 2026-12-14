"use client";

import clsx from "clsx";
import { useState, useTransition } from "react";
import { saveContact } from "@/app/admin/actions";
import { DEFAULT_CONTACT, isPlaceholderLink, zaloHref, type ContactSettings } from "@/lib/contact";
import { Text } from "./HomeEditor";
import { PreviewFrame } from "./PreviewFrame";
import { SaveBar } from "./SaveBar";

type PartId = "channels" | "address" | "intro" | "form" | "wholesale";

function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      onClick={() => onChange(!on)}
      aria-pressed={on}
      aria-label={label}
      title={on ? "Đang hiện — bấm để ẩn" : "Đang ẩn — bấm để hiện"}
      className={clsx("relative h-6 w-10 shrink-0 rounded-full transition-colors", on ? "bg-emerald-500" : "bg-black/15")}
    >
      <span className={clsx("absolute top-0.5 size-5 rounded-full bg-white shadow transition-[left]", on ? "left-[18px]" : "left-0.5")} />
    </button>
  );
}

/** Cảnh báo nhẹ khi còn để thông tin mẫu */
function Warn({ children }: { children: React.ReactNode }) {
  return <span className="text-amber-700">{children}</span>;
}

export function ContactEditor({ initial, noColumn, previewSrc }: { initial: ContactSettings; noColumn: boolean; previewSrc?: string }) {
  const [c, setC] = useState(initial);
  const [saved, setSaved] = useState(() => JSON.stringify(initial));
  const [open, setOpen] = useState<PartId | null>("channels");
  const [scroll, setScroll] = useState(0);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const dirty = JSON.stringify(c) !== saved;

  const set = (patch: Partial<ContactSettings>) => setC((x) => ({ ...x, ...patch }));
  const setForm = (patch: Partial<ContactSettings["form"]>) => setC((x) => ({ ...x, form: { ...x.form, ...patch } }));
  const setWs = (patch: Partial<ContactSettings["wholesale"]>) => setC((x) => ({ ...x, wholesale: { ...x.wholesale, ...patch } }));

  const save = () =>
    startSaving(async () => {
      const r = await saveContact(c);
      setStatus(r);
      if (r.ok) setSaved(JSON.stringify(c));
    });

  const placeholder = (v: string, sample: string) => v.trim() === sample;
  const linkHint = (v: string, what: string) =>
    v && isPlaceholderLink(v) ? <Warn>Vẫn là link mẫu — dán link {what} thật, hoặc xoá trống để ẩn.</Warn> : "Để trống thì không hiện.";

  const parts: { id: PartId; label: string; hint: string; toggle?: { on: boolean; set: (v: boolean) => void }; body: React.ReactNode }[] = [
    {
      id: "channels",
      label: "Kênh liên hệ",
      hint: "Dùng chung cả web: chân trang, nút nổi Zalo/gọi",
      body: (
        <>
          <Text
            label="Số hotline"
            value={c.phone}
            onChange={(v) => set({ phone: v })}
            placeholder="0909 123 456"
            hint={placeholder(c.phone, DEFAULT_CONTACT.phone) ? <Warn>Vẫn là số mẫu — nhớ đổi sang số thật.</Warn> : undefined}
          />
          <Text
            label="Zalo"
            value={c.zalo}
            onChange={(v) => set({ zalo: v })}
            placeholder="Để trống = dùng số hotline"
            hint={
              <>
                Số Zalo hoặc link zalo.me/…{" "}
                {zaloHref(c) && (
                  <a href={zaloHref(c)} target="_blank" rel="noopener noreferrer" className="font-medium text-accent hover:underline">
                    Thử link ↗
                  </a>
                )}
              </>
            }
          />
          <Text
            label="Email"
            value={c.email}
            onChange={(v) => set({ email: v })}
            placeholder="hello@tenmien.vn"
            hint={/example\.com/i.test(c.email) ? <Warn>Vẫn là email mẫu.</Warn> : "Để trống thì không hiện."}
          />
          <Text label="Messenger" value={c.messenger} onChange={(v) => set({ messenger: v })} placeholder="https://m.me/ten-trang" hint={linkHint(c.messenger, "Messenger")} />
          <Text label="Facebook" value={c.facebook} onChange={(v) => set({ facebook: v })} placeholder="https://facebook.com/ten-trang" hint={linkHint(c.facebook, "Facebook")} />
          <Text label="TikTok" value={c.tiktok} onChange={(v) => set({ tiktok: v })} placeholder="https://tiktok.com/@ten-kenh" hint={linkHint(c.tiktok, "TikTok")} />
          <Text label="Shopee" value={c.shopee} onChange={(v) => set({ shopee: v })} placeholder="https://shopee.vn/ten-shop" hint="Để trống thì không hiện." />
        </>
      ),
    },
    {
      id: "address",
      label: "Địa chỉ & giờ làm việc",
      hint: "Kèm bản đồ Google và nút Chỉ đường",
      body: (
        <>
          <Text
            label="Địa chỉ"
            value={c.address}
            onChange={(v) => set({ address: v })}
            rows={2}
            hint={placeholder(c.address, DEFAULT_CONTACT.address) ? <Warn>Vẫn là địa chỉ mẫu.</Warn> : undefined}
          />
          <Text label="Giờ làm việc" value={c.hours} onChange={(v) => set({ hours: v })} placeholder="8:00 – 21:00, tất cả các ngày" />
          <div className="flex items-center justify-between gap-3 rounded-xl bg-ink p-3">
            <span className="text-sm">
              <span className="block font-medium">Hiện bản đồ Google</span>
              <span className="text-xs text-muted">Tìm theo địa chỉ ở trên</span>
            </span>
            <Switch on={c.showMap} onChange={(v) => set({ showMap: v })} label="Hiện bản đồ" />
          </div>
          {c.showMap && (
            <Text
              label="Tên trên Google Maps (không bắt buộc)"
              value={c.mapQuery}
              onChange={(v) => set({ mapQuery: v })}
              placeholder="Ví dụ: Khờ Ô Khô, Quận 3"
              hint="Nếu cửa hàng đã có trên Google Maps, ghi đúng tên để bản đồ ghim chính xác."
            />
          )}
        </>
      ),
    },
    {
      id: "intro",
      label: "Mở đầu trang",
      hint: "Tiêu đề lớn và lời giới thiệu",
      body: (
        <>
          <Text label="Chữ nhỏ phía trên" value={c.eyebrow} onChange={(v) => set({ eyebrow: v })} max={40} />
          <Text label="Tiêu đề" value={c.title} onChange={(v) => set({ title: v })} rows={2} max={80} hint="Xuống dòng để ngắt tiêu đề." />
          <Text label="Lời giới thiệu" value={c.intro} onChange={(v) => set({ intro: v })} rows={3} max={400} />
        </>
      ),
    },
    {
      id: "form",
      label: "Form để lại lời nhắn",
      hint: "Lời nhắn hiện ở tab Lời nhắn + báo Telegram",
      toggle: { on: c.form.show, set: (v) => setForm({ show: v }) },
      body: (
        <>
          <Text label="Tiêu đề" value={c.form.title} onChange={(v) => setForm({ title: v })} />
          <Text label="Mô tả" value={c.form.text} onChange={(v) => setForm({ text: v })} rows={2} />
          <Text label="Câu báo gửi thành công" value={c.form.success} onChange={(v) => setForm({ success: v })} rows={2} />
        </>
      ),
    },
    {
      id: "wholesale",
      label: "Đặt sỉ & quà doanh nghiệp",
      hint: "Khối màu nổi bật cuối trang, nút mở Zalo",
      toggle: { on: c.wholesale.show, set: (v) => setWs({ show: v }) },
      body: (
        <>
          <Text label="Tiêu đề" value={c.wholesale.title} onChange={(v) => setWs({ title: v })} />
          <Text label="Nội dung" value={c.wholesale.text} onChange={(v) => setWs({ text: v })} rows={3} max={400} />
          <Text label="Chữ trên nút" value={c.wholesale.buttonLabel} onChange={(v) => setWs({ buttonLabel: v })} hint="Để trống thì ẩn nút." />
        </>
      ),
    },
  ];

  const select = (id: PartId) => {
    setOpen((o) => (o === id ? null : id));
    setScroll((n) => n + 1);
  };

  return (
    <div className="grid gap-6 lg:h-[calc(100dvh-7.5rem)] lg:grid-cols-[minmax(360px,440px)_1fr]">
      <div className="flex min-h-0 flex-col">
        {noColumn && (
          <p className="mb-3 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            Supabase chưa có chỗ lưu. Chạy file <code>supabase/contact.sql</code> trong Supabase → SQL Editor rồi tải lại trang.
          </p>
        )}
        <ol className="min-h-0 flex-1 space-y-2 overflow-y-auto pb-4 pr-1 lg:[scrollbar-width:thin]">
          {parts.map((p) => {
            const isOpen = open === p.id;
            const off = p.toggle && !p.toggle.on;
            return (
              <li
                key={p.id}
                className={clsx(
                  "rounded-2xl border bg-ink-2 shadow-sm transition-[border-color,box-shadow]",
                  isOpen ? "border-accent/60 shadow-md" : "border-cream/10 hover:border-cream/25",
                )}
              >
                <div className="flex items-center gap-2 p-2.5 pl-4">
                  <button type="button" onClick={() => select(p.id)} className="min-w-0 flex-1 text-left" aria-expanded={isOpen}>
                    <span className={clsx("block truncate text-[15px] font-semibold", off && "text-muted line-through decoration-1")}>{p.label}</span>
                    <span className="block truncate text-xs text-muted">{off ? "Đang ẩn trên trang Liên hệ" : p.hint}</span>
                  </button>
                  {p.toggle && <Switch on={p.toggle.on} onChange={p.toggle.set} label={`${p.toggle.on ? "Ẩn" : "Hiện"} ${p.label}`} />}
                  <span aria-hidden className={clsx("px-1 text-muted transition-transform", isOpen && "rotate-180")}>
                    ⌄
                  </span>
                </div>
                {isOpen && <div className="space-y-3 border-t border-cream/10 p-4">{p.body}</div>}
              </li>
            );
          })}
        </ol>

        <SaveBar
          saving={saving}
          dirty={dirty}
          status={status}
          onUndo={() => {
            setC(JSON.parse(saved));
            setStatus(null);
          }}
          onSave={save}
        />
      </div>

      <PreviewFrame
        data={c}
        focus={open}
        scroll={scroll}
        src={previewSrc ?? "/admin/xem-truoc-lien-he"}
        title="Xem trước trang Liên hệ"
        className="min-h-[70dvh] lg:min-h-0"
      />
    </div>
  );
}
