export type DemoQuestion = {
  id: string;
  type: "multiple_choice" | "essay" | "flashcard";
  prompt: string;
  options: string[];
  answerKey: string | null;
  rubric: string | null;
  explanation: string | null;
};

export type DemoStudySet = {
  id: string;
  title: string;
  subject: string;
  description: string;
  questions: DemoQuestion[];
};

export const demoStudySets: DemoStudySet[] = [
  {
    id: "demo-study-planning",
    title: "Chương 1 — Lập kế hoạch ôn tập",
    subject: "Kỹ năng học tập đại học",
    description: "Chia nhỏ mục tiêu, sắp xếp thời gian và tạo lịch ôn tập có thể duy trì.",
    questions: [
      {
        id: "demo-planning-q1",
        type: "multiple_choice",
        prompt: "Khi bắt đầu ôn thi sau ba tuần nữa, việc nào nên làm trước?",
        options: [
          "Lập danh sách nội dung cần học và xác định phần còn yếu",
          "Đọc lại toàn bộ giáo trình theo thứ tự từ đầu",
          "Chờ gần ngày thi rồi học liên tục",
          "Chỉ làm những câu hỏi dễ",
        ],
        answerKey: "Lập danh sách nội dung cần học và xác định phần còn yếu",
        rubric: null,
        explanation: "Nắm phạm vi và điểm yếu giúp chia thời gian theo mức độ ưu tiên thay vì học dàn trải.",
      },
      {
        id: "demo-planning-q2",
        type: "multiple_choice",
        prompt: "Một lịch ôn tập dễ duy trì thường có đặc điểm nào?",
        options: [
          "Nhiều buổi ngắn, có giờ nghỉ và mục tiêu rõ ràng",
          "Học nhiều giờ liên tục mỗi ngày không nghỉ",
          "Chỉ ghi mục tiêu chung như “học chăm hơn”",
          "Để mọi môn vào một buổi cuối tuần",
        ],
        answerKey: "Nhiều buổi ngắn, có giờ nghỉ và mục tiêu rõ ràng",
        rubric: null,
        explanation: "Buổi học ngắn với mục tiêu cụ thể giúp dễ bắt đầu, theo dõi và điều chỉnh.",
      },
      {
        id: "demo-planning-q3",
        type: "essay",
        prompt: "Hãy viết kế hoạch ôn một môn trong ba ngày tới, gồm mục tiêu và thời lượng từng buổi.",
        options: [],
        answerKey: null,
        rubric: "Kế hoạch chia thành các buổi cụ thể; mỗi buổi có mục tiêu đo được; có thời gian nghỉ và một buổi tự kiểm tra.",
        explanation: null,
      },
    ],
  },
  {
    id: "demo-study-recall",
    title: "Chương 2 — Ghi nhớ chủ động",
    subject: "Kỹ năng học tập đại học",
    description: "Thử nhớ lại kiến thức, dùng flashcard và ôn cách quãng.",
    questions: [
      {
        id: "demo-recall-q1",
        type: "multiple_choice",
        prompt: "Sau khi đọc một khái niệm mới, cách nào giúp kiểm tra khả năng nhớ tốt hơn?",
        options: [
          "Đóng tài liệu và tự diễn giải khái niệm bằng lời của mình",
          "Đọc đi đọc lại đoạn đó mà không dừng",
          "Chép nguyên văn khái niệm nhiều lần",
          "Chuyển sang chủ đề khác ngay",
        ],
        answerKey: "Đóng tài liệu và tự diễn giải khái niệm bằng lời của mình",
        rubric: null,
        explanation: "Tự nhớ lại và diễn giải buộc người học truy xuất kiến thức thay vì chỉ nhận diện câu chữ.",
      },
      {
        id: "demo-recall-q2",
        type: "multiple_choice",
        prompt: "Ôn cách quãng có nghĩa là gì?",
        options: [
          "Ôn lại nhiều lần, cách nhau theo thời gian",
          "Học một nội dung duy nhất trong một buổi rất dài",
          "Chỉ ôn phần đã thuộc",
          "Chuyển qua lại liên tục giữa nhiều ứng dụng",
        ],
        answerKey: "Ôn lại nhiều lần, cách nhau theo thời gian",
        rubric: null,
        explanation: "Các lần ôn cách nhau giúp người học luyện truy xuất kiến thức sau khi đã có thời gian quên một phần.",
      },
      {
        id: "demo-recall-card1",
        type: "flashcard",
        prompt: "Mặt trước: Kỹ thuật tự kiểm tra (active recall) là gì?",
        options: [],
        answerKey: "Tự cố gắng nhớ lại thông tin mà không nhìn đáp án hoặc tài liệu trước.",
        rubric: null,
        explanation: null,
      },
    ],
  },
  {
    id: "demo-study-review",
    title: "Chương 3 — Tự kiểm tra và củng cố",
    subject: "Kỹ năng học tập đại học",
    description: "Dùng câu hỏi luyện tập để nhận ra lỗ hổng và chọn bước ôn tiếp theo.",
    questions: [
      {
        id: "demo-review-q1",
        type: "multiple_choice",
        prompt: "Khi làm sai một câu luyện tập, bước tiếp theo hữu ích nhất là gì?",
        options: [
          "Tìm lý do sai, xem lại phần kiến thức liên quan rồi thử câu tương tự",
          "Bỏ qua câu đó để giữ điểm trung bình cao",
          "Ghi nhớ vị trí đáp án mà không xem giải thích",
          "Làm lại ngay nhiều lần mà không xem phần kiến thức",
        ],
        answerKey: "Tìm lý do sai, xem lại phần kiến thức liên quan rồi thử câu tương tự",
        rubric: null,
        explanation: "Phân tích lỗi cho biết cần củng cố kiến thức nào và giúp tránh lặp lại cùng một hiểu nhầm.",
      },
      {
        id: "demo-review-q2",
        type: "multiple_choice",
        prompt: "Kết quả một bài tự kiểm tra nên được dùng như thế nào?",
        options: [
          "Chọn phần cần ôn lại và theo dõi tiến bộ qua các lần làm",
          "Xem đó là điểm thi chính thức",
          "Chỉ so sánh với kết quả của người khác",
          "Ngừng ôn những chủ đề trả lời đúng một lần",
        ],
        answerKey: "Chọn phần cần ôn lại và theo dõi tiến bộ qua các lần làm",
        rubric: null,
        explanation: "Bài tự kiểm tra là tín hiệu để điều chỉnh cách học, không phải kết luận duy nhất về mức độ hiểu.",
      },
      {
        id: "demo-review-q3",
        type: "essay",
        prompt: "Chọn một lỗi bạn có thể gặp khi ôn tập và nêu cách kiểm tra xem mình đã khắc phục được chưa.",
        options: [],
        answerKey: null,
        rubric: "Nêu được lỗi hoặc lỗ hổng cụ thể; đề xuất hoạt động ôn phù hợp; mô tả một cách kiểm tra lại bằng câu hỏi hoặc tự giải thích.",
        explanation: null,
      },
    ],
  },
];

export function findDemoStudySet(id: string) {
  return demoStudySets.find((studySet) => studySet.id === id);
}

export function findDemoQuestion(id: string) {
  for (const studySet of demoStudySets) {
    const question = studySet.questions.find((item) => item.id === id);
    if (question) return question;
  }
  return undefined;
}

