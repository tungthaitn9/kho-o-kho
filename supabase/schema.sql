-- Schema khởi đầu cho web bán khô ăn liền
-- Chạy trong Supabase SQL Editor

create extension if not exists "pgcrypto";

-- ===== SẢN PHẨM =====
create table products (
  id            uuid primary key default gen_random_uuid(),
  slug          text unique not null,                 -- vd: kho-bo-soi
  name          text not null,
  flavor        text,                                 -- dòng phụ trên Stage, vd "Sa tế cay nồng"
  short_desc    text check (char_length(short_desc) <= 160), -- dùng làm meta description
  description   text,                                 -- mô tả dài, các đoạn cách nhau bằng dòng trống
  ingredients   text,
  nutrition     jsonb,                                -- [{"label":"Đạm","value":"45g / 100g"}]
  storage_guide text,
  shelf_life_days int,
  spice_level   smallint default 0 check (spice_level between 0 and 3),
  accent_color  text not null default '#C8341E',      -- màu nhận diện cho animation
  accent_deep   text not null default '#3A1208',      -- màu đậm cho nền gradient
  particles     text[] default '{chili,sesame}',      -- chili|leaf|garlic|sesame|shred|star|lemongrass
  badge         text,                                 -- vd "Bán chạy"
  pairing       text[],                               -- gợi ý ăn kèm
  packshot_url  text,                                 -- ảnh tách nền cho Product Stage
  video_url     text,
  seo_title     text,
  seo_keywords  text[],
  sort_order    int default 0,
  is_featured   boolean default false,
  is_published  boolean default false,
  created_at    timestamptz default now(),
  updated_at    timestamptz default now()
);

create table product_variants (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid references products(id) on delete cascade,
  sku         text unique not null,
  label       text not null,                          -- vd: "Hũ 200g"
  weight_g    int,
  price       int not null,                           -- VND
  compare_at_price int,                               -- giá gạch
  stock       int default 0,
  is_default  boolean default false
);

create table product_images (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid references products(id) on delete cascade,
  url         text not null,
  alt         text not null,                          -- bắt buộc cho SEO/a11y
  kind        text default 'gallery' check (kind in ('gallery','lifestyle','spin','ingredient')),
  sort_order  int default 0
);

create table faqs (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid references products(id) on delete cascade, -- null = FAQ chung của trang chủ
  question    text not null,
  answer      text not null,
  sort_order  int default 0
);

create table reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid references products(id) on delete cascade,
  author_name text not null,
  rating      smallint not null check (rating between 1 and 5),
  content     text,
  image_url   text,
  is_approved boolean default false,
  created_at  timestamptz default now()
);

-- ===== ĐƠN HÀNG =====
create table orders (
  id             uuid primary key default gen_random_uuid(),
  code           text unique not null,                -- vd: KAL-241208-0001
  customer_name  text not null,
  phone          text not null,
  address        text not null,
  province       text,
  note           text,
  payment_method text default 'cod' check (payment_method in ('cod','bank','vnpay','momo')),
  status         text default 'new' check (status in ('new','confirmed','shipping','done','cancelled')),
  subtotal       int not null,
  shipping_fee   int default 0,
  total          int not null,
  utm            jsonb,                               -- nguồn traffic
  created_at     timestamptz default now()
);

create table order_items (
  id          uuid primary key default gen_random_uuid(),
  order_id    uuid references orders(id) on delete cascade,
  variant_id  uuid references product_variants(id),
  name        text not null,                          -- snapshot tên lúc mua
  price       int not null,
  quantity    int not null check (quantity > 0)
);

create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

-- ===== INDEX =====
create index on products (is_published, sort_order);
create index on product_variants (product_id);
create index on product_images (product_id, sort_order);
create index on reviews (product_id) where is_approved;
create index on orders (created_at desc);

-- ===== updated_at tự động =====
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;
create trigger trg_products_updated before update on products
  for each row execute function set_updated_at();

-- ===== RLS =====
alter table products         enable row level security;
alter table product_variants enable row level security;
alter table product_images   enable row level security;
alter table faqs             enable row level security;
alter table reviews          enable row level security;
alter table orders           enable row level security;
alter table order_items      enable row level security;
alter table admins           enable row level security;

create or replace function is_admin() returns boolean language sql stable security definer
  set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid())
$$;

-- Công khai: chỉ đọc nội dung đã xuất bản
create policy "public read products" on products for select using (is_published);
create policy "public read variants" on product_variants for select
  using (exists (select 1 from products p where p.id = product_id and p.is_published));
create policy "public read images" on product_images for select
  using (exists (select 1 from products p where p.id = product_id and p.is_published));
create policy "public read faqs" on faqs for select using (true);
create policy "public read reviews" on reviews for select using (is_approved);

-- Admin: toàn quyền
create policy "admin all products" on products         for all using (is_admin()) with check (is_admin());
create policy "admin all variants" on product_variants for all using (is_admin()) with check (is_admin());
create policy "admin all images"   on product_images   for all using (is_admin()) with check (is_admin());
create policy "admin all faqs"     on faqs             for all using (is_admin()) with check (is_admin());
create policy "admin all reviews"  on reviews          for all using (is_admin()) with check (is_admin());
create policy "admin all orders"   on orders           for all using (is_admin()) with check (is_admin());
create policy "admin all items"    on order_items      for all using (is_admin()) with check (is_admin());
create policy "admin read admins"  on admins           for select using (is_admin());

-- Ghi chú: đơn hàng được tạo từ Server Action bằng service_role key (bỏ qua RLS),
-- nên KHÔNG mở policy insert công khai cho orders.

-- ===== QUYỀN TRUY CẬP (GRANT) =====
-- Project Supabase mới không tự cấp quyền cho bảng tạo bằng SQL. RLS ở trên vẫn quyết định từng dòng.
grant usage on schema public to anon, authenticated, service_role;
-- Khách: chỉ đọc nội dung bán hàng (RLS lọc chỉ bản đã xuất bản / đã duyệt)
grant select on products, product_variants, product_images, faqs, reviews to anon, authenticated;
-- Người đăng nhập: được ghi, nhưng RLS chỉ cho admin (is_admin())
grant select, insert, update, delete on products, product_variants, product_images, faqs, reviews, orders, order_items to authenticated;
grant select on admins to authenticated;
-- Server (khoá service role): tạo đơn hàng, bỏ qua RLS
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on function is_admin() to anon, authenticated, service_role;
