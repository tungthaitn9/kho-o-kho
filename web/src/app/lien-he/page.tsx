import type { Metadata } from "next";
import { ContactView } from "@/components/contact/ContactView";
import { getContact } from "@/lib/queries";
import { site } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const c = await getContact();
  return {
    title: "Liên hệ",
    description: `Liên hệ ${site.name}: hotline ${c.phone}, Zalo${c.email ? `, email ${c.email}` : ""}. Nhận đặt hàng sỉ, hộp quà doanh nghiệp in logo.`,
    alternates: { canonical: "/lien-he" },
  };
}

export default async function Page() {
  const c = await getContact();
  return <ContactView c={c} />;
}
