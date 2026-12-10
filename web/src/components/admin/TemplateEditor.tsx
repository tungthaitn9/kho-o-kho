"use client";

import { useState, useTransition } from "react";
import { saveTemplate } from "@/app/admin/actions";
import {
  BG_STYLES,
  DEFAULT_CONFIG,
  JAR_MOVES,
  PARTICLE_EFFECTS,
  TEXT_EFFECTS,
  TITLE_EFFECTS,
  TITLE_SOURCES,
  type StageConfig,
} from "@/lib/stage";
import { Section, SelectRow, SliderRow, ToggleRow, pct, sec, times } from "./stage-controls";
import { StagePreviewFrame } from "./StagePreviewFrame";
import { inputCls } from "./ui";
import { Spinner } from "./SubmitButton";

type Group = Exclude<keyof StageConfig, "duration">;

export function TemplateEditor({
  id,
  name: initialName,
  config: initialConfig,
  products,
}: {
  id: string;
  name: string;
  config: StageConfig;
  products: { slug: string; name: string }[];
}) {
  const [name, setName] = useState(initialName);
  const [cfg, setCfg] = useState(initialConfig);
  const [previewSlug, setPreviewSlug] = useState(""); // "" = tất cả sản phẩm
  const [status, setStatus] = useState<{ ok: boolean; message: string } | null>(null);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState(JSON.stringify([initialName, initialConfig]));
  const dirty = saved !== JSON.stringify([name, cfg]);

  function set<G extends Group, K extends keyof StageConfig[G]>(g: G, k: K, v: StageConfig[G][K]) {
    setCfg((c) => ({ ...c, [g]: { ...c[g], [k]: v } }));
    setStatus(null);
  }

  function save() {
    startSaving(async () => {
      const r = await saveTemplate(id, name, cfg);
      setStatus(r);
      if (r.ok) setSaved(JSON.stringify([name, cfg]));
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[400px_1fr]">
      <div className="space-y-4">
        <div className="flex gap-2">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            aria-label="Tên mẫu"
            className={inputCls}
            maxLength={60}
          />
          <button
            type="button"
            onClick={save}
            disabled={saving || !dirty}
            className="shrink-0 rounded-full bg-accent px-5 font-semibold text-ink disabled:opacity-50"
          >
            {saving ? (
              <span className="inline-flex items-center justify-center gap-2">
                <Spinner />
                Đang lưu…
              </span>
            ) : (
              dirty ? "Lưu mẫu" : "Đã lưu"
            )}
          </button>
        </div>
        {status && (
          <p role="status" className={`rounded-lg px-3 py-2 text-sm ${status.ok ? "bg-emerald-400/15 text-emerald-300" : "bg-accent/15 text-cream"}`}>
            {status.message}
          </p>
        )}

        <Section title="Nhịp chuyển cảnh">
          <SliderRow
            label="Thời gian mỗi cảnh"
            value={cfg.duration}
            min={2}
            max={20}
            step={0.5}
            format={sec}
            onChange={(v) => {
              setCfg((c) => ({ ...c, duration: v }));
              setStatus(null);
            }}
          />
        </Section>

        <Section title="Hũ sản phẩm">
          <SelectRow label="Kiểu xuất hiện" value={cfg.jar.enter} options={JAR_MOVES} onChange={(v) => set("jar", "enter", v)} />
          <SelectRow label="Kiểu biến mất" value={cfg.jar.exit} options={JAR_MOVES} onChange={(v) => set("jar", "exit", v)} />
          <SliderRow label="Tốc độ" value={cfg.jar.speed} min={0.4} max={2.5} step={0.1} format={times} onChange={(v) => set("jar", "speed", v)} />
          <SliderRow label="Độ nảy" value={cfg.jar.bounce} min={0} max={1} step={0.05} format={pct} onChange={(v) => set("jar", "bounce", v)} />
          <SliderRow label="Kích thước" value={cfg.jar.size} min={0.6} max={1.3} step={0.05} format={pct} onChange={(v) => set("jar", "size", v)} />
          <SliderRow label="Nghiêng theo chuột" value={cfg.jar.tilt} min={0} max={2} step={0.1} format={times} onChange={(v) => set("jar", "tilt", v)} />
          <ToggleRow label="Lơ lửng nhẹ" checked={cfg.jar.float} onChange={(v) => set("jar", "float", v)} />
          <ToggleRow label="Bóng đổ dưới hũ" checked={cfg.jar.shadow} onChange={(v) => set("jar", "shadow", v)} />
        </Section>

        <Section title="Nền">
          <SelectRow label="Kiểu nền" value={cfg.bg.style} options={BG_STYLES} onChange={(v) => set("bg", "style", v)} />
          <SliderRow label="Viền tối" value={cfg.bg.vignette} min={0} max={1} step={0.05} format={pct} onChange={(v) => set("bg", "vignette", v)} />
          <SliderRow label="Chuyển màu nền" value={cfg.bg.fade} min={0.1} max={2.5} step={0.1} format={sec} onChange={(v) => set("bg", "fade", v)} />
          <ToggleRow label="Vòng sáng loang" hint="Toả ra từ hũ khi đổi cảnh" checked={cfg.bg.ring} onChange={(v) => set("bg", "ring", v)} />
          <ToggleRow label="Khói" checked={cfg.bg.smoke} onChange={(v) => set("bg", "smoke", v)} />
        </Section>

        <Section title="Chữ nền khổng lồ">
          <ToggleRow label="Hiện chữ nền" checked={cfg.title.show} onChange={(v) => set("title", "show", v)} />
          {cfg.title.show && (
            <>
              <SelectRow
                label="Nội dung"
                value={cfg.title.source}
                options={TITLE_SOURCES}
                onChange={(v) => set("title", "source", v)}
              />
              <SliderRow label="Cỡ chữ" value={cfg.title.size} min={0.4} max={1.2} step={0.05} format={pct} onChange={(v) => set("title", "size", v)} />
              <ToggleRow label="Viết hoa" checked={cfg.title.uppercase} onChange={(v) => set("title", "uppercase", v)} />
              <SelectRow label="Hiệu ứng" value={cfg.title.effect} options={TITLE_EFFECTS} onChange={(v) => set("title", "effect", v)} />
              <SelectRow
                label="Kiểu chữ"
                value={cfg.title.look}
                options={{ outline: "Chữ viền", solid: "Chữ mờ đặc" }}
                onChange={(v) => set("title", "look", v)}
              />
              <SliderRow label="Trôi theo chuột" value={cfg.title.parallax} min={0} max={2} step={0.1} format={times} onChange={(v) => set("title", "parallax", v)} />
            </>
          )}
        </Section>

        <Section title="Chữ giới thiệu, giá, nút">
          <SelectRow label="Hiệu ứng" value={cfg.text.effect} options={TEXT_EFFECTS} onChange={(v) => set("text", "effect", v)} />
          <SliderRow label="Chờ trước khi hiện" value={cfg.text.delay} min={0} max={1.5} step={0.05} format={sec} onChange={(v) => set("text", "delay", v)} />
          <SliderRow label="Cách nhau từng dòng" value={cfg.text.stagger} min={0} max={0.3} step={0.01} format={(v) => `${v.toFixed(2)}s`} onChange={(v) => set("text", "stagger", v)} />
        </Section>

        <Section title="Hạt nguyên liệu bay">
          <SliderRow label="Số hạt" value={cfg.particles.count} min={0} max={6} step={1} onChange={(v) => set("particles", "count", v)} />
          {cfg.particles.count > 0 && (
            <>
              <SelectRow label="Kiểu bay" value={cfg.particles.enter} options={PARTICLE_EFFECTS} onChange={(v) => set("particles", "enter", v)} />
              <SliderRow label="Kích thước" value={cfg.particles.size} min={0.5} max={1.6} step={0.05} format={pct} onChange={(v) => set("particles", "size", v)} />
              <SliderRow label="Trôi theo chuột" value={cfg.particles.parallax} min={0} max={2} step={0.1} format={times} onChange={(v) => set("particles", "parallax", v)} />
              <ToggleRow label="Trôi nhẹ liên tục" hint="Đẹp hơn nhưng tốn máy hơn một chút" checked={cfg.particles.drift} onChange={(v) => set("particles", "drift", v)} />
            </>
          )}
          <p className="text-xs text-muted">Loại hạt (ớt, tỏi, mè…) và màu chọn riêng trong trang sửa từng sản phẩm.</p>
        </Section>

        <button
          type="button"
          onClick={() => {
            setCfg(DEFAULT_CONFIG);
            setStatus(null);
          }}
          className="text-sm text-muted underline-offset-4 hover:text-cream hover:underline"
        >
          Đặt lại như mẫu &quot;Lửa than&quot; gốc
        </button>
      </div>

      <div>
        <div className="sticky top-20 space-y-3">
          <label className="flex items-center gap-3 text-sm">
            <span className="shrink-0 text-muted">Xem với</span>
            <select value={previewSlug} onChange={(e) => setPreviewSlug(e.target.value)} className={inputCls}>
              <option value="">Tất cả sản phẩm (chuyển cảnh qua lại)</option>
              {products.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.name}
                </option>
              ))}
            </select>
          </label>
          <StagePreviewFrame message={{ config: cfg, slugs: previewSlug ? [previewSlug] : products.map((p) => p.slug) }} />
          <p className="text-xs text-muted">
            Banner tự canh để luôn chạy 60fps: máy nào không theo kịp thì tự bớt khói, hạt trôi, chữ chạy từng ký tự…
            (máy khoẻ vẫn thấy đầy đủ). Khung xem trước áp mẫu này cho mọi sản phẩm. Đổi tuỳ chọn bên trái thì cảnh tự phát lại. Rê chuột vào khung để thử
            hiệu ứng nghiêng và trôi theo chuột.
          </p>
        </div>
      </div>
    </div>
  );
}
