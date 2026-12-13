# Ôn Thi

MVP full-stack cho web ôn thi: Next.js App Router, Supabase Auth/Postgres/Storage. Khách có thể xem thư viện và làm bài không cần đăng nhập; tiến độ được lưu trên thiết bị hiện tại. Có sẵn nội dung học thử để kiểm tra luồng học ngay cả khi chưa cấu hình Supabase. Nội dung do admin hoặc người dùng đóng góp; gửi đề cương và quản trị vẫn cần tài khoản, bài đóng góp phải được admin duyệt. Trắc nghiệm được tự chấm, tự luận hiển thị rubric để người học tự đối chiếu, flashcard có thể lật để xem đáp án. Chấm AI chưa bật để giữ chi phí giai đoạn đầu ở mức 0đ.

## Chạy local

1. Cài Node.js 20.9 trở lên.
2. Có thể chạy trang chủ, thư viện và nội dung học thử mà chưa cần Supabase.
3. Để bật đăng ký tài khoản, đóng góp đề cương và nội dung thật, tạo project Supabase mới và chạy toàn bộ `supabase/schema.sql` trong SQL Editor.
4. Sao chép `.env.example` thành `.env.local`, điền Project URL và anon/public key từ Supabase.
5. Trong Supabase Auth, cấu hình Site URL thành `http://localhost:3000` và thêm redirect URL `http://localhost:3000/auth/callback`.
6. Chạy `npm install`, sau đó `npm run dev`.

## Tạo admin đầu tiên

Đăng ký tài khoản trong ứng dụng, sau đó chạy trong SQL Editor:

```sql
update public.profiles
set role = 'admin'
where id = (select id from auth.users where email = 'email-cua-ban');
```

Admin có thể duyệt nội dung tại `/admin`. Tài liệu tải lên được lưu trong bucket riêng tư `study-outlines`; nội dung đóng góp không hiển thị công khai cho đến khi được duyệt.

## Triển khai

Có thể deploy Next.js lên Vercel Hobby và dùng Supabase Free trong giới hạn gói miễn phí. Thêm các biến `.env.example` vào môi trường deploy và cập nhật Site URL/redirect URL trong Supabase Auth theo domain thật. Gói miễn phí có hạn mức và điều khoản thay đổi; AI API hoặc tên miền riêng chưa nằm trong cấu hình MVP này.

