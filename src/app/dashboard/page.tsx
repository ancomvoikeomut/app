import { signOut } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import Link from "next/link";
import { redirect } from "next/navigation";
import SupabaseSetupNotice from "@/components/supabase-setup-notice";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };

export default async function DashboardPage({ searchParams }: Props) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const params = await searchParams;
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) redirect("/login");

  const [{ data: profile }, { data: sets, error }] = await Promise.all([
    supabase.from("profiles").select("display_name,role").eq("id", authData.user.id).single(),
    supabase.from("study_sets").select("id,title,subject,status,created_at").order("created_at", { ascending: false }),
  ]);
  if (error) throw new Error(`Không tải được danh sách đề cương: ${error.message}`);

  return (
    <div className="container">
      <div className="section-head">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <span className="eyebrow">Khu vực cá nhân</span>
          <h1>Chào {profile?.display_name || authData.user.email}</h1>
          <p>Theo dõi tài liệu bạn đã đóng góp và bắt đầu một buổi ôn tập.</p>
        </div>
        <div className="inline-actions">
          {profile?.role === "admin" && <Link className="button secondary" href="/admin">Quản trị nội dung</Link>}
          <form action={signOut}><button className="secondary" type="submit">Đăng xuất</button></form>
        </div>
      </div>
      {params.error && <div className="error-box" role="alert">{params.error}</div>}
      {params.message && <div className="success-box" role="status">{params.message}</div>}
      <div className="section-head">
        <h2>Đề cương đã gửi</h2>
        <Link className="button small" href="/contribute">+ Đóng góp đề cương</Link>
      </div>
      {sets?.length ? (
        <div className="grid">
          {sets.map((set) => (
            <article className="item-card" key={set.id}>
              <div className="item-meta"><span>{set.subject}</span><span className={`status ${set.status}`}>{statusText(set.status)}</span></div>
              <h3>{set.title}</h3>
              {set.status === "published" && <Link className="button small" href={`/study/${set.id}`}>Bắt đầu ôn</Link>}
              <span className="hint">Gửi ngày {new Date(set.created_at).toLocaleDateString("vi-VN")}</span>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state"><h3>Chưa có đề cương nào</h3><p>Chia sẻ tài liệu đầu tiên để bạn và các bạn khác cùng ôn tập.</p><Link className="button" href="/contribute">Đóng góp đề cương</Link></div>
      )}
    </div>
  );
}

function statusText(status: string) {
  if (status === "published") return "Đã duyệt";
  if (status === "rejected") return "Chưa được duyệt";
  return "Chờ duyệt";
}

