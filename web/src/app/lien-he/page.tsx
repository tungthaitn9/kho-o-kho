import type { Metadata } from "next";
import { TextPage } from "@/components/ui/TextPage";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Liên hệ",
  description: `Liên hệ ${site.name}: hotline ${site.phone}, Zalo, email. Nhận đặt hàng sỉ, hộp quà doanh nghiệp in logo.`,
  alternates: { canonical: "/lien-he" },
};

export default function Page() {
  return (
    <TextPage title="Liên hệ">
      <p>Đặt hàng, hỏi đáp hoặc báo giá sỉ / quà doanh nghiệp — chúng tôi trả lời trong giờ hành chính.</p>
      <ul>
        <li>Hotline / Zalo: <a className="text-accent" href={`tel:${site.phone.replace(/\s/g, "")}`}>{site.phone}</a></li>
        <li>Email: <a className="text-accent" href={`mailto:${site.email}`}>{site.email}</a></li>
        <li>Địa chỉ: {site.address}</li>
        <li>Facebook: <a className="text-accent" href={site.facebook} target="_blank" rel="noopener noreferrer">{site.facebook}</a></li>
      </ul>
    </TextPage>
  );
}
