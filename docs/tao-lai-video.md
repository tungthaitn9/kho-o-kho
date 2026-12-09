# Nút "Tạo lại video" (Admin → Video)

Bấm nút → web gọi GitHub Actions (`.github/workflows/render-video.yml`) → máy GitHub lấy sản phẩm đang hiện trên web từ Supabase,
xuất video bằng Remotion → tải `hero-*.mp4` + ảnh bìa lên Supabase Storage (bucket `site-media`, tự tạo) → báo web làm mới.
Trang chủ đọc `site-media/hero/latest.json`; chưa có thì dùng `web/public/videos/hero.mp4`. Không cần deploy lại.

## Cài đặt một lần

### 1. Khoá cho GitHub Actions
Chạy ở thư mục gốc repo (đọc từ `web/.env.local`, không in giá trị ra):

```bash
bash scripts/setup-video-secrets.sh
```

Đặt 5 secret: `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `REVALIDATE_SECRET`, `SITE_URL`.

### 2. Token để admin gọi được GitHub
1. Mở https://github.com/settings/personal-access-tokens/new (Fine-grained token).
2. Repository access: **Only select repositories** → chọn `kho-o-kho`.
3. Permissions → Repository permissions → **Actions: Read and write**. Không cần quyền nào khác.
4. Đặt hạn dùng (vd 1 năm), bấm Generate, sao chép token.

### 3. Đưa token lên Vercel
```bash
cd ~/Desktop/kho-an-lien && vercel env add GITHUB_TOKEN production
```
(dán token khi được hỏi), rồi:
```bash
cd ~/Desktop/kho-an-lien && printf 'tungthaitn9/kho-o-kho' | vercel env add GITHUB_REPO production
```
Muốn thử trên máy thì thêm hai dòng `GITHUB_TOKEN=…` và `GITHUB_REPO=tungthaitn9/kho-o-kho` vào `web/.env.local`.

### 4. Deploy lại để web nhận biến mới
Đẩy một commit lên `main`, hoặc Vercel → Deployments → Redeploy.

## Khi lỗi
- Admin → Video → "Các lần gần đây" → **Xem log** để xem bước nào lỗi.
- Token hết hạn → tạo token mới (bước 2–4).
- Xuất video trên máy: `cd video && npm run render:hero` (ghi vào `web/public/videos/`, dùng làm video dự phòng).
