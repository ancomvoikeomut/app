"use server";

import { createClient } from "@/lib/supabase/server";
import { findDemoQuestion } from "@/lib/demo-catalog";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

function formString(data: FormData, key: string) {
  const value = data.get(key);
  return typeof value === "string" ? value.trim() : "";
}

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

async function removeIncompleteSet(supabase: SupabaseClient, setId: string, filePath: string) {
  const { error: setError } = await supabase.from("study_sets").delete().eq("id", setId);
  const { error: fileError } = await supabase.storage.from("study-outlines").remove([filePath]);
  const failures = [
    setError && `đề cương: ${setError.message}`,
    fileError && `file: ${fileError.message}`,
  ].filter(Boolean);
  if (failures.length) {
    throw new Error(`Không thể dọn dữ liệu tải lên chưa hoàn tất (${failures.join("; ")}).`);
  }
}

export async function signIn(data: FormData) {
  const email = formString(data, "email");
  const password = formString(data, "password");
  if (!email || !password) redirect("/login?error=Vui+l%C3%B2ng+nh%E1%BA%ADp+email+v%C3%A0+m%E1%BA%ADt+kh%E1%BA%A9u");

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  redirect("/dashboard");
}

export async function signUp(data: FormData) {
  const email = formString(data, "email");
  const password = formString(data, "password");
  const displayName = formString(data, "display_name");

  if (!email || password.length < 8) {
    redirect("/login?error=" + encodeURIComponent("Nhập email và mật khẩu ít nhất 8 ký tự."));
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { display_name: displayName } },
  });
  if (error) redirect(`/login?error=${encodeURIComponent(error.message)}`);
  redirect("/login?message=" + encodeURIComponent("Kiểm tra email để xác nhận tài khoản."));
}

export async function signOut() {
  const supabase = await createClient();
  const { error } = await supabase.auth.signOut();
  if (error) redirect("/dashboard?error=" + encodeURIComponent(error.message));
  redirect("/");
}

export async function checkQuestionAnswer(data: FormData) {
  const questionId = formString(data, "question_id");
  const selectedAnswer = formString(data, "answer");
  if (!questionId || !selectedAnswer) {
    return { error: "Chọn một đáp án trước khi kiểm tra." };
  }

  const demoQuestion = findDemoQuestion(questionId);
  if (demoQuestion) {
    if (demoQuestion.type !== "multiple_choice" || !demoQuestion.options.includes(selectedAnswer)) {
      return { error: "Lựa chọn không hợp lệ." };
    }
    return {
      correct: selectedAnswer === demoQuestion.answerKey,
      answerKey: demoQuestion.answerKey,
      explanation: demoQuestion.explanation,
    };
  }

  const supabase = await createClient();
  const { data: question, error: questionError } = await supabase
    .from("questions")
    .select("type,answer_key,explanation,study_set_id,options")
    .eq("id", questionId)
    .maybeSingle();
  if (questionError) return { error: questionError.message };
  if (!question || question.type !== "multiple_choice") {
    return { error: "Không tìm thấy câu hỏi trắc nghiệm." };
  }

  const { data: studySet, error: setError } = await supabase
    .from("study_sets")
    .select("status")
    .eq("id", question.study_set_id)
    .maybeSingle();
  if (setError) return { error: setError.message };
  if (studySet?.status !== "published") {
    return { error: "Câu hỏi này chưa được xuất bản." };
  }
  if (!Array.isArray(question.options) || !question.options.includes(selectedAnswer)) {
    return { error: "Lựa chọn không hợp lệ." };
  }

  return {
    correct: selectedAnswer === question.answer_key,
    answerKey: question.answer_key,
    explanation: question.explanation,
  };
}

export async function revealFlashcard(data: FormData) {
  const questionId = formString(data, "question_id");
  if (!questionId) return { error: "Không tìm thấy flashcard." };

  const demoQuestion = findDemoQuestion(questionId);
  if (demoQuestion) {
    if (demoQuestion.type !== "flashcard") return { error: "Không tìm thấy flashcard." };
    return { answer: demoQuestion.answerKey || "" };
  }

  const supabase = await createClient();
  const { data: question, error: questionError } = await supabase
    .from("questions")
    .select("type,answer_key,study_set_id")
    .eq("id", questionId)
    .maybeSingle();
  if (questionError) return { error: questionError.message };
  if (!question || question.type !== "flashcard") return { error: "Không tìm thấy flashcard." };

  const { data: studySet, error: setError } = await supabase
    .from("study_sets")
    .select("status")
    .eq("id", question.study_set_id)
    .maybeSingle();
  if (setError) return { error: setError.message };
  if (studySet?.status !== "published") return { error: "Flashcard này chưa được xuất bản." };

  return { answer: question.answer_key || "" };
}

export async function submitContribution(data: FormData) {
  const supabase = await createClient();
  const { data: authData, error: authError } = await supabase.auth.getUser();
  if (authError || !authData.user) redirect("/login");
  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();
  if (profileError) redirect("/contribute?error=" + encodeURIComponent(profileError.message));

  const title = formString(data, "title");
  const subject = formString(data, "subject");
  const description = formString(data, "description");
  const file = data.get("outline");
  if (!title || !subject || !(file instanceof File) || file.size === 0) {
    redirect("/contribute?error=" + encodeURIComponent("Cần nhập tên, môn học và chọn đề cương."));
  }
  if (file.size > 10 * 1024 * 1024) {
    redirect("/contribute?error=" + encodeURIComponent("File vượt quá giới hạn 10 MB."));
  }
  const allowedTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ];
  if (!allowedTypes.includes(file.type)) {
    redirect("/contribute?error=" + encodeURIComponent("Chỉ nhận file PDF hoặc DOCX."));
  }

  const prompt = formString(data, "question_prompt");
  const type = formString(data, "question_type");
  const rawOptions = formString(data, "options");
  const options = rawOptions.split(/\r?\n/).map((option) => option.trim()).filter(Boolean);
  const answerKey = formString(data, "answer_key");
  const rubric = formString(data, "rubric");

  if (prompt && type !== "multiple_choice" && type !== "essay" && type !== "flashcard") {
    redirect("/contribute?error=" + encodeURIComponent("Loại câu hỏi không hợp lệ."));
  }
  if (prompt && type === "multiple_choice" && (options.length < 2 || !options.includes(answerKey))) {
    redirect("/contribute?error=" + encodeURIComponent("Trắc nghiệm cần ít nhất 2 lựa chọn và đáp án đúng phải trùng một lựa chọn."));
  }
  if (prompt && type === "essay" && !rubric) {
    redirect("/contribute?error=" + encodeURIComponent("Câu tự luận cần có rubric/tiêu chí tự đối chiếu."));
  }
  if (prompt && type === "flashcard" && !answerKey) {
    redirect("/contribute?error=" + encodeURIComponent("Flashcard cần có mặt sau/đáp án."));
  }

  const safeName = file.name.replace(/[^\w.-]/g, "_");
  const filePath = `${authData.user.id}/${crypto.randomUUID()}-${safeName}`;
  const { error: uploadError } = await supabase.storage
    .from("study-outlines")
    .upload(filePath, file, { contentType: file.type, upsert: false });
  if (uploadError) {
    redirect("/contribute?error=" + encodeURIComponent(uploadError.message));
  }

  const { data: set, error: setError } = await supabase
    .from("study_sets")
    .insert({
      title,
      subject,
      description: description || null,
      document_path: filePath,
      created_by: authData.user.id,
      status: "pending",
    })
    .select("id")
    .single();

  if (setError) {
    const { error: cleanupError } = await supabase.storage.from("study-outlines").remove([filePath]);
    if (cleanupError) {
      throw new Error(`Không lưu được đề cương (${setError.message}) và không dọn được file (${cleanupError.message}).`);
    }
    redirect("/contribute?error=" + encodeURIComponent(setError.message));
  }

  if (prompt) {
    const { error: questionError } = await supabase.from("questions").insert({
      study_set_id: set.id,
      created_by: authData.user.id,
      type,
      prompt,
      options: type === "multiple_choice" ? options : [],
      answer_key: type === "essay" ? null : answerKey,
      rubric: type === "essay" ? rubric : null,
    });
    if (questionError) {
      await removeIncompleteSet(supabase, set.id, filePath);
      redirect("/contribute?error=" + encodeURIComponent(questionError.message));
    }
  }

  if (profile.role === "admin") {
    const { data: publishedSet, error: publishError } = await supabase
      .from("study_sets")
      .update({ status: "published", reviewed_by: authData.user.id, reviewed_at: new Date().toISOString() })
      .eq("id", set.id)
      .select("id")
      .maybeSingle();
    if (publishError) {
      await removeIncompleteSet(supabase, set.id, filePath);
      redirect("/contribute?error=" + encodeURIComponent(publishError.message));
    }
    if (!publishedSet) {
      await removeIncompleteSet(supabase, set.id, filePath);
      redirect("/contribute?error=" + encodeURIComponent("Không thể xuất bản đề cương admin."));
    }
  }

  revalidatePath("/dashboard");
  revalidatePath("/library");
  redirect(
    "/dashboard?message=" +
      encodeURIComponent(
        profile.role === "admin"
          ? "Đề cương của admin đã được xuất bản."
          : "Đã gửi đề cương. Nội dung sẽ xuất hiện sau khi admin duyệt.",
      ),
  );
}

export async function reviewStudySet(data: FormData) {
  const supabase = await createClient();
  const { data: authData } = await supabase.auth.getUser();
  if (!authData.user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", authData.user.id)
    .single();
  if (profile?.role !== "admin") redirect("/dashboard?error=Không+có+quyền+admin");

  const id = formString(data, "id");
  const status = formString(data, "status");
  if (!id || (status !== "published" && status !== "rejected")) {
    redirect("/admin?error=" + encodeURIComponent("Yêu cầu duyệt không hợp lệ."));
  }

  const { data: reviewedSet, error } = await supabase
    .from("study_sets")
    .update({ status, reviewed_by: authData.user.id, reviewed_at: new Date().toISOString() })
    .eq("id", id)
    .eq("status", "pending")
    .select("id")
    .maybeSingle();
  if (error) redirect("/admin?error=" + encodeURIComponent(error.message));
  if (!reviewedSet) {
    redirect("/admin?error=" + encodeURIComponent("Nội dung không còn chờ duyệt hoặc không tồn tại."));
  }

  revalidatePath("/admin");
  revalidatePath("/library");
  redirect("/admin?message=" + encodeURIComponent("Đã cập nhật trạng thái nội dung."));
}

