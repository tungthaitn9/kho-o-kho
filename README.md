# Khờ Ô Khô: Landing page + trang chi tiết sản phẩm

Dự án web bán **khô đóng hộp, ăn liền** (khô bò, khô gà, khô mực, cá khô…).

**Stack:** Next.js 16 (App Router) · Vercel · Supabase · Remotion · Tailwind CSS v4 · Motion (Framer Motion) / GSAP

## Bộ tài liệu kế hoạch

| File | Nội dung |
|---|---|
| [docs/01-ke-hoach-tong-the.md](docs/01-ke-hoach-tong-the.md) | Mục tiêu, phạm vi, lộ trình 6 tuần, các mốc |
| [docs/02-san-pham.md](docs/02-san-pham.md) | Kế hoạch tạo sản phẩm: dòng hàng, bao bì, pháp lý, chụp ảnh |
| [docs/03-thiet-ke-animation.md](docs/03-thiet-ke-animation.md) | Hệ thống thiết kế, kịch bản animation chuyển cảnh **không cần cuộn** |
| [docs/04-kien-truc-ky-thuat.md](docs/04-kien-truc-ky-thuat.md) | Cấu trúc thư mục Next.js, Supabase, Remotion, deploy Vercel |
| [docs/05-seo.md](docs/05-seo.md) | Checklist SEO kỹ thuật, nội dung, local, schema.org |
| [docs/06-checklist-cong-viec.md](docs/06-checklist-cong-viec.md) | Danh sách việc cần làm, đánh dấu tiến độ |
| [supabase/schema.sql](supabase/schema.sql) | Schema database khởi đầu |

## Chạy dự án

```bash
cd web && npm install && npm run dev      # http://localhost:3000
```

- Chưa cấu hình Supabase thì web dùng **dữ liệu mẫu** trong `web/src/data/products.ts`.
- Kết nối Supabase: chạy `supabase/schema.sql`, rồi copy `web/.env.example` thành `web/.env.local` và điền key.
- Đổi tên thương hiệu, SĐT, Zalo: `web/src/lib/site.ts`.
- Có ảnh chụp thật: đặt URL vào trường `packshot` của sản phẩm (thay hũ vẽ SVG).

```bash
cd video && npm install && npm run studio   # xem/chỉnh video Remotion
cd video && npm run render:hero             # xuất video ra web/public/videos/hero.mp4
```

## Triển khai (Vercel)

- Web: https://kho-o-kho.vercel.app. Project Vercel `kho-o-kho`, thư mục gốc `web`.
- Đẩy code lên nhánh `main` → Vercel tự deploy production. Nhánh khác → bản xem trước.
- Biến môi trường đặt trên Vercel (Settings → Environment Variables), không commit `.env*`.
- Đổi sản phẩm xong muốn video cập nhật: Admin → Video → **Tạo lại video** (GitHub Actions xuất, không cần deploy). Cài đặt: [docs/tao-lai-video.md](docs/tao-lai-video.md).

## Cấu trúc

- `web/`: Next.js 16 (landing, trang chi tiết, giỏ hàng, SEO)
- `video/`: Remotion (HeroLoop 16:9, ProductReel 9:16)
- `supabase/`: schema database
- `docs/`: bộ kế hoạch
