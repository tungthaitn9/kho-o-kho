import type { Metadata } from "next";
import Link from "next/link";
import { createTemplate } from "@/app/admin/actions";
import { MarqueeForm } from "@/components/admin/MarqueeForm";
import { StageSettingsForm } from "@/components/admin/StageSettingsForm";
import { Card, PageTitle } from "@/components/admin/ui";
import { BG_STYLES, JAR_MOVES, normalizeConfig, normalizeSettings, PARTICLE_EFFECTS } from "@/lib/stage";
import { requireAdmin } from "@/lib/supabase/auth";
import { SubmitButton } from "@/components/admin/SubmitButton";

export const metadata: Metadata = { title: "Hiệu ứng trang chủ" };

export default async function StagePage() {
  const { sb } = await requireAdmin();
  const [t, s, p] = await Promise.all([
    sb.from("stage_templates").select("id, name, config").order("sort_order").order("created_at"),
    sb.from("stage_settings").select("*").eq("id", 1).maybeSingle(),
    sb.from("products").select("name, stage_template_id").order("sort_order"),
  ]);
  if (t.error) {
    return (
      <Card className="p-6 text-sm">
        Chưa có bảng mẫu hiệu ứng. Chạy file <code>supabase/stage.sql</code> trong Supabase rồi tải lại trang.
        <span className="mt-2 block text-muted">{t.error.message}</span>
      </Card>
    );
  }
  const settings = normalizeSettings(s.data);
  const templates = (t.data ?? []).map((r) => ({ id: r.id as string, name: r.name as string, config: normalizeConfig(r.config) }));
  const defaultId = settings.defaultTemplateId ?? templates[0]?.id;
  const usage = (id: string) =>
    (p.data ?? [])
      .filter((x) => (x.stage_template_id ?? defaultId) === id)
      .map((x) => x.name as string);

  return (
    <>
      <PageTitle>Hiệu ứng trang chủ</PageTitle>

      <h2 className="mb-3 font-semibold">Cài đặt chung cho banner</h2>
      <StageSettingsForm settings={{ ...settings, defaultTemplateId: defaultId ?? null }} templates={templates} />

      <div className="mt-10 mb-3">
        <h2 className="font-semibold">Dải chữ chạy</h2>
        <p className="text-sm text-muted">Dải chữ nằm ngay dưới banner trang chủ.</p>
      </div>
      <div id="dai-chu" className="scroll-mt-24">
        <MarqueeForm initial={settings.marquee} />
      </div>

      <div className="mt-10 mb-3 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-semibold">Các mẫu hiệu ứng</h2>
          <p className="text-sm text-muted">Mỗi mẫu là một bộ chuyển động: hũ, nền, chữ, hạt bay. Sửa mẫu thì mọi sản phẩm dùng mẫu đó đổi theo.</p>
        </div>
        <form action={createTemplate}>
          <SubmitButton pendingText="Đang tạo…" className="rounded-full bg-cream px-4 py-2 text-sm font-semibold text-ink disabled:opacity-70">
            + Tạo mẫu mới
          </SubmitButton>
        </form>
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {templates.map((tpl) => {
          const used = settings.mode === "all" ? (tpl.id === defaultId ? ["Cả bộ"] : []) : usage(tpl.id);
          const c = tpl.config;
          return (
            <Card key={tpl.id} className="flex flex-col p-4">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-semibold">{tpl.name}</h3>
                {tpl.id === defaultId && <span className="rounded-full bg-accent/20 px-2 py-0.5 text-xs text-cream">Mặc định</span>}
              </div>
              <p className="mt-1 text-xs text-muted">
                Hũ: {JAR_MOVES[c.jar.enter].toLowerCase()} → {JAR_MOVES[c.jar.exit].toLowerCase()} · Nền {BG_STYLES[c.bg.style].toLowerCase()} ·{" "}
                {c.particles.count ? `${c.particles.count} hạt ${PARTICLE_EFFECTS[c.particles.enter].toLowerCase()}` : "không hạt"} · {c.duration}s/cảnh
              </p>
              <p className="mt-2 flex-1 text-sm text-cream/80">
                {used.length ? `Đang dùng: ${used.join(", ")}` : <span className="text-muted">Chưa sản phẩm nào dùng</span>}
              </p>
              <div className="mt-3 flex gap-2 text-sm">
                <Link href={`/admin/hieu-ung/${tpl.id}`} className="rounded-full bg-cream/10 px-3 py-1.5 hover:bg-cream/20">
                  Sửa
                </Link>
                <form action={createTemplate}>
                  <input type="hidden" name="from" value={tpl.id} />
                  <SubmitButton pendingText="Đang nhân bản…" className="rounded-full px-3 py-1.5 text-muted hover:text-cream">
                    Nhân bản
                  </SubmitButton>
                </form>
              </div>
            </Card>
          );
        })}
      </div>
    </>
  );
}
