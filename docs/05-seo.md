# 05. SEO đạt chuẩn

## 1. Nghiên cứu từ khóa (làm ở tuần 1)

Công cụ: Google Keyword Planner, Google Trends, gợi ý tự động của Google, mục "Mọi người cũng hỏi", Ahrefs/SEMrush (bản thử).

| Nhóm | Ví dụ từ khóa | Trang đích |
|---|---|---|
| Thương mại chung | đồ ăn vặt khô, khô ăn liền, khô đóng hộp | `/` |
| Sản phẩm | khô bò sợi, khô gà lá chanh hũ 500g, khô mực xé sẵn | `/san-pham/[slug]` |
| Quà tặng | quà tết đặc sản khô, hộp quà khô bò gà | `/san-pham/hop-qua-tet` |
| Thông tin (giai đoạn 2) | khô gà để được bao lâu, cách bảo quản khô bò, khô gà bao nhiêu calo | `/blog/...` |
| Local | mua khô gà ở [thành phố], khô bò ship nhanh HCM | `/`, Google Business Profile |

**Quy tắc:** mỗi trang chỉ nhắm **1 từ khóa chính** và 3–5 từ khóa phụ. Không để 2 trang cạnh tranh cùng một từ khóa.

## 2. SEO kỹ thuật (Next.js)

- [ ] **Render từ server**: toàn bộ tên, giá, mô tả của mọi sản phẩm có sẵn trong HTML (kiểm tra bằng "Xem nguồn trang"). Slider chỉ thay đổi phần hiển thị.
- [ ] Link sản phẩm dùng `<Link href>` (thẻ `<a>` thật), **không** dùng `onClick={router.push}`.
- [ ] `generateMetadata` cho từng trang: `title` ≤ 60 ký tự, `description` 140–160 ký tự, `alternates.canonical`.
- [ ] Mẫu title:
  - Trang chủ: `Khô Ăn Liền Đóng Hộp: Khô Bò, Khô Gà Chuẩn Vị | [Brand]`
  - Sản phẩm: `{Tên} {Quy cách}: {Lợi ích chính} | [Brand]`
- [ ] `metadataBase` = domain chính. Open Graph và Twitter card đầy đủ. `opengraph-image.tsx` tạo ảnh 1200×630 theo từng sản phẩm.
- [ ] `app/sitemap.ts` sinh sitemap động từ Supabase (có `lastModified` = `updated_at`).
- [ ] `app/robots.ts`: cho phép tất cả, chặn `/admin`, `/api`, khai báo sitemap.
- [ ] `<html lang="vi">`.
- [ ] URL tiếng Việt không dấu, gạch ngang, chữ thường: `/san-pham/kho-ga-la-chanh`.
- [ ] Canonical tuyệt đối. Bỏ tham số `?utm_*` khỏi canonical.
- [ ] Trang 404 tùy biến có link về sản phẩm. Trả đúng mã 404 (`notFound()`).
- [ ] Chuyển hướng 301 cho slug cũ khi đổi tên (cấu hình `redirects` trong `next.config.ts` hoặc lưu bảng redirect).
- [ ] Môi trường preview đặt `noindex`.
- [ ] HTTPS, HSTS (Vercel có sẵn).
- [ ] Một thẻ `<h1>` duy nhất mỗi trang, heading theo thứ tự (h1 → h2 → h3).
- [ ] Breadcrumb hiển thị trên trang chi tiết: Trang chủ › Sản phẩm › Khô gà lá chanh.

## 3. Dữ liệu có cấu trúc (JSON-LD, schema.org)

| Trang | Schema |
|---|---|
| Toàn site (`layout.tsx`) | `Organization` (logo, sameAs: Facebook/TikTok/Zalo, contactPoint), `WebSite` |
| Trang chủ | `ItemList` các sản phẩm nổi bật, `FAQPage` |
| Chi tiết | **`Product`** + `Offer` (price, priceCurrency `VND`, availability, `shippingDetails`, `hasMerchantReturnPolicy`) + `AggregateRating` + `Review` · `BreadcrumbList` · `FAQPage` |
| Liên hệ | `LocalBusiness` (nếu có cửa hàng hoặc xưởng thật) |

Ví dụ JSON-LD cho Product:

```json
{
  "@context": "https://schema.org",
  "@type": "Product",
  "name": "Khô gà lá chanh hũ 200g",
  "image": ["https://.../kho-ga-1.webp"],
  "description": "Khô gà xé sợi tẩm lá chanh, cay vừa, ăn liền...",
  "sku": "KG-01-200",
  "brand": { "@type": "Brand", "name": "[Brand]" },
  "offers": {
    "@type": "Offer",
    "url": "https://domain.vn/san-pham/kho-ga-la-chanh",
    "priceCurrency": "VND",
    "price": "89000",
    "availability": "https://schema.org/InStock",
    "itemCondition": "https://schema.org/NewCondition"
  },
  "aggregateRating": { "@type": "AggregateRating", "ratingValue": "4.8", "reviewCount": "126" }
}
```

> **Chỉ** dùng `aggregateRating` khi có đánh giá thật hiển thị trên trang. Đánh giá giả có thể bị Google phạt.

Kiểm tra bằng: **Rich Results Test** và **Schema Markup Validator**.

## 4. Hiệu năng (Core Web Vitals là yếu tố xếp hạng)

- [ ] LCP: ảnh packshot đầu tiên dùng `priority` và `fetchPriority="high"`, đúng kích thước, AVIF.
- [ ] CLS: mọi ảnh/video có `width`/`height` hoặc `aspect-ratio`. Font dùng `next/font` (không bị nháy chữ).
- [ ] INP: animation nặng tách khỏi luồng chính, không chạy JS dài khi bấm nút.
- [ ] JS: chỉ đánh dấu `'use client'` ở component cần tương tác. Import động GSAP/canvas/Remotion Player.
- [ ] Video: `preload="none"` kèm poster, chỉ phát khi trong màn hình.
- [ ] Mục tiêu Lighthouse mobile ≥ 90. Theo dõi số liệu thật bằng Vercel Speed Insights.

## 5. Nội dung on-page (trang chi tiết)

- [ ] Mô tả 300–600 từ, **viết riêng** (không copy từ Shopee hay đối thủ). Từ khóa chính xuất hiện ở h1, đoạn đầu, 1 thẻ h2, alt ảnh chính.
- [ ] Trình bày rõ: nguồn gốc nguyên liệu, quy trình, hạn dùng, bảo quản, gợi ý ăn kèm. Đây là các tín hiệu E-E-A-T.
- [ ] Alt ảnh mô tả thật: `"Hũ khô gà lá chanh 200g mở nắp, sợi gà vàng óng"`.
- [ ] FAQ 3–5 câu trả lời đúng các câu người dùng hay tìm.
- [ ] Liên kết nội bộ: sản phẩm liên quan, combo, bài blog.
- [ ] Đánh giá thật có ảnh của khách (nội dung do người dùng tạo, luôn mới).

## 6. Off-page và local

- [ ] **Google Search Console**: xác minh domain, nộp sitemap, theo dõi lỗi index.
- [ ] **Google Business Profile** (nếu có địa chỉ xưởng/cửa hàng): ảnh, giờ mở cửa, link web.
- [ ] **Google Merchant Center**: đăng sản phẩm miễn phí lên tab Mua sắm (dùng feed từ Supabase).
- [ ] Đồng bộ thông tin tên, địa chỉ, SĐT (NAP) trên Facebook, Zalo OA, Shopee, Google.
- [ ] Backlink: báo ẩm thực, blog review đồ ăn, hội nhóm, KOC TikTok kèm link.
- [ ] GA4 hoặc Vercel Analytics: theo dõi sự kiện `view_item`, `add_to_cart`, `begin_checkout`, `purchase`.

## 7. Animation và SEO: những điều cần tránh

| ❌ Tránh | ✅ Thay bằng |
|---|---|
| Nội dung chỉ xuất hiện sau khi JS chạy hoặc sau animation | SSR nội dung; animation chỉ là lớp trình bày |
| Loader che trang > 1.5s ở mọi lần vào | Loader ngắn, chỉ ở lần vào đầu, không chặn LCP |
| Chữ được vẽ vào canvas hoặc video | Chữ HTML thật đặt đè lên |
| Slider dùng `display:none` cho sản phẩm ẩn mà không có link | Có danh sách link `<a>` tới mọi sản phẩm (thumbnail) |
| Scroll-jacking | Cuộn tự nhiên; chuyển cảnh sản phẩm bằng nút, vuốt, autoplay |
