"use client";

import Link from "next/link";
import { useState } from "react";
import { IngredientIcon } from "@/components/art/IngredientIcon";
import { DEFAULT_CONFIG, INGREDIENTS, TITLE_SOURCES, type StageSettings, type StageTemplate } from "@/lib/stage";
import type { Ingredient } from "@/lib/types";
import { StagePreviewFrame } from "./StagePreviewFrame";
import { Card, inputCls } from "./ui";

const HEX = /^#[0-9a-f]{6}$/i;

function ColorField({ label, name, value, onChange }: { label: string; name: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block text-sm">
      <span className="mb-1.5 block font-medium text-cream/90">{label}</span>
      <span className="flex gap-2">
        <input
          type="color"
          value={HEX.test(value) ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-10 w-12 shrink-0 cursor-pointer rounded-lg border border-cream/15 bg-ink p-1"
        />
        <input name={name} value={value} onChange={(e) => onChange(e.target.value)} pattern="#[0-9a-fA-F]{6}" required className={inputCls} />
      </span>
    </label>
  );
}

/** Phần "Hiệu ứng trên trang chủ" trong form sửa sản phẩm: mẫu, màu, hạt bay + xem trước trực tiếp. */
export function ProductEffectCard({
  slug,
  accent: a0,
  accentDeep: d0,
  particles: p0,
  templateId: t0,
  stageWord: w0,
  name,
  templates,
  settings,
}: {
  slug: string;
  accent: string;
  accentDeep: string;
  particles: Ingredient[];
  templateId: string | null;
  stageWord: string;
  name: string;
  templates: StageTemplate[];
  settings: StageSettings;
}) {
  const [accent, setAccent] = useState(a0);
  const [deep, setDeep] = useState(d0);
  const [particles, setParticles] = useState<Ingredient[]>(p0);
  const [templateId, setTemplateId] = useState(t0 ?? "");
  const [word, setWord] = useState(w0);

  const defaultTpl = templates.find((t) => t.id === settings.defaultTemplateId) ?? templates[0];
  const effectiveId = settings.mode === "all" ? defaultTpl?.id : templateId || defaultTpl?.id;
  const config = templates.find((t) => t.id === effectiveId)?.config ?? DEFAULT_CONFIG;

  const toggle = (k: Ingredient) =>
    setParticles((xs) => (xs.includes(k) ? xs.filter((x) => x !== k) : [...xs, k]));

  return (
    <Card className="p-5">
      <h2 className="mb-1 font-semibold">Hiệu ứng trên trang chủ</h2>
      <p className="mb-4 text-sm text-muted">
        Màu và hạt bay là của riêng sản phẩm này (dùng cả ở trang chi tiết). Chuyển động lấy theo mẫu.{" "}
        <Link href="/admin/hieu-ung" className="underline underline-offset-4 hover:text-cream">
          Quản lý mẫu
        </Link>
      </p>

      <div className="grid gap-5 xl:grid-cols-[300px_1fr]">
        <div className="space-y-4">
          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-cream/90">Mẫu hiệu ứng</span>
            <select name="stage_template_id" value={templateId} onChange={(e) => setTemplateId(e.target.value)} className={inputCls}>
              <option value="">Theo mẫu mặc định ({defaultTpl?.name ?? "Lửa than"})</option>
              {templates.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
            {settings.mode === "all" && (
              <span className="mt-1 block text-xs text-amber-300">
                Đang bật &quot;cả bộ dùng mẫu mặc định&quot; nên lựa chọn này chưa có tác dụng.
              </span>
            )}
          </label>

          <label className="block text-sm">
            <span className="mb-1.5 block font-medium text-cream/90">Chữ nền khổng lồ</span>
            <input
              name="stage_word"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              maxLength={30}
              placeholder={name.split(" ").slice(0, 2).join(" ")}
              className={inputCls}
            />
            <span className="mt-1 block text-xs text-muted">
              {config.title.source === "custom"
                ? "Chữ lớn mờ phía sau hũ. Để trống thì lấy 2 chữ đầu của tên. Nên ngắn, 1–3 chữ."
                : `Mẫu đang chọn lấy chữ theo "${TITLE_SOURCES[config.title.source].toLowerCase()}", nên ô này chưa có tác dụng.`}
            </span>
          </label>

          <ColorField label="Màu nhấn" name="accent_color" value={accent} onChange={setAccent} />
          <ColorField label="Màu nền đậm" name="accent_deep" value={deep} onChange={setDeep} />

          <div className="text-sm">
            <span className="mb-1.5 block font-medium text-cream/90">Hạt nguyên liệu bay</span>
            <input type="hidden" name="particles" value={particles.join(",")} />
            <div className="flex flex-wrap gap-2">
              {(Object.keys(INGREDIENTS) as Ingredient[]).map((k) => {
                const on = particles.includes(k);
                return (
                  <button
                    key={k}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(k)}
                    className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs transition-colors ${
                      on ? "border-cream bg-cream/10 text-cream" : "border-cream/15 text-muted hover:border-cream/40"
                    }`}
                  >
                    <IngredientIcon kind={k} className="size-4" />
                    {INGREDIENTS[k]}
                  </button>
                );
              })}
            </div>
            <span className="mt-1 block text-xs text-muted">
              {particles.length ? "Các hạt lặp lại theo thứ tự đã chọn." : "Không chọn loại nào thì không có hạt bay."}
            </span>
          </div>
        </div>

        <StagePreviewFrame
          message={{
            slugs: [slug],
            config,
            overrides: { [slug]: { accent: HEX.test(accent) ? accent : a0, accentDeep: HEX.test(deep) ? deep : d0, particles, stageWord: word } },
          }}
        />
      </div>
    </Card>
  );
}
