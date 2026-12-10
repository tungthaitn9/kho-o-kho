"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductStage } from "@/components/stage/ProductStage";
import { resolveConfigs, stageProducts, type PreviewMessage, type StageConfig, type StageData } from "@/lib/stage";
import type { Product } from "@/lib/types";

export function StagePreviewHost({
  products,
  published,
  stage,
}: {
  products: Product[];
  published: string[];
  stage: StageData;
}) {
  const [msg, setMsg] = useState<PreviewMessage | null>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== location.origin) return;
      if (e.data?.type === "stage-preview-visibility") setVisible(!!e.data.visible);
      if (e.data?.type === "stage-preview") setMsg(e.data as PreviewMessage);
    };
    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "stage-preview-ready" }, location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const view = useMemo(() => {
    const settings = { ...stage.settings, ...msg?.settings };
    const templates = msg?.templates ?? stage.templates;
    let list = products.map((p) => ({ ...p, ...msg?.overrides?.[p.slug] }));
    if (msg?.slugs?.length) {
      list = msg.slugs.map((s) => list.find((p) => p.slug === s)).filter((p): p is Product => !!p);
    } else {
      list = stageProducts(
        list.filter((p) => published.includes(p.slug)),
        settings,
      );
    }
    if (!list.length) list = products.slice(0, 1);
    const configs: Record<string, StageConfig> = msg?.config
      ? Object.fromEntries(list.map((p) => [p.slug, msg.config!]))
      : resolveConfigs(list, { settings, templates });
    return { list, configs, settings };
  }, [msg, products, published, stage]);

  // khung xem trước đã cuộn ra khỏi màn hình: gỡ banner để không chiếm luồng của trang admin
  if (!visible) return null;

  return (
    <ProductStage
      // danh sách đổi thì dựng lại từ đầu (về cảnh 1)
      key={view.list.map((p) => p.slug).join(",")}
      products={view.list}
      configs={view.configs}
      settings={view.settings}
      replay={msg?.replay ?? 0}
    />
  );
}
