-- Nội dung, thứ tự và ẩn/hiện các phần trang chủ: sửa trong Admin → Trang chủ.
-- Chạy một lần trong Supabase → SQL Editor. Chạy lại nhiều lần cũng không sao.
alter table stage_settings add column if not exists home jsonb;

-- Bảo đảm có hàng cài đặt (id = 1) để lưu
insert into stage_settings (id) values (1) on conflict (id) do nothing;

-- Báo PostgREST nạp lại cấu trúc bảng để thấy cột mới ngay
notify pgrst, 'reload schema';
