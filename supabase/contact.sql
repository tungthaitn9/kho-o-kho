-- Thông tin liên hệ + trang Liên hệ (Admin → Liên hệ) và hộp lời nhắn khách gửi từ trang Liên hệ.
-- Chạy một lần trong Supabase → SQL Editor. Chạy lại nhiều lần cũng không sao.
alter table stage_settings add column if not exists contact jsonb;
insert into stage_settings (id) values (1) on conflict (id) do nothing;

create table if not exists contact_messages (
  id         uuid primary key default gen_random_uuid(),
  name       text not null,
  phone      text not null,
  message    text not null,
  handled    boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists contact_messages_created_idx on contact_messages (created_at desc);

-- Khách gửi qua Server Action (service role) nên KHÔNG mở quyền ghi công khai; chỉ admin xem/sửa/xoá.
alter table contact_messages enable row level security;
drop policy if exists "admin all contact messages" on contact_messages;
create policy "admin all contact messages" on contact_messages for all using (is_admin()) with check (is_admin());

-- Báo PostgREST nạp lại cấu trúc bảng để thấy cột/bảng mới ngay
notify pgrst, 'reload schema';
