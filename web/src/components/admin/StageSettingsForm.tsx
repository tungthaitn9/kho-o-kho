"use client";

import { useState, useTransition } from "react";
import { saveStageSettings } from "@/app/admin/actions";
import type { StageSettings } from "@/lib/stage";
import { LayoutPicker } from "./LayoutPicker";
import { Section, SelectRow, ToggleRow } from "./stage-controls";
import { StagePreviewFrame } from "./StagePreviewFrame";
import { inputCls } from "./ui";
import { Spinner } from "./SubmitButton";

export function StageSettingsForm({
  settings: initial,
  templates,
}: {
  settings: StageSettings;
  templates: { id: string; name: string }[];
}) {
  const [s, setS] = useState(initial);
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const dirty = saved !== JSON.stringify(s);

  const set = <K extends keyof StageSettings>(k: K, v: StageSettings[K]) => {
    setS((x) => ({ ...x, [k]: v }));
    setStatus(null);
  };
  const templateOptions = Object.fromEntries(templates.map((t) => [t.id, t.name])) as Record<string, string>;

  return (
    <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
      <div className="space-y-4">
        <Section title="Bố cục tổng">
          <LayoutPicker value={s.layout} onChange={(v) => set("layout", v)} />
          <p className="text-xs text-muted">Áp cho cả banner. Hiệu ứng chuyển động của từng sản phẩm vẫn theo mẫu bên dưới.</p>
        </Section>

        <Section title="Cách dùng mẫu">
          <SelectRow
            label="Mẫu mặc định"
            value={s.defaultTemplateId ?? templates[0]?.id ?? ""}
            options={templateOptions}
            onChange={(v) => set("defaultTemplateId", v)}
          />
          <SelectRow
            label="Áp dụng"
            value={s.mode}
            options={{
              per_product: "Mỗi sản phẩm một mẫu riêng",
              all: "Cả bộ dùng mẫu mặc định",
            }}
            onChange={(v) => set("mode", v)}
          />
          <p className="text-xs text-muted">
            {s.mode === "all"
              ? "Mọi sản phẩm dùng chung mẫu mặc định, bỏ qua mẫu chọn riêng ở từng sản phẩm."
              : "Sản phẩm nào chọn mẫu riêng thì dùng mẫu đó, còn lại dùng mẫu mặc định. Chọn mẫu riêng ở trang Sản phẩm → Sửa."}
          </p>
        </Section>

        <Section title="Hiển thị banner">
          <SelectRow
            label="Sản phẩm hiện"
            value={s.source}
            options={{ all: "Tất cả sản phẩm đang bán", featured: "Chỉ sản phẩm Nổi bật" }}
            onChange={(v) => set("source", v)}
          />
          <ToggleRow label="Tự chuyển cảnh" checked={s.autoplay} onChange={(v) => set("autoplay", v)} />
          {s.autoplay && (
            <ToggleRow label="Dừng khi rê chuột vào hũ" checked={s.pauseOnHover} onChange={(v) => set("pauseOnHover", v)} />
          )}
          <ToggleRow label="Ảnh nhỏ các sản phẩm" hint="Tắt thì hiện dấu chấm" checked={s.showThumbs} onChange={(v) => set("showThumbs", v)} />
          <ToggleRow label="Số thứ tự (01 / 06)" checked={s.showCounter} onChange={(v) => set("showCounter", v)} />
          <ToggleRow label="Nút mũi tên trước/sau" checked={s.showArrows} onChange={(v) => set("showArrows", v)} />
          <label className="block text-sm">
            <span className="mb-1.5 block text-cream/80">Dòng chữ nhỏ trên cùng</span>
            <input value={s.eyebrow} onChange={(e) => set("eyebrow", e.target.value)} maxLength={120} className={inputCls} />
            <span className="mt-1 block text-xs text-muted">Đây là tiêu đề chính (H1) của trang chủ với Google, nên giữ từ khoá chính.</span>
          </label>
        </Section>

        {status && (
          <p role="status" className={`rounded-lg px-3 py-2 text-sm ${status.ok ? "bg-emerald-400/15 text-emerald-300" : "bg-accent/15 text-cream"}`}>
            {status.message}
          </p>
        )}
        <button
          type="button"
          disabled={saving || !dirty}
          onClick={() =>
            startSaving(async () => {
              const r = await saveStageSettings(s);
              setStatus(r);
              if (r.ok) setSaved(JSON.stringify(s));
            })
          }
          className="w-full rounded-full bg-accent py-3 font-semibold text-ink disabled:opacity-50"
        >
          {saving ? (
            <span className="inline-flex items-center justify-center gap-2">
              <Spinner />
              Đang lưu…
            </span>
          ) : (
            dirty ? "Lưu cài đặt" : "Đã lưu"
          )}
        </button>
      </div>

      <div>
        <div className="sticky top-20">
          <StagePreviewFrame message={{ settings: s }} />
          <p className="mt-2 text-xs text-muted">Xem trước đúng như trang chủ sẽ hiện, kể cả sản phẩm nào dùng mẫu nào.</p>
        </div>
      </div>
    </div>
  );
}
