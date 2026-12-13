"use client";

import { useEffect, useState } from "react";

export type StudyQuestion = {
  id: string;
  type: string;
  prompt: string;
  options: string[];
  answerKey: string | null;
  rubric: string | null;
  explanation: string | null;
};

export default function StudyQuestions({ questions, studySetId }: { questions: StudyQuestion[]; studySetId: string }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const progressKey = `study-progress:${studySetId}`;

  function checkAnswer(question: StudyQuestion) {
    setChecked((current) => ({ ...current, [question.id]: true }));
  }

  useEffect(() => {
    const saved = window.localStorage.getItem(progressKey);
    if (saved) {
      try {
        const progress = JSON.parse(saved) as { answers?: Record<string, string>; checked?: Record<string, boolean> };
        setAnswers(progress.answers || {});
        setChecked(progress.checked || {});
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        window.localStorage.removeItem(progressKey);
      }
    }
    setHydrated(true);
  }, [progressKey]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(progressKey, JSON.stringify({ answers, checked }));
  }, [answers, checked, hydrated, progressKey]);

  const graded = questions.filter((question) => question.type === "multiple_choice" && checked[question.id]);
  const correct = graded.filter((question) => answers[question.id] === question.answerKey).length;
  const completed = questions.filter((question) => (
    question.type === "multiple_choice"
      ? Boolean(checked[question.id])
      : question.type === "essay"
        ? Boolean(answers[question.id]?.trim())
        : Boolean(checked[question.id])
  )).length;

  return (
    <div className="stack">
      <div className="item-meta"><span>Tiến độ trên thiết bị này</span><strong>{completed} / {questions.length} câu đã làm</strong></div>
      {graded.length > 0 && <div className="success-box" role="status">Điểm trắc nghiệm: {correct} / {graded.length} câu đã chấm</div>}
      {questions.map((question, index) => {
        const isCorrect = answers[question.id] === question.answerKey;
        return (
          <article className="question" key={question.id}>
            <div className="question-number">Câu {index + 1} · {questionTypeText(question.type)}</div>
            <p className="question-prompt">{question.prompt}</p>
            {question.type === "multiple_choice" ? (
              <>
                <div className="choice-list">
                  {question.options.map((option) => (
                    <label className="choice" key={option}>
                      <input type="radio" name={question.id} value={option} checked={answers[question.id] === option} onChange={() => {
                        setAnswers((current) => ({ ...current, [question.id]: option }));
                        setChecked((current) => ({ ...current, [question.id]: false }));
                      }} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                <button className="small" style={{ marginTop: 14 }} type="button" disabled={!answers[question.id]} onClick={() => checkAnswer(question)}>Kiểm tra đáp án</button>
                {checked[question.id] && (
                  <div className={`answer-result ${isCorrect ? "" : "wrong"}`}>
                    <strong>{isCorrect ? "Chính xác!" : "Chưa chính xác."}</strong> Đáp án: {question.answerKey}
                    {question.explanation && <div>{question.explanation}</div>}
                  </div>
                )}
              </>
            ) : question.type === "essay" ? (
              <>
                <label>Viết câu trả lời của bạn<textarea value={answers[question.id] || ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} placeholder="Tự trả lời trước khi xem tiêu chí..." /></label>
                {question.rubric && <details style={{ marginTop: 12 }}><summary style={{ cursor: "pointer", color: "var(--green)", fontWeight: 700 }}>Xem rubric tự đối chiếu</summary><p>{question.rubric}</p></details>}
                <p className="hint">Bản đầu chưa dùng AI chấm bài; hãy tự đối chiếu câu trả lời với tiêu chí.</p>
              </>
            ) : (
              <>
                <details className="panel" style={{ padding: 14 }}>
                  <summary style={{ cursor: "pointer", color: "var(--green)", fontWeight: 700 }}>Lật thẻ xem đáp án</summary>
                  <p style={{ marginBottom: 0 }}>{question.answerKey}</p>
                </details>
                <button className="small" type="button" style={{ marginTop: 10, alignSelf: "flex-start" }} onClick={() => setChecked((current) => ({ ...current, [question.id]: !current[question.id] }))}>
                  {checked[question.id] ? "Đã nhớ ✓" : "Đánh dấu đã nhớ"}
                </button>
              </>
            )}
          </article>
        );
      })}
    </div>
  );
}

function questionTypeText(type: string) {
  if (type === "essay") return "Tự luận";
  if (type === "flashcard") return "Flashcard";
  return "Trắc nghiệm";
}

