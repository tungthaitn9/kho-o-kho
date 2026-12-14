import type { Metadata } from "next";
import { HomeEditor } from "@/components/admin/HomeEditor";
import { normalizeSettings } from "@/lib/stage";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Trang chủ" };

export default async function HomeAdminPage() {
  const { sb } = await requireAdmin();
  const { data, error } = await sb.from("stage_settings").select("*").eq("id", 1).maybeSingle();
  const settings = normalizeSettings(data);
  const noColumn = !error && data != null && !("home" in data);
  return <HomeEditor initial={settings.home} noColumn={noColumn} />;
}
