"use client";

import { checkQuestionAnswer, revealFlashcard } from "@/app/actions";
import { useEffect, useState, useTransition } from "react";

export type StudyQuestion = {
  id: string;
  type: string;
  prompt: string;
  options: string[];
  rubric: string | null;
};

export default function StudyQuestions({ questions, studySetId }: { questions: StudyQuestion[]; studySetId: string }) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [checked, setChecked] = useState<Record<string, { correct: boolean; answerKey: string; explanation: string | null }>>({});
  const [flashcardAnswers, setFlashcardAnswers] = useState<Record<string, string>>({});
  const [knownFlashcards, setKnownFlashcards] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const [checkError, setCheckError] = useState<string | null>(null);
  const [isChecking, startChecking] = useTransition();
  const progressKey = `study-progress:${studySetId}`;

  function checkAnswer(question: StudyQuestion) {
    const formData = new FormData();
    formData.set("question_id", question.id);
    formData.set("answer", answers[question.id] || "");
    setCheckError(null);
    startChecking(async () => {
      const result = await checkQuestionAnswer(formData);
      if ("error" in result) {
        setCheckError(result.error || "Không kiểm tra được đáp án.");
        return;
      }
      setChecked((current) => ({
        ...current,
        [question.id]: {
          correct: result.correct,
          answerKey: result.answerKey || "",
          explanation: result.explanation,
        },
      }));
    });
  }

  function showFlashcardAnswer(question: StudyQuestion) {
    const formData = new FormData();
    formData.set("question_id", question.id);
    setCheckError(null);
    startChecking(async () => {
      const result = await revealFlashcard(formData);
      if ("error" in result) {
        setCheckError(result.error || "Không tải được đáp án.");
        return;
      }
      setFlashcardAnswers((current) => ({ ...current, [question.id]: result.answer }));
    });
  }

  useEffect(() => {
    const saved = window.localStorage.getItem(progressKey);
    if (saved) {
      try {
        const progress = JSON.parse(saved) as { answers?: Record<string, string>; checked?: Record<string, { correct: boolean; answerKey: string; explanation: string | null }>; flashcardAnswers?: Record<string, string>; knownFlashcards?: Record<string, boolean> };
        setAnswers(progress.answers || {});
        setChecked(progress.checked || {});
        setFlashcardAnswers(progress.flashcardAnswers || {});
        setKnownFlashcards(progress.knownFlashcards || {});
      } catch (error) {
        if (!(error instanceof SyntaxError)) throw error;
        window.localStorage.removeItem(progressKey);
      }
    }
    setHydrated(true);
  }, [progressKey]);

  useEffect(() => {
    if (!hydrated) return;
    window.localStorage.setItem(progressKey, JSON.stringify({ answers, checked, flashcardAnswers, knownFlashcards }));
  }, [answers, checked, flashcardAnswers, hydrated, knownFlashcards, progressKey]);

  const graded = questions.filter((question) => question.type === "multiple_choice" && checked[question.id]);
  const correct = graded.filter((question) => checked[question.id]?.correct).length;
  const completed = questions.filter((question) => (
    question.type === "multiple_choice"
      ? Boolean(checked[question.id])
      : question.type === "essay"
        ? Boolean(answers[question.id]?.trim())
        : Boolean(knownFlashcards[question.id])
  )).length;

  return (
    <div className="stack">
      <div className="item-meta"><span>Tiến độ trên thiết bị này</span><strong>{completed} / {questions.length} câu đã làm</strong></div>
      {graded.length > 0 && <div className="success-box" role="status">Điểm trắc nghiệm: {correct} / {graded.length} câu đã chấm</div>}
      {questions.map((question, index) => {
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
                        setChecked((current) => {
                          const next = { ...current };
                          delete next[question.id];
                          return next;
                        });
                      }} />
                      <span>{option}</span>
                    </label>
                  ))}
                </div>
                <button className="small" style={{ marginTop: 14 }} type="button" disabled={!answers[question.id] || isChecking} onClick={() => checkAnswer(question)}>{isChecking ? "Đang kiểm tra..." : "Kiểm tra đáp án"}</button>
                {checked[question.id] && (
                  <div className={`answer-result ${checked[question.id].correct ? "" : "wrong"}`}>
                    <strong>{checked[question.id].correct ? "Chính xác!" : "Chưa chính xác."}</strong> Đáp án: {checked[question.id].answerKey}
                    {checked[question.id].explanation && <div>{checked[question.id].explanation}</div>}
                  </div>
                )}
                {checkError && <p className="error-box" role="alert">{checkError}</p>}
              </>
            ) : question.type === "essay" ? (
              <>
                <label>Viết câu trả lời của bạn<textarea value={answers[question.id] || ""} onChange={(event) => setAnswers((current) => ({ ...current, [question.id]: event.target.value }))} placeholder="Tự trả lời trước khi xem tiêu chí..." /></label>
                {question.rubric && <details style={{ marginTop: 12 }}><summary style={{ cursor: "pointer", color: "var(--green)", fontWeight: 700 }}>Xem rubric tự đối chiếu</summary><p>{question.rubric}</p></details>}
                <p className="hint">Bản đầu chưa dùng AI chấm bài; hãy tự đối chiếu câu trả lời với tiêu chí.</p>
              </>
            ) : (
              <>
                {flashcardAnswers[question.id] ? (
                  <div className="answer-result">{flashcardAnswers[question.id]}</div>
                ) : (
                  <button className="small" type="button" disabled={isChecking} style={{ marginTop: 10, alignSelf: "flex-start" }} onClick={() => showFlashcardAnswer(question)}>
                    Lật thẻ xem đáp án
                  </button>
                )}
                {checkError && <p className="error-box" role="alert">{checkError}</p>}
                <button className="small" type="button" style={{ marginTop: 10, alignSelf: "flex-start" }} onClick={() => setKnownFlashcards((current) => ({ ...current, [question.id]: !current[question.id] }))}>
                  {knownFlashcards[question.id] ? "Đã nhớ ✓" : "Đánh dấu đã nhớ"}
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

