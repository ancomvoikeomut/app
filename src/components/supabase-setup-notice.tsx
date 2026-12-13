import Link from "next/link";

export default function SupabaseSetupNotice() {
  return (
    <div className="narrow">
      <div className="empty-state">
        <span className="eyebrow">Sắp sẵn sàng</span>
        <h1 style={{ fontSize: "2rem" }}>Đang kết nối không gian học tập</h1>
        <p>
          Giao diện đã online. Đăng nhập, thư viện và lưu tài liệu sẽ hoạt động
          sau khi quản trị viên kết nối project Supabase miễn phí.
        </p>
        <Link className="button" href="/">Về trang chủ</Link>
      </div>
    </div>
  );
}

