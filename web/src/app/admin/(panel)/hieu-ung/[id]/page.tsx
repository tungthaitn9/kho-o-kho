import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { deleteTemplate } from "@/app/admin/actions";
import { ConfirmButton } from "@/components/admin/ConfirmButton";
import { TemplateEditor } from "@/components/admin/TemplateEditor";
import { normalizeConfig } from "@/lib/stage";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Sửa mẫu hiệu ứng" };

export default async function TemplatePage({ params }: PageProps<"/admin/hieu-ung/[id]">) {
  const { sb } = await requireAdmin();
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [t, p, s] = await Promise.all([
    sb.from("stage_templates").select("id, name, config").eq("id", id).maybeSingle(),
    sb.from("products").select("slug, name").order("sort_order"),
    sb.from("stage_settings").select("default_template_id").eq("id", 1).maybeSingle(),
  ]);
  if (!t.data) notFound();
  const isDefault = s.data?.default_template_id === id;

  return (
    <>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <Link href="/admin/hieu-ung" className="text-sm text-muted hover:text-cream">
          ← Hiệu ứng trang chủ
        </Link>
        {isDefault ? (
          <span className="text-xs text-muted">Mẫu mặc định — đổi mặc định sang mẫu khác thì mới xoá được</span>
        ) : (
          <form action={deleteTemplate}>
            <input type="hidden" name="id" value={id} />
            <ConfirmButton message={`Xoá mẫu "${t.data.name}"? Sản phẩm đang dùng sẽ quay về mẫu mặc định.`}>
              Xoá mẫu
            </ConfirmButton>
          </form>
        )}
      </div>
      <TemplateEditor id={id} name={t.data.name} config={normalizeConfig(t.data.config)} products={p.data ?? []} />
    </>
  );
}
