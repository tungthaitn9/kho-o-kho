import type { Metadata } from "next";
import { TextPage } from "@/components/ui/TextPage";
import { formatVnd, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Chính sách giao hàng",
  description: `Giao khô ăn liền toàn quốc 2–4 ngày, nội thành trong ngày. Phí ${formatVnd(site.shippingFee)}, miễn phí từ ${formatVnd(site.freeShipFrom)}. Hỗ trợ COD.`,
  alternates: { canonical: "/chinh-sach-giao-hang" },
};

export default function Page() {
  return (
    <TextPage title="Chính sách giao hàng">
      <p>Chúng tôi giao hàng toàn quốc qua các đơn vị GHN, GHTK và Viettel Post.</p>
      <h2>Thời gian</h2>
      <ul>
        <li>Nội thành TP.HCM: trong ngày (đơn trước 15h).</li>
        <li>Các tỉnh thành khác: 2–4 ngày làm việc.</li>
      </ul>
      <h2>Phí giao hàng</h2>
      <ul>
        <li>Đồng giá {formatVnd(site.shippingFee)} toàn quốc.</li>
        <li>Miễn phí cho đơn từ {formatVnd(site.freeShipFrom)}.</li>
      </ul>
      <h2>Thanh toán</h2>
      <p>Thanh toán khi nhận hàng (COD) hoặc chuyển khoản. Bạn được kiểm tra hàng trước khi thanh toán.</p>
    </TextPage>
  );
}
