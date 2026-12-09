-- Cấp quyền admin cho một tài khoản.
-- Bước 1: Supabase → Authentication → Users → "Add user" → "Create new user",
--         nhập email + mật khẩu, tick "Auto Confirm User".
-- Bước 2: sửa email bên dưới rồi chạy file này trong SQL Editor.

insert into admins (user_id)
select id from auth.users where email = 'email-cua-ban@example.com'
on conflict do nothing;

-- Kiểm tra: phải ra đúng email vừa thêm
select u.email from admins a join auth.users u on u.id = a.user_id;
