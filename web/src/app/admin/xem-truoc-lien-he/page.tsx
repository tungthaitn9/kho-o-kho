import type { Metadata } from "next";
import { Suspense } from "react";
import { ContactPreviewHost } from "@/components/admin/ContactPreviewHost";
import { getContact } from "@/lib/queries";
import { requireAdmin } from "@/lib/supabase/auth";

export const metadata: Metadata = { title: "Xem trước Liên hệ" };

/** Chỉ dùng trong khung xem trước (iframe) của Admin → Liên hệ: nhận nội dung đang sửa qua postMessage. */
export default function ContactPreviewPage() {
  return (
    <Suspense>
      <Preview />
    </Suspense>
  );
}

async function Preview() {
  await requireAdmin();
  return <ContactPreviewHost initial={await getContact()} />;
}
