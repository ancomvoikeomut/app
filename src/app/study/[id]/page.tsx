import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import Link from "next/link";
import { notFound } from "next/navigation";
import StudyQuestions, { type StudyQuestion } from "./study-questions";
import { findDemoStudySet } from "@/lib/demo-catalog";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export default async function StudyPage({ params }: Props) {
  const { id } = await params;
  const demoSet = findDemoStudySet(id);
  if (demoSet) {
    const questions: StudyQuestion[] = demoSet.questions.map((question) => ({
      id: question.id,
      type: question.type,
      prompt: question.prompt,
      options: question.options,
      rubric: question.rubric,
    }));

    return (
      <StudyContent
        title={demoSet.title}
        subject={demoSet.subject}
        description={demoSet.description}
        questions={questions}
        studySetId={demoSet.id}
      />
    );
  }

  if (!isSupabaseConfigured()) notFound();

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
    options: Array.isArray(question.options) ? (question.options as string[]) : [],
    rubric: question.rubric,
  }));

  return (
    <StudyContent
      title={set.title}
      subject={set.subject}
      description={set.description}
      questions={typedQuestions}
      studySetId={set.id}
      fileUrl={signedFile.signedUrl}
    />
  );
}

function StudyContent({
  title,
  subject,
  description,
  questions,
  studySetId,
  fileUrl,
}: {
  title: string;
  subject: string;
  description: string | null;
  questions: StudyQuestion[];
  studySetId: string;
  fileUrl?: string;
}) {
  return (
    <div className="container">
      <div className="page-heading">
        <span className="eyebrow">{subject} · Học thử không cần tài khoản</span>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
        {fileUrl ? (
          <Link className="button secondary small" href={fileUrl} target="_blank">Mở file đề cương ↗</Link>
        ) : (
          <Link className="hint" href="/library">← Quay lại thư viện</Link>
        )}
      </div>
      <section>
        <div className="section-head"><h2>Câu hỏi ôn tập</h2><span className="hint">{questions.length} câu</span></div>
        {questions.length ? (
          <StudyQuestions key={studySetId} studySetId={studySetId} questions={questions} />
        ) : (
          <div className="empty-state"><h3>Chưa có câu hỏi</h3><p>Đề cương này chưa có câu hỏi được thêm.</p></div>
        )}
      </section>
    </div>
  );
}

