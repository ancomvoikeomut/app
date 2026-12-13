import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Vào học ngay, không cần tài khoản</span>
          <h1>Chọn chương.<br />Làm thử ngay.</h1>
          <p>
            Xem đề cương, luyện trắc nghiệm, thử câu tự luận và flashcard.
            Kết quả được lưu trên thiết bị của bạn.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/library">Chọn môn ôn tập <span aria-hidden="true">→</span></Link>
            <Link className="button secondary" href="/contribute">Đóng góp đề cương</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orb" />
          <div className="study-card">
            <div className="card-top"><span>HỌC THỬ MIỄN PHÍ</span><span>✦ 03 chương</span></div>
            <h3>Kỹ năng học tập</h3>
            <p>Trắc nghiệm · Tự luận · Flashcard</p>
            <div className="progress-track"><span /></div>
            <div className="item-meta"><span>Không cần đăng nhập</span><strong>Vào học →</strong></div>
          </div>
        </div>
      </section>
      <section className="container" style={{ paddingTop: 16 }}>
        <div className="section-head">
          <div><span className="eyebrow">Học thử trực tiếp</span><h2 style={{ marginTop: 8 }}>Bắt đầu trong vài giây</h2></div>
        </div>
        <div className="feature-grid">
          <article className="feature"><div className="feature-icon">01</div><h3>Chọn chương</h3><p>Mở thư viện và chọn nội dung muốn ôn, không cần tạo tài khoản.</p></article>
          <article className="feature"><div className="feature-icon">02</div><h3>Làm bài ngay</h3><p>Kiểm tra đáp án, xem giải thích hoặc tự đối chiếu câu trả lời với rubric.</p></article>
          <article className="feature"><div className="feature-icon">03</div><h3>Lưu tiến độ trên máy</h3><p>Câu trả lời và tiến độ được lưu trong trình duyệt trên thiết bị hiện tại.</p></article>
        </div>
      </section>
    </>
  );
}

