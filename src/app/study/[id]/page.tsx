import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import Link from "next/link";
import { notFound } from "next/navigation";
import SupabaseSetupNotice from "@/components/supabase-setup-notice";
import StudyQuestions, { type StudyQuestion } from "./study-questions";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function StudyPage({ params }: Props) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const { id } = await params;
  const supabase = await createClient();
  const { data: set, error: setError } = await supabase
    .from("study_sets")
    .select("id,title,subject,description,document_path")
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();
  if (setError) throw new Error(`Không tải được đề cương: ${setError.message}`);
  if (!set) notFound();

  const [{ data: questions, error: questionError }, { data: signedFile, error: fileError }] = await Promise.all([
    supabase.from("questions").select("id,type,prompt,options,rubric").eq("study_set_id", set.id).order("created_at"),
    supabase.storage.from("study-outlines").createSignedUrl(set.document_path, 300),
  ]);
  if (questionError) throw new Error(`Không tải được câu hỏi: ${questionError.message}`);
  if (fileError) throw new Error(`Không tạo được liên kết đề cương: ${fileError.message}`);

  const typedQuestions: StudyQuestion[] = (questions || []).map((question) => ({
    id: question.id,
    type: question.type,
    prompt: question.prompt,
    options: Array.isArray(question.options) ? question.options as string[] : [],
    rubric: question.rubric,
  }));

  return (
    <div className="container">
      <div className="page-heading">
        <span className="eyebrow">{set.subject}</span>
        <h1>{set.title}</h1>
        {set.description && <p>{set.description}</p>}
        <Link className="button secondary small" href={signedFile.signedUrl} target="_blank">Mở file đề cương ↗</Link>
      </div>
      <section>
        <div className="section-head"><h2>Câu hỏi ôn tập</h2><span className="hint">{typedQuestions.length} câu</span></div>
        {typedQuestions.length ? <StudyQuestions key={set.id} studySetId={set.id} questions={typedQuestions} /> : <div className="empty-state"><h3>Chưa có câu hỏi</h3><p>Đề cương này chưa có câu hỏi được thêm.</p></div>}
      </section>
    </div>
  );
}

