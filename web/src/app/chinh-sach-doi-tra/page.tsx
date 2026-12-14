import type { Metadata } from "next";
import { TextPage } from "@/components/ui/TextPage";
import { zaloHref } from "@/lib/contact";
import { getContact } from "@/lib/queries";

export const metadata: Metadata = {
  title: "Chính sách đổi trả",
  description: "Đổi mới trong 7 ngày nếu hũ khô bị móp, hở nắp hoặc sản phẩm có vấn đề về chất lượng. Hoàn tiền nhanh qua chuyển khoản.",
  alternates: { canonical: "/chinh-sach-doi-tra" },
};

export default async function Page() {
  const c = await getContact();
  const zalo = zaloHref(c);
  return (
    <TextPage title="Chính sách đổi trả">
      <p>Chúng tôi cam kết đổi mới hoặc hoàn tiền trong vòng 7 ngày kể từ khi bạn nhận hàng.</p>
      <h2>Trường hợp được đổi trả</h2>
      <ul>
        <li>Hũ bị móp, vỡ, hở nắp trong quá trình vận chuyển.</li>
        <li>Sản phẩm có dấu hiệu hư hỏng, mốc, khác mùi vị bình thường.</li>
        <li>Giao sai sản phẩm, sai quy cách.</li>
      </ul>
      <h2>Cách thực hiện</h2>
      <p>
        Chụp ảnh sản phẩm và mã đơn, gửi qua{" "}
        {zalo ? (
          <a className="text-accent" href={zalo} target="_blank" rel="noopener noreferrer">
            Zalo {c.zalo && !/^https?:/i.test(c.zalo) ? c.zalo : c.phone}
          </a>
        ) : (
          "Zalo"
        )}
        . Chúng tôi phản hồi trong 24 giờ và gửi hàng mới miễn phí hoặc hoàn tiền qua chuyển khoản.
      </p>
    </TextPage>
  );
}
