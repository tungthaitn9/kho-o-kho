"use client";

import { useEffect } from "react";
import { ContactView } from "@/components/contact/ContactView";
import type { ContactSettings } from "@/lib/contact";
import { usePreviewMessage } from "./PreviewFrame";

/** Trang Liên hệ trong khung xem trước: dựng lại theo nội dung admin đang sửa, cuộn tới phần đang chọn. */
export function ContactPreviewHost({ initial }: { initial: ContactSettings }) {
  const msg = usePreviewMessage<ContactSettings>();
  const focus = msg?.focus;
  const scroll = msg?.scroll;
  useEffect(() => {
    if (!focus) return;
    const el = document.querySelector(`[data-contact-part="${focus}"]`);
    if (el) el.scrollIntoView({ behavior: "smooth", block: focus === "intro" ? "end" : "center" });
  }, [focus, scroll]);

  return <ContactView c={msg?.data ?? initial} preview />;
}
