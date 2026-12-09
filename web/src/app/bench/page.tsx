import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Suspense } from "react";
import { ProductStage } from "@/components/stage/ProductStage";
import { getProducts, getStage } from "@/lib/queries";
import { DEFAULT_CONFIG, LAYOUTS, normalizeConfig, resolveConfigs, type Layout } from "@/lib/stage";

export const metadata: Metadata = { title: "Đo hiệu năng banner", robots: { index: false, follow: false } };

/**
 * Trang đo FPS banner — chỉ bật khi chạy với ENABLE_BENCH=1 (mặc định trả 404).
 * /bench?layout=orbit&tpl=Rơi%20%26%20nảy
 */
export default function BenchPage({ searchParams }: PageProps<"/bench">) {
  return (
    <Suspense>
      <Bench searchParams={searchParams} />
    </Suspense>
  );
}

async function Bench({ searchParams }: Pick<PageProps<"/bench">, "searchParams">) {
  await connection();
  if (process.env.ENABLE_BENCH !== "1") notFound();
  const sp = await searchParams;
  const [products, stage] = await Promise.all([getProducts(), getStage()]);
  const layout = (typeof sp.layout === "string" && sp.layout in LAYOUTS ? sp.layout : "split") as Layout;
  const tpl = stage.templates.find((t) => t.name === sp.tpl);
  const settings = { ...stage.settings, layout, autoplay: false };
  // ?cfg=<JSON StageConfig> để thử cấu hình bất kỳ (vd tổ hợp nặng nhất)
  const custom = typeof sp.cfg === "string" ? normalizeConfig(JSON.parse(sp.cfg)) : null;
  const configs = custom
    ? Object.fromEntries(products.map((p) => [p.slug, custom]))
    : tpl
    ? Object.fromEntries(products.map((p) => [p.slug, tpl.config]))
    : sp.tpl === "default"
      ? Object.fromEntries(products.map((p) => [p.slug, DEFAULT_CONFIG]))
      : resolveConfigs(products, { settings, templates: stage.templates });
  return <ProductStage products={products} configs={configs} settings={settings} />;
}
