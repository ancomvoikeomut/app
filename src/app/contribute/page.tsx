import { submitContribution } from "@/app/actions";
import { createClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/is-configured";
import Link from "next/link";
import { redirect } from "next/navigation";
import SupabaseSetupNotice from "@/components/supabase-setup-notice";

export const dynamic = "force-dynamic";

type Props = { searchParams: Promise<{ error?: string }> };

export default async function ContributePage({ searchParams }: Props) {
  if (!isSupabaseConfigured()) return <SupabaseSetupNotice />;

  const params = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/login?message=" + encodeURIComponent("Đăng nhập để gửi đề cương."));

  return (
    <div className="narrow">
      <div className="page-heading">
        <span className="eyebrow">Đóng góp cho cộng đồng</span>
        <h1>Chia sẻ đề cương</h1>
        <p>File và câu hỏi sẽ ở trạng thái chờ duyệt. Chỉ tài liệu được admin duyệt mới xuất hiện công khai.</p>
      </div>
      {params.error && <div className="error-box" role="alert">{params.error}</div>}
      <form action={submitContribution} className="panel form-grid" encType="multipart/form-data">
        <label>Tên đề cương<input name="title" placeholder="Ví dụ: Ôn tập Kinh tế vi mô" maxLength={120} required /></label>
        <label>Môn học<input name="subject" placeholder="Ví dụ: Kinh tế vi mô" maxLength={100} required /></label>
        <label>Mô tả <span className="hint">(không bắt buộc)</span><textarea name="description" maxLength={1000} placeholder="Nội dung gồm những chương nào?" /></label>
        <label>File đề cương <span className="hint">PDF hoặc DOCX, tối đa 10 MB</span><input name="outline" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required /></label>
        <hr className="divider" style={{ width: "100%", margin: "8px 0" }} />
        <div><h3>Thêm một câu hỏi (tùy chọn)</h3><p className="form-note">Sau khi đề cương được duyệt, câu hỏi kèm theo sẽ được đưa vào thư viện.</p></div>
        <label>Loại câu hỏi
          <select name="question_type" defaultValue="multiple_choice">
            <option value="multiple_choice">Trắc nghiệm — tự chấm</option>
            <option value="essay">Tự luận — tự đối chiếu rubric</option>
            <option value="flashcard">Flashcard — lật thẻ để xem đáp án</option>
          </select>
        </label>
        <label>Nội dung câu hỏi <span className="hint">(để trống nếu chưa có câu hỏi)</span><textarea name="question_prompt" maxLength={2000} placeholder="Nhập câu hỏi..." /></label>
        <label>Các lựa chọn trắc nghiệm <span className="hint">Mỗi lựa chọn một dòng; chỉ dùng cho trắc nghiệm</span><textarea name="options" placeholder={"A. ...\nB. ...\nC. ...\nD. ..."} /></label>
        <label>Đáp án / mặt sau flashcard <span className="hint">Trắc nghiệm: nhập chính xác một lựa chọn; flashcard: nhập câu trả lời</span><input name="answer_key" maxLength={3000} /></label>
        <label>Rubric / tiêu chí tự luận <span className="hint">Dùng để người học tự đối chiếu</span><textarea name="rubric" maxLength={3000} placeholder="Nêu các ý chính cần có trong câu trả lời..." /></label>
        <p className="form-note">Bản đầu chưa dùng AI chấm tự luận để giữ chi phí ở mức 0đ.</p>
        <button type="submit">Gửi để admin duyệt</button>
        <Link className="hint" href="/dashboard">Quay lại tài khoản</Link>
      </form>
    </div>
  );
}

