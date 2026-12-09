# 04. Kiến trúc kỹ thuật

## 1. Tổng quan

```
Trình duyệt ──► Vercel (Next.js 16, App Router)
                 ├─ Server Components: đọc sản phẩm từ Supabase, render HTML (SSG + ISR)
                 ├─ Server Actions: tạo đơn hàng, ghi vào Supabase, báo Telegram/Zalo
                 ├─ Route /api/revalidate: Supabase webhook gọi khi sửa sản phẩm
                 └─ Ảnh: next/image → Supabase Storage (CDN)
Supabase ──► Postgres (products, variants, orders, reviews) + Storage (ảnh/video) + Auth (admin)
Remotion ──► render video ở máy local hoặc Remotion Lambda → upload lên Supabase Storage/Vercel Blob
```

**Chiến lược render:** trang sản phẩm dùng `generateStaticParams` (tạo HTML tĩnh lúc build) cộng **ISR** (`revalidate` theo tag khi admin sửa). Kết quả: nhanh như trang tĩnh, SEO tốt nhất.

## 2. Cấu trúc thư mục (monorepo đơn giản)

```
kho-an-lien/
├─ docs/                      # bộ kế hoạch này
├─ supabase/
│  ├─ schema.sql
│  └─ seed.sql
├─ web/                       # ứng dụng Next.js
│  ├─ src/
│  │  ├─ app/
│  │  │  ├─ layout.tsx               # font, metadata gốc, JSON-LD Organization
│  │  │  ├─ page.tsx                 # landing
│  │  │  ├─ san-pham/
│  │  │  │  ├─ page.tsx              # danh sách
│  │  │  │  └─ [slug]/
│  │  │  │     ├─ page.tsx           # chi tiết + generateMetadata + JSON-LD Product
│  │  │  │     └─ opengraph-image.tsx# OG image động theo sản phẩm
│  │  │  ├─ chinh-sach-giao-hang/page.tsx
│  │  │  ├─ chinh-sach-doi-tra/page.tsx
│  │  │  ├─ lien-he/page.tsx
│  │  │  ├─ admin/…                  # bảo vệ bằng Supabase Auth
│  │  │  ├─ api/revalidate/route.ts
│  │  │  ├─ sitemap.ts
│  │  │  ├─ robots.ts
│  │  │  ├─ manifest.ts
│  │  │  └─ not-found.tsx
│  │  ├─ components/
│  │  │  ├─ stage/                   # ProductStage, StageControls, IngredientParticles, ProductCan
│  │  │  ├─ product/                 # Gallery360, VariantPicker, AddToCart, StickyBuyBar, Tabs
│  │  │  ├─ sections/                # Marquee, Story, Combo, Reviews, Faq, FinalCta
│  │  │  ├─ ui/                      # Button, MagneticButton, Badge, Cursor
│  │  │  └─ seo/JsonLd.tsx
│  │  ├─ lib/
│  │  │  ├─ supabase/server.ts       # createServerClient (@supabase/ssr)
│  │  │  ├─ supabase/client.ts
│  │  │  ├─ queries.ts               # getProducts, getProductBySlug (có cache tag)
│  │  │  └─ notify.ts                # gửi Telegram/Zalo khi có đơn
│  │  ├─ actions/order.ts            # Server Action đặt hàng (validate bằng zod)
│  │  └─ styles/globals.css          # Tailwind v4 + CSS variables (--accent…)
│  └─ next.config.ts
└─ video/                     # dự án Remotion riêng
   ├─ src/
   │  ├─ Root.tsx
   │  ├─ compositions/
   │  │  ├─ HeroLoop.tsx            # 1920x1080, 15s, cho landing
   │  │  ├─ ProductReel.tsx         # 1080x1920, 20s, TikTok/Reels, nhận props sản phẩm
   │  │  └─ ProductCard.tsx         # 1080x1080, ảnh/video vuông cho Facebook
   │  └─ components/ (Can, Particles, PriceTag, Subtitle)
   └─ package.json
```

## 3. Thư viện chính

```bash
# trong web/
npm i @supabase/supabase-js @supabase/ssr motion gsap @gsap/react zod clsx
npm i -D @types/node schema-dts      # schema-dts: kiểu TypeScript cho JSON-LD

# trong video/
npx create-video@latest              # khởi tạo Remotion
```

## 4. Supabase

- Schema xem [../supabase/schema.sql](../supabase/schema.sql). Các bảng: `products`, `product_variants`, `product_images`, `faqs`, `reviews`, `orders`, `order_items`.
- **RLS (Row Level Security):**
  - Người dùng ẩn danh chỉ **đọc** sản phẩm có `is_published = true` và review đã duyệt.
  - Người dùng ẩn danh **không** được đọc hay ghi trực tiếp bảng `orders`. Đơn hàng tạo qua Server Action dùng `service_role` key (chỉ có ở server, không bao giờ lộ ra client).
  - Admin (email trong bảng `admins`) được toàn quyền.
- **Storage bucket:** `products` (public), `videos` (public).
- **Webhook:** khi `products` thay đổi thì gọi `POST /api/revalidate?secret=…` để chạy `revalidateTag('products')`.
- Chống spam form: Cloudflare Turnstile hoặc honeypot cộng giới hạn tần suất (rate limit) theo IP.

## 5. Remotion: dùng để làm gì

1. **HeroLoop:** video nền hoặc section video trên landing. Xuất MP4 (H.264) và WebM, kèm ảnh poster. Tải với `preload="none"` và chỉ phát khi vào màn hình.
2. **ProductReel:** **template video theo dữ liệu**. Truyền props `{ name, price, color, images }` lấy từ Supabase để render tự động video cho từng sản phẩm, dùng chạy quảng cáo TikTok/Reels.
3. Tùy chọn: `@remotion/player` trên trang chi tiết để người xem bấm chọn vị rồi thấy video đổi ngay (tương tác). Nạp lười (lazy) vì gói khá nặng.

> Remotion **không** chạy lúc người dùng truy cập. Video được render sẵn, nên web vẫn nhẹ.

Lệnh render:

```bash
npx remotion render HeroLoop out/hero.mp4
npx remotion render ProductReel out/kho-bo.mp4 --props='{"slug":"kho-bo-soi"}'
```

## 6. Deploy Vercel

- Repo GitHub, kết nối Vercel, đặt **Root Directory = `web`**.
- Biến môi trường: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATE_SECRET`, `TELEGRAM_BOT_TOKEN`, `TELEGRAM_CHAT_ID`, `NEXT_PUBLIC_SITE_URL`.
- Bật **Vercel Analytics + Speed Insights** để theo dõi Core Web Vitals thực tế.
- Domain: trỏ về Vercel, chuyển hướng 301 từ `www` về domain gốc (hoặc ngược lại, chọn một).
- Mỗi Pull Request có một bản Preview riêng. Chặn index bản preview bằng `X-Robots-Tag: noindex` khi `VERCEL_ENV !== 'production'`.

## 7. Phác thảo component ProductStage

```tsx
'use client'
import { AnimatePresence, motion } from 'motion/react'

export function ProductStage({ products }: { products: StageProduct[] }) {
  const [i, setI] = useState(0)
  const [dir, setDir] = useState(1)
  const p = products[i]
  const go = (n: number) => { setDir(n > i ? 1 : -1); setI((n + products.length) % products.length) }

  useAutoplay(() => go(i + 1), 6000)              // dừng khi hover / ẩn tab / reduced-motion
  useKeyboard({ ArrowRight: () => go(i + 1), ArrowLeft: () => go(i - 1) })

  return (
    <section aria-roledescription="carousel" aria-label="Sản phẩm nổi bật"
             style={{ '--accent': p.color } as React.CSSProperties}>
      <AnimatePresence mode="popLayout" custom={dir}>
        <motion.div key={p.slug} drag="x" onDragEnd={(_, info) => swipe(info, go, i)}
          initial={{ x: dir * 400, y: -120, rotate: dir * 12, opacity: 0 }}
          animate={{ x: 0, y: 0, rotate: 0, opacity: 1, transition: { type: 'spring', stiffness: 120, damping: 14 } }}
          exit={{ x: -dir * 400, rotate: -dir * 12, scale: .8, filter: 'blur(8px)', opacity: 0 }}>
          <Image src={p.packshot} alt={p.name} priority={i === 0} … />
        </motion.div>
      </AnimatePresence>
      {/* Tên, giá, nút CTA với <Link href={`/san-pham/${p.slug}`}> */}
      {/* Danh sách tất cả sản phẩm render sẵn (sr-only hoặc thumbnail) để Google đọc được */}
    </section>
  )
}
```
