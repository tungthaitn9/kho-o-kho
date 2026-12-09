# 03. Thiết kế và animation

## 1. Định hướng hình ảnh

- **Tông chủ đạo:** nền tối ấm (than củi `#14100D`) và kem giấy dó (`#F4EBDD`). Màu nhấn **đổi theo sản phẩm đang hiển thị** (xem bảng màu trong file 02).
- **Cảm giác:** "bếp than đỏ lửa", vừa mộc vừa cao cấp. Có vân giấy kraft, khói mờ, ánh sáng ấm.
- **Font** (Google Fonts, hỗ trợ tiếng Việt, tải qua `next/font`):
  - Tiêu đề: **Be Vietnam Pro** 800 hoặc **Bricolage Grotesque** (cá tính)
  - Nội dung: **Be Vietnam Pro** 400/500
  - Điểm nhấn kiểu viết tay: **Dancing Script** (dùng rất ít)
- **Bo góc** 20–28px, đổ bóng mềm có màu (colored shadow theo màu sản phẩm).

## 2. Nguyên tắc: chuyển cảnh KHÔNG dựa vào cuộn

Sản phẩm được trưng bày trong một **"Product Stage"** toàn màn hình. Có 5 cách đổi cảnh, không cách nào cần cuộn trang:

| Cách | Hành vi |
|---|---|
| **Autoplay** | Tự chuyển sau 6 giây. Có thanh tiến trình chạy dưới mỗi chấm. Tạm dừng khi rê chuột vào, khi tab bị ẩn (`visibilitychange`), hoặc khi người dùng vừa tương tác |
| **Nút ← →** | Nút tròn từ tính (magnetic button) hai bên |
| **Thumbnail / chấm** | Bấm vào hình nhỏ của sản phẩm để nhảy thẳng tới cảnh đó |
| **Vuốt / kéo** | Kéo ngang trên mobile và desktop (`drag="x"` của Motion, có quán tính) |
| **Bàn phím** | ← → để chuyển, Space để dừng/chạy autoplay (tốt cho khả năng truy cập) |

> Phần còn lại của trang (câu chuyện, cam kết, đánh giá, FAQ) **vẫn cuộn bình thường**, chỉ có hiệu ứng hiện dần nhẹ. **Không chiếm quyền cuộn (scroll-jacking)** vì nó gây khó chịu và hại SEO/UX.

## 3. Kịch bản một lần chuyển cảnh (≈ 1.2s)

Ví dụ: chuyển từ **Khô bò** sang **Khô gà lá chanh**.

| Thời điểm | Lớp | Hiệu ứng |
|---|---|---|
| 0 ms | Hộp khô bò | Xoay `rotate -12°`, thu nhỏ `scale .8`, mờ `blur 8px`, bay ra trái (`x -40vw`) |
| 0 ms | Chữ nền khổng lồ "KHÔ BÒ" (outline) | Trượt ra theo kiểu mặt nạ (mask) từng chữ cái, so le 20ms |
| 100 ms | Nền | **Đổi màu bằng gradient động**: đỏ ớt sang xanh lá chanh (đặt CSS variable `--accent`, transition 800ms). Thêm hiệu ứng "gợn" tròn loang ra từ tâm (`clip-path: circle()`) |
| 200 ms | Hạt nguyên liệu | Ớt và sa tế rơi ra. **Lá chanh, sợi gà** bay vào theo quỹ đạo cong, mỗi hạt có độ sâu khác nhau (parallax theo chuột) |
| 350 ms | Hộp khô gà | Rơi từ trên xuống với **spring** (`stiffness 120, damping 14`), nảy nhẹ, có bóng đổ co giãn bên dưới |
| 500 ms | Tên + giá + mô tả ngắn | Hiện từng dòng: `y 30 → 0`, `opacity 0 → 1`, so le 60ms. Giá chạy số (count-up) |
| 700 ms | Huy hiệu ("Bán chạy", "Cay vừa 🌶🌶") | Bật ra kiểu pop (`scale 0 → 1.1 → 1`) |
| liên tục | Khói / hơi nóng | Shader hoặc ảnh động khói nhẹ phía sau hộp, lặp vô hạn |

**Hiệu ứng phụ khi đứng yên:**

- Hộp **lơ lửng** nhẹ (`y ±8px`, 4s, lặp).
- **Nghiêng 3D theo chuột** (tilt ±10°) với ánh sáng phản chiếu chạy theo.
- Con trỏ tùy biến: vòng tròn đổi màu theo `--accent`, phóng to khi rê lên nút.

## 4. Các section của landing page

| # | Section | Animation |
|---|---|---|
| 0 | **Intro loader** (chỉ ở lần vào đầu, ≤ 1.2s) | Logo vẽ nét (SVG stroke), nắp hộp mở ra để lộ Product Stage. Dùng `sessionStorage` để không chạy lại |
| 1 | **Product Stage** (hero) | Như mục 3. Có nút CTA "Xem chi tiết" và "Đặt ngay" |
| 2 | Dải chạy chữ (marquee) | "Không chất bảo quản • Ship toàn quốc • Đổi trả 7 ngày •…" chạy vô hạn, đổi hướng khi rê chuột |
| 3 | Câu chuyện / quy trình | 4 bước (chọn nguyên liệu → tẩm ướp → sấy/nướng → đóng hộp), hiện dần khi vào màn hình |
| 4 | **Video Remotion** | Video 15–20s giới thiệu sản phẩm, tự phát, tắt tiếng, có poster |
| 5 | Combo quà tặng | Card 3D lật (flip) để xem bên trong hộp quà |
| 6 | Đánh giá khách hàng | Carousel tự chạy, ảnh thật của khách |
| 7 | FAQ | Accordion mượt (`height: auto` bằng Motion) |
| 8 | CTA cuối và footer | Nút Zalo/Messenger nổi, logo Bộ Công Thương |

## 5. Trang chi tiết sản phẩm `/san-pham/[slug]`

- **Chuyển trang liền mạch:** hộp sản phẩm ở landing **bay và biến hình** thành ảnh lớn ở trang chi tiết (View Transitions API của Next.js, hoặc `layoutId` của Motion).
- **Theme theo sản phẩm:** toàn trang lấy `--accent` từ màu nhận diện trong database.
- **Gallery:** ảnh chính, kéo để xoay 360° (image sequence 24–36 khung). Có nút xem video ngắn.
- **Chọn biến thể** (200g/500g, độ cay): giá chạy số, hộp đổi kích thước bằng animation.
- **Thêm vào giỏ:** hình hộp nhỏ bay theo đường cong vào icon giỏ hàng, icon nảy lên kèm số lượng.
- **Thanh mua hàng dính (sticky)** ở mobile.
- **Tabs:** Mô tả · Thành phần và dinh dưỡng · Bảo quản · Đánh giá. Đường gạch chân trượt theo tab.
- **"Ăn kèm ngon với…"**: sản phẩm liên quan.
- **FAQ riêng** của sản phẩm (có schema FAQ, xem file 05).

## 6. Thư viện dùng

| Thư viện | Vai trò |
|---|---|
| **Motion** (`motion/react`, tên mới của Framer Motion) | `AnimatePresence`, spring, drag/swipe, `layoutId`. Dùng cho phần lớn UI |
| **GSAP** (miễn phí hoàn toàn từ 2025) | Timeline phức tạp cho chuyển cảnh Product Stage, SplitText cho chữ |
| **Remotion** | Render video quảng cáo MP4/WebM (landing, Facebook/TikTok ads). `@remotion/player` để nhúng bản xem trước tương tác nếu cần |
| **Lenis** *(tùy chọn)* | Cuộn mượt cho phần nội dung. **Không** dùng để chiếm quyền cuộn |
| `tsparticles` hoặc canvas tự viết | Hạt nguyên liệu bay. Ưu tiên canvas tự viết cho nhẹ |

## 7. Quy tắc hiệu năng cho animation

- Chỉ animate `transform` và `opacity` (cùng `filter` ở mức nhẹ). Không animate `width`/`top`/`left`.
- Ảnh packshot dùng `next/image`, định dạng AVIF/WebP. **Ảnh sản phẩm đầu tiên đặt `priority`** vì nó là phần tử LCP.
- Chỉ preload ảnh của sản phẩm **kế tiếp**, không tải hết cùng lúc.
- Code animation nặng (GSAP, canvas hạt) nạp bằng `dynamic(() => import(...), { ssr: false })` **sau** khi nội dung chính đã hiển thị.
- `prefers-reduced-motion: reduce` thì tắt hạt, tắt tilt, chuyển cảnh chỉ còn fade, tắt autoplay.
- Autoplay dừng khi Stage ra khỏi màn hình (`IntersectionObserver`).
- Kiểm tra trên điện thoại Android tầm trung (Chrome DevTools: CPU 4x slowdown).
