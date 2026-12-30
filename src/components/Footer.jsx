import { useRef, useState } from "react";

function Footer() {
  const feedbackRef = useRef(null);
  const [notice, setNotice] = useState("");
  const [isError, setIsError] = useState(false);

  function handleFeedbackSubmit(e) {
    e.preventDefault();
    const rawValue = feedbackRef.current.value.trim();

    if (!rawValue) {
      setIsError(true);
      setNotice("Vui lòng nhập góp ý trước khi gửi.");
      return;
    }

    setIsError(false);
    setNotice(`Đã ghi nhận góp ý: "${rawValue}"`);
    feedbackRef.current.value = "";
  }

  return (
    <footer className="footer">
      <p>© 2026 | Letters Social Mini</p>
      <form className="footer-form" onSubmit={handleFeedbackSubmit}>
        <label className="sr-only" htmlFor="quick-feedback">Góp ý nhanh cho lớp học</label>
        <input
          id="quick-feedback"
          ref={feedbackRef}
          type="text"
          placeholder="Góp ý nhanh cho lớp học..."
        />
        <button type="submit">Gửi góp ý</button>
      </form>
      {notice && (
        <p className={`footer-notice${isError ? " is-error" : ""}`} role="status">
          {notice}
        </p>
      )}
    </footer>
  );
}

export default Footer;
