import { signIn, signUp } from "@/app/actions";
import SupabaseSetupNotice from "@/components/supabase-setup-notice";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";

type Props = {
  searchParams: Promise<{ error?: string; message?: string }>;
};

export default async function LoginPage({ searchParams }: Props) {
  const params = await searchParams;
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  return (
    <div className="narrow">
      <div className="page-heading">
        <span className="eyebrow">Bắt đầu học</span>
        <h1>Tài khoản của bạn</h1>
        <p>Đăng nhập để lưu tiến độ và đóng góp tài liệu cho cộng đồng.</p>
      </div>
      <div className="auth-card">
        {params.error && <div className="error-box" role="alert">{params.error}</div>}
        {params.message && <div className="success-box" role="status">{params.message}</div>}
        <div className="panel">
          <h2 style={{ fontSize: "1.35rem", marginBottom: 18 }}>Đăng nhập</h2>
          <form action={signIn} className="form-grid">
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Mật khẩu<input name="password" type="password" autoComplete="current-password" required /></label>
            <button type="submit">Đăng nhập</button>
          </form>
          <hr className="divider" />
          <h2 style={{ fontSize: "1.35rem", marginBottom: 18 }}>Tạo tài khoản mới</h2>
          <form action={signUp} className="form-grid">
            <label>Tên hiển thị <span className="hint">(không bắt buộc)</span><input name="display_name" autoComplete="name" /></label>
            <label>Email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Mật khẩu <span className="hint">(ít nhất 8 ký tự)</span><input name="password" type="password" autoComplete="new-password" minLength={8} required /></label>
            <button type="submit">Tạo tài khoản</button>
          </form>
        </div>
      </div>
    </div>
  );
}

