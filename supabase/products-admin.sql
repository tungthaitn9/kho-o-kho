-- Quản lý sản phẩm trong admin: cho phép xoá quy cách / sản phẩm đã từng có đơn hàng.
-- Chạy một lần trong Supabase → SQL Editor.
-- Đơn cũ vẫn giữ nguyên tên + giá (order_items.name, price), chỉ mất liên kết tới quy cách đã xoá.
alter table order_items drop constraint if exists order_items_variant_id_fkey;
alter table order_items
  add constraint order_items_variant_id_fkey
  foreign key (variant_id) references product_variants(id) on delete set null;
