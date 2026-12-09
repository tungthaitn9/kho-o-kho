"use client";

import { motion } from "motion/react";
import { useState } from "react";

type Tab = { id: string; label: string; content: React.ReactNode };

/** Tabs: nội dung mọi tab đều render sẵn trong HTML (chỉ ẩn bằng `hidden`) để Google đọc được. */
export function InfoTabs({ tabs }: { tabs: Tab[] }) {
  const [active, setActive] = useState(tabs[0].id);

  return (
    <div>
      <div role="tablist" aria-label="Thông tin sản phẩm" className="flex gap-1 overflow-x-auto border-b border-cream/10 [scrollbar-width:none]">
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`tab-${t.id}`}
            aria-selected={active === t.id}
            aria-controls={`panel-${t.id}`}
            onClick={() => setActive(t.id)}
            className={`relative whitespace-nowrap px-5 py-4 font-semibold transition-colors ${active === t.id ? "text-cream" : "text-cream/50 hover:text-cream/80"}`}
          >
            {t.label}
            {active === t.id && (
              <motion.span layoutId="tab-underline" className="absolute inset-x-3 -bottom-px h-0.5 rounded bg-accent" />
            )}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`panel-${t.id}`} aria-labelledby={`tab-${t.id}`} hidden={active !== t.id} className="py-8">
          {active === t.id ? (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
              {t.content}
            </motion.div>
          ) : (
            t.content
          )}
        </div>
      ))}
    </div>
  );
}
