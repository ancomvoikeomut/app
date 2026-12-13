import { reviewStudySet } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import { redirect } from "next/navigation";
import SupabaseSetupNotice from "@/components/supabase-setup-notice";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ error?: string; message?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const params = await searchParams;
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) redirect("/login");

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", authData.user.id).single();
  if (profile?.role !== "admin") redirect("/dashboard");

  const { data: sets, error } = await supabase
    .from("study_sets")
    .select("id,title,subject,description,document_path,created_at,created_by")
    .eq("status", "pending")
    .order("created_at", { ascending: true });
  if (error) throw new Error(`Không tải được nội dung chờ duyệt: ${error.message}`);

  const reviews = await Promise.all((sets || []).map(async (set) => {
    const { data: signedFile, error: fileError } = await supabase.storage
      .from("study-outlines")
      .createSignedUrl(set.document_path, 300);
    if (fileError) throw new Error(`Không tạo được liên kết tài liệu "${set.title}": ${fileError.message}`);
    const { data: questions, error: questionError } = await supabase
      .from("questions")
      .select("type,prompt,options,answer_key,rubric")
      .eq("study_set_id", set.id);
    if (questionError) throw new Error(`Không tải được câu hỏi "${set.title}": ${questionError.message}`);
    return { ...set, signedUrl: signedFile.signedUrl, questions: questions || [] };
  }));

  return (
    <div className="container">
      <div className="page-heading"><span className="eyebrow">Kiểm duyệt cộng đồng</span><h1>Bảng quản trị</h1><p>Xem đề cương và câu hỏi trước khi xuất bản.</p></div>
      {params.error && <div className="error-box" role="alert">{params.error}</div>}
      {params.message && <div className="success-box" role="status">{params.message}</div>}
      {reviews.length ? (
        <div className="stack">
          {reviews.map((set) => (
            <article className="panel stack" key={set.id}>
              <div className="item-meta"><span>{set.subject}</span><span className="hint">Gửi ngày {new Date(set.created_at).toLocaleDateString("vi-VN")}</span></div>
              <h2 style={{ fontSize: "1.5rem" }}>{set.title}</h2>
              {set.description && <p style={{ margin: 0 }}>{set.description}</p>}
              <a className="button secondary small" href={set.signedUrl} target="_blank" rel="noreferrer">Mở file đề cương ↗</a>
              {set.questions.map((question, index) => (
                <div className="question" key={`${set.id}-${index}`}>
                  <div className="question-number">{questionTypeText(question.type)}</div>
                  <p className="question-prompt">{question.prompt}</p>
                  {question.type === "multiple_choice" && <p className="form-note">Đáp án dự kiến: {question.answer_key}<br />{(question.options as string[]).join(" · ")}</p>}
                  {question.rubric && <p className="form-note">Rubric: {question.rubric}</p>}
                  {question.type === "flashcard" && <p className="form-note">Mặt sau: {question.answer_key}</p>}
                </div>
              ))}
              <div className="admin-actions">
                <form action={reviewStudySet}><input type="hidden" name="id" value={set.id} /><input type="hidden" name="status" value="published" /><button className="small" type="submit">Duyệt và xuất bản</button></form>
                <form action={reviewStudySet}><input type="hidden" name="id" value={set.id} /><input type="hidden" name="status" value="rejected" /><button className="small danger" type="submit">Từ chối</button></form>
              </div>
            </article>
          ))}
        </div>
      ) : <div className="empty-state"><h3>Không có nội dung chờ duyệt</h3><p>Các đề cương mới gửi sẽ xuất hiện tại đây.</p></div>}
    </div>
  );
}

function questionTypeText(type: string) {
  if (type === "essay") return "Tự luận";
  if (type === "flashcard") return "Flashcard";
  return "Trắc nghiệm";
}

