# 01. Kế hoạch tổng thể

## 1. Mục tiêu

- **Kinh doanh:** bán khô đóng hộp ăn liền online. Chuyển đổi qua 3 kênh: đặt hàng trên web, Zalo, Messenger/Shopee.
- **Trải nghiệm:** web đẹp, có "wow factor". Sản phẩm xuất hiện như **một sân khấu**: tự chuyển cảnh, bấm, vuốt hoặc dùng phím để đổi sản phẩm, **không phụ thuộc vào cuộn trang**.
- **SEO:** lên top Google cho các từ khóa như "khô bò ăn liền", "khô gà lá chanh hộp", "đồ ăn vặt khô đóng hộp", "quà biếu đặc sản khô".
- **Hiệu năng:** Lighthouse ≥ 90 cả 4 mục; Core Web Vitals đạt mức "Good": LCP < 2.5s, INP < 200ms, CLS < 0.1.

## 2. Phạm vi giai đoạn 1 (MVP)

| Trang | URL | Mục đích |
|---|---|---|
| Landing page | `/` | Gây ấn tượng, giới thiệu thương hiệu, trưng bày sản phẩm, CTA đặt hàng |
| Chi tiết sản phẩm | `/san-pham/[slug]` | Thông tin đầy đủ, ảnh/video, giá, biến thể, đánh giá, đặt hàng |
| Danh sách sản phẩm | `/san-pham` | Hub SEO, liệt kê tất cả sản phẩm |
| Chính sách | `/chinh-sach-giao-hang`, `/chinh-sach-doi-tra`, `/lien-he` | Bắt buộc cho uy tín (E-E-A-T) và thủ tục với Bộ Công Thương |
| Admin (đơn giản) | `/admin` | Xem đơn hàng, sửa sản phẩm (Supabase Auth) |

**Giai đoạn 2 (sau MVP):** blog/công thức (`/blog`) để làm SEO nội dung, giỏ hàng nhiều sản phẩm, thanh toán online (VNPay/MoMo/PayOS), mã giảm giá, chương trình khách hàng thân thiết.

## 3. Lộ trình 6 tuần

| Tuần | Sản phẩm (offline) | Web |
|---|---|---|
| **1** | Chốt dòng sản phẩm, công thức, nhà cung cấp hộp | Moodboard, wireframe, chọn font/màu, khung từ khóa SEO |
| **2** | Thiết kế nhãn và bao bì, nộp hồ sơ tự công bố | Thiết kế UI trên Figma (desktop + mobile), spec animation |
| **3** | In bao bì mẫu, **chụp ảnh sản phẩm** (nền trong suốt + lifestyle) | Khởi tạo Next.js, Supabase schema, design system, layout |
| **4** | Quay footage, viết mô tả sản phẩm | Landing page + Product Stage (animation chính) |
| **5** | Chuẩn bị kho, vận chuyển | Trang chi tiết, form đặt hàng, admin, video Remotion |
| **6** | Ra mắt | SEO kỹ thuật, tối ưu hiệu năng, test, deploy Vercel, Search Console |

## 4. Mốc nghiệm thu

- [ ] M1 (cuối tuần 2): Figma được duyệt
- [ ] M2 (cuối tuần 4): Landing chạy trên bản preview của Vercel
- [ ] M3 (cuối tuần 5): Đặt hàng end-to-end, đơn lưu vào Supabase và báo về Telegram/Zalo
- [ ] M4 (cuối tuần 6): Lighthouse ≥ 90, sitemap đã nộp, lên domain chính

## 5. Chi phí ước tính (hàng tháng)

| Hạng mục | Chi phí |
|---|---|
| Vercel Hobby → Pro khi có doanh thu | 0 → $20 |
| Supabase Free → Pro | 0 → $25 |
| Domain `.vn` / `.com` | ~ 750k/năm (.vn) hoặc ~ 300k/năm (.com) |
| Remotion | Miễn phí cho cá nhân/công ty ≤ 3 người (xem lại license) |

## 6. Rủi ro và cách xử lý

| Rủi ro | Cách xử lý |
|---|---|
| Animation nặng làm chậm trang, tụt SEO | Lazy-load, dùng `transform`/`opacity`, tôn trọng `prefers-reduced-motion`, ảnh AVIF |
| Nội dung trong slider bị Google bỏ qua | Mọi sản phẩm đều render HTML từ server (SSR). Slider chỉ đổi phần hiển thị, có link `<a>` thật tới trang chi tiết |
| Chưa có giấy phép thực phẩm | Làm hồ sơ tự công bố ngay từ tuần 1 (xem file 02) |
| Ảnh sản phẩm xấu làm hỏng thiết kế | Đầu tư chụp chuyên nghiệp, đây là khoản quan trọng nhất |
