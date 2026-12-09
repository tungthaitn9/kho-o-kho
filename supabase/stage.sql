-- =========================================================
-- Mẫu hiệu ứng cho banner trang chủ (chạy sau schema.sql)
-- Chạy lại nhiều lần vẫn an toàn.
-- =========================================================

create table if not exists stage_templates (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  config      jsonb not null default '{}',   -- xem web/src/lib/stage.ts (StageConfig)
  sort_order  int default 0,
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

create table if not exists stage_settings (
  id                  smallint primary key default 1 check (id = 1),  -- chỉ một hàng
  default_template_id uuid references stage_templates(id) on delete set null,
  mode                text not null default 'per_product' check (mode in ('per_product', 'all')),
  source              text not null default 'all' check (source in ('all', 'featured')),
  autoplay            boolean not null default true,
  pause_on_hover      boolean not null default true,
  show_thumbs         boolean not null default true,
  show_counter        boolean not null default true,
  show_arrows         boolean not null default true,
  eyebrow             text,
  updated_at          timestamptz default now()
);

alter table products add column if not exists stage_template_id uuid references stage_templates(id) on delete set null;

alter table stage_templates enable row level security;
alter table stage_settings  enable row level security;

drop policy if exists "public read stage templates" on stage_templates;
drop policy if exists "admin all stage templates"   on stage_templates;
drop policy if exists "public read stage settings"  on stage_settings;
drop policy if exists "admin all stage settings"    on stage_settings;
create policy "public read stage templates" on stage_templates for select using (true);
create policy "admin all stage templates"   on stage_templates for all using (is_admin()) with check (is_admin());
create policy "public read stage settings"  on stage_settings  for select using (true);
create policy "admin all stage settings"    on stage_settings  for all using (is_admin()) with check (is_admin());

grant select on stage_templates, stage_settings to anon, authenticated;
grant insert, update, delete on stage_templates, stage_settings to authenticated;
grant select, insert, update, delete on stage_templates, stage_settings to service_role;

-- ===== Các mẫu có sẵn (thiếu trường nào thì web tự lấy giá trị mặc định) =====
insert into stage_templates (name, sort_order, config)
select v.name, v.sort_order, v.config::jsonb
from (values
  ('Lửa than', 0, '{}'),
  ('Phóng to êm', 1, '{"duration":7,"jar":{"enter":"zoom","exit":"zoom","speed":0.8,"bounce":0.15},"bg":{"style":"spotlight","ring":false,"fade":1.2},"title":{"effect":"fade","look":"solid"},"text":{"effect":"fade","stagger":0.1},"particles":{"count":4,"enter":"pop","drift":true}}'),
  ('Rơi & nảy', 2, '{"jar":{"enter":"drop","exit":"drop","speed":1.1,"bounce":0.9},"title":{"effect":"pop"},"particles":{"enter":"rain","size":0.9}}'),
  ('Lật 3D', 3, '{"jar":{"enter":"flip","exit":"flip","bounce":0.3,"tilt":1.6},"bg":{"style":"linear"},"title":{"effect":"slide"},"text":{"effect":"slide"},"particles":{"count":5,"enter":"burst"}}'),
  ('Xoáy lốc', 4, '{"duration":6,"jar":{"enter":"spin","exit":"spin","speed":1.2,"bounce":0.5},"title":{"effect":"zoom"},"text":{"effect":"scale","stagger":0.05},"particles":{"enter":"pop","size":1.2}}'),
  ('Tối giản', 5, '{"duration":8,"jar":{"enter":"fade","exit":"fade","tilt":0.5},"bg":{"style":"solid","vignette":0.3,"ring":false,"smoke":false},"title":{"show":false},"text":{"effect":"fade"},"particles":{"count":0}}')
) as v(name, sort_order, config)
where not exists (select 1 from stage_templates t where t.name = v.name);

insert into stage_settings (id, default_template_id)
select 1, (select id from stage_templates where name = 'Lửa than' limit 1)
on conflict (id) do nothing;

-- Chữ nền khổng lồ riêng cho từng sản phẩm (trống = lấy theo tên)
alter table products add column if not exists stage_word text check (char_length(stage_word) <= 30);

-- Bố cục tổng của banner: split | mirror | center | coverflow | poster
alter table stage_settings add column if not exists layout text not null default 'split';
