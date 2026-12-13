import Link from "next/link";

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="hero-copy">
          <span className="eyebrow">Góc học tập của bạn</span>
          <h1>Ôn đúng trọng tâm.<br />Tự tin vào phòng thi.</h1>
          <p>
            Tìm đề cương do admin và cộng đồng sinh viên chia sẻ, luyện trắc nghiệm
            và tự luận theo tiêu chí rõ ràng.
          </p>
          <div className="hero-actions">
            <Link className="button" href="/library">Khám phá thư viện <span aria-hidden="true">→</span></Link>
            <Link className="button secondary" href="/contribute">Đóng góp tài liệu</Link>
          </div>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-orb" />
          <div className="study-card">
            <div className="card-top"><span>BUỔI ÔN TẬP</span><span>✦ 03</span></div>
            <h3>Kinh tế vi mô</h3>
            <p>Chương 2 · Cung và cầu</p>
            <div className="progress-track"><span /></div>
            <div className="item-meta"><span>Tiến độ buổi học</span><strong>68%</strong></div>
          </div>
        </div>
      </section>
      <section className="container" style={{ paddingTop: 16 }}>
        <div className="section-head">
          <div><span className="eyebrow">Học theo cách của bạn</span><h2 style={{ marginTop: 8 }}>Mọi thứ cho một buổi ôn hiệu quả</h2></div>
        </div>
        <div className="feature-grid">
          <article className="feature"><div className="feature-icon">01</div><h3>Đề cương chung</h3><p>Tìm tài liệu theo môn học, do admin chọn lọc hoặc sinh viên đóng góp.</p></article>
          <article className="feature"><div className="feature-icon">02</div><h3>Luyện câu hỏi</h3><p>Trắc nghiệm tự chấm; tự luận có rubric để bạn tự đối chiếu và cải thiện.</p></article>
          <article className="feature"><div className="feature-icon">03</div><h3>Cộng đồng có kiểm duyệt</h3><p>Nội dung đóng góp được admin duyệt trước khi xuất hiện trong thư viện.</p></article>
        </div>
      </section>
    </>
  );
}

