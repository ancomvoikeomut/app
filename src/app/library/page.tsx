import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import Link from "next/link";
import { demoStudySets } from "@/lib/demo-catalog";

export const dynamic = "force-dynamic";

export default async function LibraryPage() {
  const publishedSets: { id: string; title: string; subject: string; description: string | null }[] = [];

  if (isSupabaseConfigured()) {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("study_sets")
      .select("id,title,subject,description,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false });
    if (error) throw new Error(`Không tải được thư viện: ${error.message}`);
    publishedSets.push(...(data || []));
  }

  const sets = [
    ...demoStudySets.map(({ id, title, subject, description, questions }) => ({
      id,
      title,
      subject,
      description,
      questionCount: questions.length,
      demo: true,
    })),
    ...publishedSets.map((set) => ({
      ...set,
      questionCount: null,
      demo: false,
    })),
  ];

  const groups = Array.from(
    sets.reduce((bySubject, set) => {
      const current = bySubject.get(set.subject) || [];
      current.push(set);
      bySubject.set(set.subject, current);
      return bySubject;
    }, new Map<string, typeof sets>()),
    ([subject, subjectSets]) => ({ subject, sets: subjectSets }),
  );

  return (
    <div className="container">
      <div className="page-heading">
        <span className="eyebrow">Thư viện ôn tập mở</span>
        <h1>Chọn môn, bắt đầu làm bài</h1>
        <p>Không cần tài khoản để xem đề cương hay luyện tập. Câu trả lời và tiến độ được lưu trên thiết bị của bạn.</p>
      </div>
      <div className="open-learning-note"><span className="open-learning-icon">✓</span><span>Học tự do, không cần mật khẩu. Đăng nhập chỉ cần thiết nếu bạn muốn đóng góp tài liệu.</span></div>
      {groups.map((group) => (
        <section className="course-section" key={group.subject}>
          <div className="section-head">
            <div>
              <span className="eyebrow">Môn học</span>
              <h2 style={{ marginTop: 7 }}>{group.subject}</h2>
            </div>
            <span className="status published">{group.sets.length} chương ôn tập</span>
          </div>
          <div className="chapter-grid">
            {group.sets.map((set, index) => (
              <article className="chapter-card" key={set.id}>
                <div className="chapter-card-heading">
                  <span>{set.demo ? "BỘ HỌC THỬ" : `CHƯƠNG ${index + 1}`}</span>
                  <h3>{set.title}</h3>
                </div>
                <div className="chapter-card-body">
                  <p>{set.description || "Đề cương được cộng đồng chia sẻ."}</p>
                  <div className="item-meta">
                    <span>{set.questionCount === null ? "Câu hỏi đã duyệt" : `${set.questionCount} câu hỏi`}</span>
                    <span>{set.demo ? "Không cần đăng nhập" : "Cộng đồng chia sẻ"}</span>
                  </div>
                  <Link className="button" href={`/study/${set.id}`}>Ôn tập chương <span aria-hidden="true">→</span></Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
      <div className="library-contribute">
        <span>Muốn chia sẻ đề cương của bạn?</span>
        <Link href="/contribute">Đóng góp tài liệu →</Link>
      </div>
    </div>
  );
}

