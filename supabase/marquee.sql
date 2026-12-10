-- Dải chữ chạy dưới banner trang chủ: sửa trong Admin → Hiệu ứng → "Dải chữ chạy".
-- Chạy một lần trong Supabase → SQL Editor. Chạy lại nhiều lần cũng không sao.
alter table stage_settings add column if not exists marquee jsonb;

-- Bảo đảm có hàng cài đặt (id = 1) để lưu
insert into stage_settings (id) values (1) on conflict (id) do nothing;
