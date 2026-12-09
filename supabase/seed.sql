-- Dữ liệu mẫu: 6 sản phẩm từ web/src/data/products.ts (tạo tự động).
-- Chạy SAU schema.sql trong Supabase SQL Editor. Chạy lại an toàn: sản phẩm đã có (trùng slug) sẽ bị bỏ qua.
-- Không nạp đánh giá mẫu: chỉ đánh giá thật của khách mới được hiển thị sao trên Google.

begin;

-- Khô bò sợi sa tế
with p as (
  insert into products (slug, name, flavor, short_desc, description, ingredients, nutrition, storage_guide,
    shelf_life_days, spice_level, accent_color, accent_deep, particles, badge, pairing, packshot_url,
    seo_keywords, sort_order, is_featured, is_published)
  values ('kho-bo-soi-sa-te', 'Khô bò sợi sa tế', 'Sa tế cay nồng', 'Khô bò sợi sấy than, tẩm sa tế cay nồng, mềm dai vừa phải. Hũ 200g/500g ăn liền, không chất bảo quản độc hại. Ship toàn quốc.', 'Thịt bắp bò tươi được lóc gân, xé sợi bằng tay rồi ướp sa tế, sả và mật ong trong 12 tiếng trước khi sấy trên than hồng. Thành phẩm có màu đỏ nâu óng, sợi mềm dai, cay vừa đủ để nhâm nhi cả buổi.

Mỗi hũ được hút ẩm và đóng nắp nhôm kín ngay sau khi nguội, giữ trọn mùi khói than đặc trưng. Phù hợp làm đồ ăn vặt văn phòng, đồ nhắm cuối tuần hay quà biếu.',
    'Thịt bò, sa tế, sả, ớt, tỏi, mật ong, đường, muối, nước mắm.', '[{"label":"Năng lượng","value":"~ 320 kcal / 100g"},{"label":"Đạm","value":"~ 45g / 100g"},{"label":"Chất béo","value":"~ 8g / 100g"}]'::jsonb, 'Nơi khô ráo, thoáng mát, tránh ánh nắng trực tiếp.',
    180, 2, '#E0452B', '#5A140A', array['chili','sesame','shred','lemongrass']::text[], 'Bán chạy',
    array['Bia lạnh','Cơm trắng','Bánh mì']::text[], null, array['khô bò sợi','khô bò sa tế','khô bò ăn liền','khô bò hũ 500g']::text[], 0, true, true)
  on conflict (slug) do nothing
  returning id
), v as (
  insert into product_variants (product_id, sku, label, weight_g, price, compare_at_price, stock, is_default)
  select p.id, x.* from p, (values
    ('KB-01-200', 'Hũ 200g', 200, 129000, 149000, 100, true),
    ('KB-01-500', 'Hộp 500g', 500, 299000, 350000, 100, false)
  ) as x(sku, label, weight_g, price, compare_at_price, stock, is_default)
  returning 1
)
insert into faqs (product_id, question, answer, sort_order)
select p.id, x.* from p, (values
  ('Khô bò có cay lắm không?', 'Độ cay ở mức 2/3 — cay nồng nhưng vẫn ăn được nhiều. Nếu ăn kém cay, bạn có thể chọn khô heo cháy tỏi.', 0),
  ('Mở hộp rồi để được bao lâu?', 'Sau khi mở, đậy kín nắp và dùng trong 7 ngày ở nhiệt độ phòng, hoặc 30 ngày nếu để ngăn mát tủ lạnh.', 1),
  ('Có ship toàn quốc không?', 'Có. Giao toàn quốc 2–4 ngày, nội thành TP.HCM trong ngày. Hỗ trợ thanh toán khi nhận hàng (COD).', 2)
) as x(question, answer, sort_order);

-- Khô gà lá chanh
with p as (
  insert into products (slug, name, flavor, short_desc, description, ingredients, nutrition, storage_guide,
    shelf_life_days, spice_level, accent_color, accent_deep, particles, badge, pairing, packshot_url,
    seo_keywords, sort_order, is_featured, is_published)
  values ('kho-ga-la-chanh', 'Khô gà lá chanh', 'Lá chanh thơm lừng', 'Khô gà lá chanh xé sợi, sấy giòn mềm, thơm lá chanh tươi và ớt. Hũ 200g/500g ăn liền tiện lợi, đồ ăn vặt văn phòng số 1.', 'Ức gà ta luộc chín, xé sợi nhỏ rồi xào khô cùng lá chanh thái chỉ, ớt và tỏi cho đến khi từng sợi thấm vị và săn lại. Thành phẩm vàng óng, thơm nức mùi lá chanh tươi.

Vị mặn ngọt hài hòa, cay nhẹ, hợp khẩu vị cả nhà. Hũ PET trong suốt nhìn rõ sản phẩm, nắp nhôm giữ độ giòn lâu hơn.',
    'Thịt ức gà, lá chanh, ớt, tỏi, sả, đường, muối, nước mắm, dầu ăn.', '[{"label":"Năng lượng","value":"~ 290 kcal / 100g"},{"label":"Đạm","value":"~ 50g / 100g"},{"label":"Chất béo","value":"~ 6g / 100g"}]'::jsonb, 'Nơi khô ráo, thoáng mát. Đậy kín nắp sau khi dùng.',
    120, 1, '#8DBB2C', '#1F3307', array['leaf','chili','shred','garlic']::text[], 'Yêu thích',
    array['Trà đá','Xôi trắng','Cơm cháy']::text[], null, array['khô gà lá chanh','khô gà xé sợi','khô gà hũ','đồ ăn vặt văn phòng']::text[], 1, true, true)
  on conflict (slug) do nothing
  returning id
), v as (
  insert into product_variants (product_id, sku, label, weight_g, price, compare_at_price, stock, is_default)
  select p.id, x.* from p, (values
    ('KG-01-200', 'Hũ 200g', 200, 89000, 105000, 100, true),
    ('KG-01-500', 'Hộp 500g', 500, 199000, 240000, 100, false)
  ) as x(sku, label, weight_g, price, compare_at_price, stock, is_default)
  returning 1
)
insert into faqs (product_id, question, answer, sort_order)
select p.id, x.* from p, (values
  ('Khô gà lá chanh có cho trẻ em ăn được không?', 'Độ cay chỉ 1/3 nên trẻ trên 6 tuổi ăn được. Nên ăn lượng vừa phải vì vị khá đậm.', 0),
  ('Mở hộp rồi để được bao lâu?', 'Sau khi mở, đậy kín nắp và dùng trong 7 ngày ở nhiệt độ phòng, hoặc 30 ngày nếu để ngăn mát tủ lạnh.', 1),
  ('Có ship toàn quốc không?', 'Có. Giao toàn quốc 2–4 ngày, nội thành TP.HCM trong ngày. Hỗ trợ thanh toán khi nhận hàng (COD).', 2)
) as x(question, answer, sort_order);

-- Khô mực nướng xé
with p as (
  insert into products (slug, name, flavor, short_desc, description, ingredients, nutrition, storage_guide,
    shelf_life_days, spice_level, accent_color, accent_deep, particles, badge, pairing, packshot_url,
    seo_keywords, sort_order, is_featured, is_published)
  values ('kho-muc-nuong-xe', 'Khô mực nướng xé', 'Nướng than, chấm tương ớt', 'Khô mực câu nướng than, xé sợi sẵn, ngọt thịt, kèm gói tương ớt. Hộp 100g/250g ăn liền, đặc sản biển miền Trung.', 'Mực câu được phơi một nắng, nướng trên than hoa rồi cán và xé sợi thủ công. Sợi mực dày, ngọt tự nhiên, thơm mùi nướng than.

Mỗi hộp kèm một gói tương ớt chua ngọt pha theo công thức riêng — chấm là “dính”.',
    'Mực câu, muối, đường. Gói kèm: tương ớt (ớt, tỏi, đường, giấm).', '[{"label":"Năng lượng","value":"~ 300 kcal / 100g"},{"label":"Đạm","value":"~ 60g / 100g"},{"label":"Chất béo","value":"~ 3g / 100g"}]'::jsonb, 'Nơi khô ráo; sau khi mở nên bảo quản ngăn mát.',
    90, 1, '#F08A2C', '#4D2104', array['shred','chili','star','sesame']::text[], 'Đặc sản',
    array['Bia','Rượu vang trắng','Dưa leo']::text[], null, array['khô mực nướng','mực xé sợi','khô mực ăn liền','mực câu nướng']::text[], 2, true, true)
  on conflict (slug) do nothing
  returning id
), v as (
  insert into product_variants (product_id, sku, label, weight_g, price, compare_at_price, stock, is_default)
  select p.id, x.* from p, (values
    ('KM-01-100', 'Hộp 100g', 100, 159000, null::int, 100, true),
    ('KM-01-250', 'Hộp 250g', 250, 369000, 399000, 100, false)
  ) as x(sku, label, weight_g, price, compare_at_price, stock, is_default)
  returning 1
)
insert into faqs (product_id, question, answer, sort_order)
select p.id, x.* from p, (values
  ('Mực có bị dai cứng không?', 'Mực được cán mỏng trước khi xé nên mềm, dễ nhai. Nếu muốn mềm hơn, hâm lò vi sóng 10 giây.', 0),
  ('Mở hộp rồi để được bao lâu?', 'Sau khi mở, đậy kín nắp và dùng trong 7 ngày ở nhiệt độ phòng, hoặc 30 ngày nếu để ngăn mát tủ lạnh.', 1),
  ('Có ship toàn quốc không?', 'Có. Giao toàn quốc 2–4 ngày, nội thành TP.HCM trong ngày. Hỗ trợ thanh toán khi nhận hàng (COD).', 2)
) as x(question, answer, sort_order);

-- Cá cơm rim tỏi ớt
with p as (
  insert into products (slug, name, flavor, short_desc, description, ingredients, nutrition, storage_guide,
    shelf_life_days, spice_level, accent_color, accent_deep, particles, badge, pairing, packshot_url,
    seo_keywords, sort_order, is_featured, is_published)
  values ('ca-com-rim-toi-ot', 'Cá cơm rim tỏi ớt', 'Rim mắm tỏi ớt giòn rụm', 'Cá cơm rim mắm tỏi ớt giòn rụm, mặn ngọt đậm đà. Hũ 150g/300g ăn liền với cơm nóng hoặc nhâm nhi, tiện mang theo.', 'Cá cơm săng loại nhỏ được chiên giòn rồi rim cùng nước mắm nhĩ, tỏi phi và ớt cho đến khi nước sốt keo lại, bám đều từng con cá.

Giòn rụm, mặn ngọt đậm đà — món “cứu đói” hoàn hảo cho những bữa cơm vội.',
    'Cá cơm, nước mắm, đường, tỏi, ớt, mè, dầu ăn.', '[{"label":"Năng lượng","value":"~ 410 kcal / 100g"},{"label":"Đạm","value":"~ 38g / 100g"},{"label":"Chất béo","value":"~ 18g / 100g"}]'::jsonb, 'Nơi khô ráo, đậy kín để giữ độ giòn.',
    90, 2, '#F2B705', '#4A3500', array['garlic','chili','sesame','star']::text[], null,
    array['Cơm nóng','Cháo trắng','Bia']::text[], null, array['cá cơm rim','cá cơm rim tỏi ớt','cá cơm khô ăn liền']::text[], 3, false, true)
  on conflict (slug) do nothing
  returning id
), v as (
  insert into product_variants (product_id, sku, label, weight_g, price, compare_at_price, stock, is_default)
  select p.id, x.* from p, (values
    ('KC-01-150', 'Hũ 150g', 150, 69000, null::int, 100, true),
    ('KC-01-300', 'Hũ 300g', 300, 129000, 138000, 100, false)
  ) as x(sku, label, weight_g, price, compare_at_price, stock, is_default)
  returning 1
)
insert into faqs (product_id, question, answer, sort_order)
select p.id, x.* from p, (values
  ('Mở hộp rồi để được bao lâu?', 'Sau khi mở, đậy kín nắp và dùng trong 7 ngày ở nhiệt độ phòng, hoặc 30 ngày nếu để ngăn mát tủ lạnh.', 0),
  ('Có ship toàn quốc không?', 'Có. Giao toàn quốc 2–4 ngày, nội thành TP.HCM trong ngày. Hỗ trợ thanh toán khi nhận hàng (COD).', 1)
) as x(question, answer, sort_order);

-- Khô heo cháy tỏi
with p as (
  insert into products (slug, name, flavor, short_desc, description, ingredients, nutrition, storage_guide,
    shelf_life_days, spice_level, accent_color, accent_deep, particles, badge, pairing, packshot_url,
    seo_keywords, sort_order, is_featured, is_published)
  values ('kho-heo-chay-toi', 'Khô heo cháy tỏi', 'Tỏi phi thơm, không cay', 'Khô heo cháy tỏi sấy giòn mềm, thơm tỏi phi, vị mặn ngọt không cay. Hũ 200g/500g ăn liền, hợp cả nhà.', 'Thịt nạc đùi heo thái sợi, ướp nước mắm và đường thốt nốt rồi sấy, sau đó xào lửa lớn với tỏi phi cho cháy cạnh thơm lừng.

Không cay nên trẻ em và người lớn tuổi đều ăn được. Ăn kèm xôi, bánh mì hay cơm trắng đều ngon.',
    'Thịt heo, tỏi, đường thốt nốt, nước mắm, tiêu, dầu ăn.', '[{"label":"Năng lượng","value":"~ 350 kcal / 100g"},{"label":"Đạm","value":"~ 42g / 100g"},{"label":"Chất béo","value":"~ 12g / 100g"}]'::jsonb, 'Nơi khô ráo, thoáng mát.',
    120, 0, '#C9773A', '#3A1B07', array['garlic','sesame','shred','star']::text[], null,
    array['Xôi','Bánh mì','Cơm trắng']::text[], null, array['khô heo cháy tỏi','khô heo','khô heo ăn liền']::text[], 4, false, true)
  on conflict (slug) do nothing
  returning id
), v as (
  insert into product_variants (product_id, sku, label, weight_g, price, compare_at_price, stock, is_default)
  select p.id, x.* from p, (values
    ('KH-01-200', 'Hũ 200g', 200, 99000, null::int, 100, true),
    ('KH-01-500', 'Hộp 500g', 500, 229000, 250000, 100, false)
  ) as x(sku, label, weight_g, price, compare_at_price, stock, is_default)
  returning 1
)
insert into faqs (product_id, question, answer, sort_order)
select p.id, x.* from p, (values
  ('Mở hộp rồi để được bao lâu?', 'Sau khi mở, đậy kín nắp và dùng trong 7 ngày ở nhiệt độ phòng, hoặc 30 ngày nếu để ngăn mát tủ lạnh.', 0),
  ('Có ship toàn quốc không?', 'Có. Giao toàn quốc 2–4 ngày, nội thành TP.HCM trong ngày. Hỗ trợ thanh toán khi nhận hàng (COD).', 1)
) as x(question, answer, sort_order);

-- Hộp quà Tết đặc sản khô
with p as (
  insert into products (slug, name, flavor, short_desc, description, ingredients, nutrition, storage_guide,
    shelf_life_days, spice_level, accent_color, accent_deep, particles, badge, pairing, packshot_url,
    seo_keywords, sort_order, is_featured, is_published)
  values ('hop-qua-tet-dac-san-kho', 'Hộp quà Tết đặc sản khô', '4 vị — quà biếu sang trọng', 'Hộp quà Tết gồm 4 hũ khô: bò sa tế, gà lá chanh, heo cháy tỏi, cá cơm rim. Hộp cứng cao cấp, kèm thiệp, giao tận nơi.', 'Bốn vị bán chạy nhất được xếp trong hộp giấy cứng phủ nhũ vàng, lót giấy dó và kèm thiệp chúc Tết viết tay theo yêu cầu.

Món quà “ăn được” ý nghĩa cho đối tác, gia đình và bạn bè dịp Tết, Trung thu hay tân gia.',
    'Gồm: khô bò sa tế 150g, khô gà lá chanh 150g, khô heo cháy tỏi 150g, cá cơm rim 150g.', '[{"label":"Tổng khối lượng","value":"600g"}]'::jsonb, 'Nơi khô ráo, thoáng mát.',
    90, 1, '#E8B64C', '#4A0E0E', array['star','chili','leaf','garlic']::text[], 'Quà Tết',
    array['Trà','Rượu','Bánh chưng']::text[], null, array['hộp quà tết','quà tết đặc sản','hộp quà khô bò khô gà','quà biếu doanh nghiệp']::text[], 5, false, true)
  on conflict (slug) do nothing
  returning id
), v as (
  insert into product_variants (product_id, sku, label, weight_g, price, compare_at_price, stock, is_default)
  select p.id, x.* from p, (values
    ('QT-01', 'Hộp 4 vị', 600, 499000, 560000, 100, true)
  ) as x(sku, label, weight_g, price, compare_at_price, stock, is_default)
  returning 1
)
insert into faqs (product_id, question, answer, sort_order)
select p.id, x.* from p, (values
  ('Có in logo công ty lên hộp quà không?', 'Có, với đơn từ 30 hộp. Liên hệ Zalo để được báo giá in ấn.', 0),
  ('Mở hộp rồi để được bao lâu?', 'Sau khi mở, đậy kín nắp và dùng trong 7 ngày ở nhiệt độ phòng, hoặc 30 ngày nếu để ngăn mát tủ lạnh.', 1),
  ('Có ship toàn quốc không?', 'Có. Giao toàn quốc 2–4 ngày, nội thành TP.HCM trong ngày. Hỗ trợ thanh toán khi nhận hàng (COD).', 2)
) as x(question, answer, sort_order);

commit;
