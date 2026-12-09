# 02. Kế hoạch tạo sản phẩm: khô đóng hộp ăn liền

## 1. Định vị

- **Concept:** "Khô ngon chuẩn vị nhà làm, mở hộp là ăn": sạch, không chất bảo quản độc hại, tiện mang theo.
- **Khách hàng mục tiêu:**
  1. Dân văn phòng 22–35 tuổi cần đồ ăn vặt hoặc đồ nhắm.
  2. Người mua quà biếu (Tết, Trung thu, công tác).
  3. Sinh viên, người đi phượt hoặc cắm trại.
- **Điểm khác biệt (USP):** hộp thiếc hoặc hũ kín bảo quản lâu, vị đặc sản vùng miền, khẩu phần vừa ăn, có nguồn gốc rõ (QR truy xuất).

## 2. Dòng sản phẩm đề xuất (MVP: 4–6 SKU)

| SKU | Tên | Hương vị | Quy cách | Màu nhận diện (dùng cho animation) |
|---|---|---|---|---|
| KB-01 | Khô bò sợi | Cay vừa, sa tế | Hũ 200g / hộp 500g | Đỏ ớt `#C8341E` |
| KG-01 | Khô gà lá chanh | Lá chanh, ớt | Hũ 200g / hộp 500g | Xanh lá chanh `#7BA428` |
| KM-01 | Khô mực nướng xé | Nướng than, tương ớt kèm | Hộp 100g | Cam nướng `#E07A1F` |
| KC-01 | Cá cơm rim | Mắm tỏi ớt | Hũ 150g | Vàng nghệ `#E2A400` |
| KH-01 | Khô heo cháy tỏi | Tỏi phi | Hũ 200g | Nâu caramel `#8A4B22` |
| COMBO | Hộp quà Tết | 3–4 vị | Hộp giấy cứng cao cấp | Đỏ đô + vàng kim |

> Mỗi sản phẩm có **một màu nhận diện riêng**. Khi chuyển cảnh trên web, nền, ánh sáng và các hạt trang trí sẽ đổi theo màu này. Đây là "linh hồn" của animation.

## 3. Bao bì

- **Loại hộp:** hũ PET nắp nhôm (rẻ, nhìn thấy sản phẩm) hoặc lon thiếc nắp khui (cao cấp, giữ lâu). Có thể thêm túi zip kraft để bán giá rẻ.
- **Thiết kế nhãn:** đồng bộ font và màu với website. Có QR dẫn tới `/san-pham/[slug]?utm_source=packaging`.
- **Nội dung nhãn bắt buộc** (Nghị định 43/2017/NĐ-CP, sửa đổi bởi NĐ 111/2021): tên sản phẩm, thành phần, khối lượng tịnh, ngày sản xuất, hạn sử dụng, hướng dẫn bảo quản, tên và địa chỉ tổ chức chịu trách nhiệm, xuất xứ, thông tin cảnh báo (nếu có), thông tin dinh dưỡng (khuyến khích).

## 4. Pháp lý thực phẩm (cần làm trước khi bán)

> Đây là định hướng chung. Hãy xác nhận lại với cơ quan quản lý hoặc đơn vị tư vấn tại địa phương vì quy định có thể thay đổi.

- [ ] Đăng ký hộ kinh doanh hoặc doanh nghiệp, ngành nghề sản xuất/kinh doanh thực phẩm.
- [ ] **Giấy chứng nhận cơ sở đủ điều kiện ATTP**. Nếu thuê gia công (OEM), dùng giấy tờ của xưởng gia công.
- [ ] **Kiểm nghiệm sản phẩm** tại phòng thí nghiệm được công nhận (vi sinh, kim loại nặng…).
- [ ] **Tự công bố sản phẩm** (Nghị định 15/2018/NĐ-CP), nộp tại Ban Quản lý ATTP hoặc Sở Y tế/Sở Công Thương.
- [ ] Đăng ký **mã vạch GS1** (nếu bán qua siêu thị hoặc sàn TMĐT).
- [ ] **Thông báo website TMĐT bán hàng** với Bộ Công Thương (online.gov.vn), sau đó gắn logo "Đã thông báo" ở footer.
- [ ] Đăng ký nhãn hiệu tại Cục SHTT (khuyến khích, bảo vệ thương hiệu).

## 5. Chụp ảnh và video (rất quan trọng cho web)

| Loại | Số lượng/SKU | Dùng cho |
|---|---|---|
| Ảnh **packshot nền trong suốt** (PNG/WebP alpha), 3 góc: thẳng, 3/4, nắp mở | 3 | Product Stage (animation chính) |
| Ảnh **cận chất liệu** (sợi khô, gia vị, hạt ớt) | 3–5 | Gallery, texture nền |
| Ảnh **lifestyle** (bàn nhậu, văn phòng, picnic) | 3 | Trang chi tiết, OG image |
| Nguyên liệu rời (lá chanh, ớt, tỏi, sợi khô) chụp **tách nền** | 5–10 mảnh | "Hạt bay" trong animation chuyển cảnh |
| Footage quay chậm (xé khô, rắc gia vị, mở nắp) | 3–5 clip | Đưa vào video Remotion |

**Lưu ý:** chụp cùng một hướng ánh sáng (ví dụ từ trên trái) để khi ghép vào animation các sản phẩm trông đồng nhất.

## 6. Nội dung cho mỗi sản phẩm (nhập vào Supabase)

- Tên, slug, mô tả ngắn (≤ 160 ký tự, dùng làm meta description), mô tả dài (300–600 từ, dùng cho SEO)
- Thành phần, giá trị dinh dưỡng, hạn sử dụng, cách bảo quản, gợi ý ăn kèm
- Biến thể (khối lượng, độ cay) kèm giá
- Màu nhận diện, ảnh packshot, ảnh gallery
- FAQ riêng: 3–5 câu (ví dụ: "Khô bò có cay không?", "Để được bao lâu sau khi mở?")

## 7. Giá và vận hành

- Tính giá theo công thức: giá vốn + bao bì + vận chuyển trung bình + 30–50% biên lợi nhuận. So sánh với đối thủ trên Shopee.
- Vận chuyển: GHN/GHTK/Viettel Post, hỗ trợ COD. Miễn phí ship từ X đồng để tăng giá trị đơn.
- Nhận đơn: form trên web lưu vào Supabase, bắn thông báo qua bot Telegram hoặc Zalo OA để chủ shop xác nhận.
