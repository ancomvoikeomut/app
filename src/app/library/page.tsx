import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import Link from "next/link";
import SupabaseSetupNotice from "@/components/supabase-setup-notice";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const supabase = await createClient();
  const { data: sets, error } = await supabase
    .from("study_sets")
    .select("id,title,subject,description,created_at")
    .eq("status", "published")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Không tải được thư viện: ${error.message}`);

  return (
    <div className="container">
      <div className="section-head">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <span className="eyebrow">Tài liệu đã được kiểm duyệt</span>
          <h1>Thư viện ôn tập</h1>
          <p>Chọn đề cương để xem câu hỏi và luyện tập.</p>
        </div>
        <Link className="button secondary" href="/contribute">+ Đóng góp nội dung</Link>
      </div>
      {sets?.length ? (
        <div className="grid">
          {sets.map((set) => (
            <article className="item-card" key={set.id}>
              <span className="eyebrow">{set.subject}</span>
              <h3>{set.title}</h3>
              <p>{set.description || "Đề cương được cộng đồng chia sẻ."}</p>
              <Link className="button small" href={`/study/${set.id}`}>Xem đề cương & câu hỏi</Link>
            </article>
          ))}
        </div>
      ) : (
        <div className="empty-state"><h3>Thư viện đang chờ tài liệu đầu tiên</h3><p>Bạn có thể là người đầu tiên đóng góp đề cương cho môn học của mình.</p><Link className="button" href="/contribute">Đóng góp đề cương</Link></div>
      )}
    </div>
  );
}

