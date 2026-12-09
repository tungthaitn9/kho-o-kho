# 06. Checklist công việc

Đánh dấu `[x]` khi xong.

## A. Sản phẩm và pháp lý
- [ ] Chốt 4–6 SKU, công thức, quy cách, giá vốn
- [ ] Chọn nhà cung cấp hộp/hũ và xưởng gia công (nếu thuê)
- [ ] Đặt tên thương hiệu, kiểm tra trùng nhãn hiệu, mua domain
- [ ] Thiết kế logo và nhãn (đủ nội dung bắt buộc)
- [ ] Kiểm nghiệm sản phẩm và nộp hồ sơ tự công bố
- [ ] Chụp packshot tách nền, ảnh lifestyle, nguyên liệu rời; quay footage
- [ ] Viết nội dung cho từng sản phẩm (mô tả, FAQ, alt ảnh)
- [ ] Ký hợp đồng đơn vị vận chuyển, thiết lập COD

## B. Thiết kế
- [ ] Moodboard, bảng màu theo sản phẩm, font
- [ ] Wireframe landing + chi tiết (mobile trước)
- [ ] UI Figma hoàn chỉnh + prototype chuyển cảnh Product Stage
- [ ] Bộ icon, ảnh OG, favicon

## C. Nền tảng
- [ ] Repo GitHub, khởi tạo Next.js (`web/`) và Remotion (`video/`)
- [ ] Tạo project Supabase, chạy `supabase/schema.sql`, tạo bucket, nhập dữ liệu mẫu
- [ ] Kết nối Vercel, biến môi trường, domain
- [ ] Cấu hình ESLint, Prettier, Tailwind v4, `next/font`

## D. Landing page
- [ ] Layout, header (logo, giỏ hàng, nút Zalo), footer (chính sách, logo Bộ Công Thương)
- [ ] **ProductStage**: chuyển cảnh, autoplay, nút, thumbnail, vuốt, bàn phím
- [ ] Hạt nguyên liệu (canvas), tilt 3D, đổi màu nền theo `--accent`
- [ ] Intro loader (chỉ lần đầu)
- [ ] Marquee, Câu chuyện/quy trình, Video, Combo, Đánh giá, FAQ, CTA cuối
- [ ] Hỗ trợ `prefers-reduced-motion`

## E. Trang chi tiết sản phẩm
- [ ] `generateStaticParams` + ISR theo tag
- [ ] Chuyển trang biến hình từ landing (View Transition / `layoutId`)
- [ ] Gallery + xoay 360°, video
- [ ] Chọn biến thể, giá chạy số, thêm vào giỏ (hộp bay vào giỏ)
- [ ] Sticky buy bar trên mobile
- [ ] Tabs mô tả, dinh dưỡng, bảo quản, đánh giá; sản phẩm liên quan; FAQ
- [ ] Breadcrumb

## F. Đặt hàng và admin
- [ ] Giỏ hàng (localStorage) + form đặt hàng (zod validate, chống spam)
- [ ] Server Action tạo đơn và gửi thông báo Telegram/Zalo
- [ ] Trang cảm ơn kèm mã đơn
- [ ] Admin: đăng nhập, danh sách đơn, đổi trạng thái, sửa sản phẩm, duyệt review
- [ ] Webhook để revalidate khi sửa sản phẩm

## G. Video Remotion
- [ ] HeroLoop 16:9 (landing)
- [ ] ProductReel 9:16 theo props (TikTok/Reels)
- [ ] Render, nén, upload, gắn poster

## H. SEO (xem file 05)
- [ ] Metadata, canonical, OG image động
- [ ] sitemap.ts, robots.ts, manifest.ts
- [ ] JSON-LD: Organization, WebSite, Product, Breadcrumb, FAQ
- [ ] Rich Results Test: không lỗi
- [ ] Search Console + nộp sitemap; Merchant Center
- [ ] Google Business Profile

## I. Kiểm thử và ra mắt
- [ ] Lighthouse mobile ≥ 90 (Performance, A11y, Best Practices, SEO)
- [ ] Test Safari iOS, Chrome Android tầm trung, Zalo in-app browser, Facebook in-app browser
- [ ] Test bàn phím và screen reader cho ProductStage
- [ ] Đặt thử 3 đơn thật end-to-end
- [ ] Thông báo website với Bộ Công Thương
- [ ] Ra mắt 🎉: chạy quảng cáo bằng video Remotion
