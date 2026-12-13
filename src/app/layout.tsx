import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Ôn Thi — Học cùng nhau",
  description: "Chia sẻ đề cương, luyện câu hỏi và theo dõi việc ôn tập.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body>
        <header className="site-header">
          <Link className="brand" href="/">
            <span className="brand-mark">Ô</span>
            <span>ôn thi</span>
          </Link>
          <nav aria-label="Điều hướng chính">
            <Link href="/library">Thư viện</Link>
            <Link href="/dashboard">Tài khoản</Link>
            <Link className="nav-cta" href="/contribute">Đóng góp đề cương</Link>
          </nav>
        </header>
        <main>{children}</main>
        <footer className="site-footer">
          Học tốt hơn khi cùng chia sẻ. Nội dung cộng đồng được duyệt trước khi xuất bản.
        </footer>
      </body>
    </html>
  );
}

