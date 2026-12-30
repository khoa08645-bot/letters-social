function Header() {
  return (
    <header className="header">
      <div className="header-inner">
        <div className="brand-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"
            strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="5" width="18" height="14" rx="3" />
            <path d="m4 7 8 6 8-6" />
          </svg>
        </div>
        <h1>Letters Social Mini</h1>
        <p>Bảng tin lớp Ứng dụng Web</p>
        <span className="header-pill">Chia sẻ · Kết nối · Cùng học</span>
      </div>
    </header>
  );
}

export default Header;
