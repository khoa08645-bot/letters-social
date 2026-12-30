import { useState } from "react";

function CreatePostForm({ onAddPost, sending = false }) {
  const [author, setAuthor] = useState("");
  const [topic, setTopic] = useState("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");

  function sanitizeText(value) {
    return value.replace(/<[^>]*>/g, "").trim();
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const cleanAuthor = sanitizeText(author);
    const cleanTopic = sanitizeText(topic);
    const cleanContent = sanitizeText(content);

    if (!cleanAuthor || !cleanContent) {
      setError("Vui lòng nhập tên và nội dung bài viết trước khi đăng.");
      return;
    }

    setError("");
    try {
      await onAddPost({
        author: cleanAuthor,
        topic: cleanTopic,
        content: cleanContent
      });

      setAuthor("");
      setTopic("");
      setContent("");
    } catch {
      setError("Chưa đăng được bài viết. Vui lòng thử lại sau.");
    }
  }

  return (
    <form className="post-card create-post-form" onSubmit={handleSubmit}>
      <h2>Tạo bài viết mới</h2>

      <div className="form-field">
        <label htmlFor="post-author">Tên của bạn</label>
        <input
          id="post-author"
          type="text"
          placeholder="Ví dụ: Nguyễn Minh Anh"
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="post-topic">Chủ đề (tuỳ chọn)</label>
        <input
          id="post-topic"
          type="text"
          placeholder="Học tập, Công nghệ, Chia sẻ..."
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
        />
      </div>

      <div className="form-field">
        <label htmlFor="post-content">Nội dung</label>
        <textarea
          id="post-content"
          placeholder="Bạn đang nghĩ gì?"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={3}
        />
        <span className="form-hint">Viết tự nhiên, tránh dán mã HTML nhé.</span>
      </div>

      {error && <p className="form-error" role="alert">{error}</p>}

      <button type="submit" disabled={sending}>
        {sending ? "Đang đăng..." : "Đăng bài"}
      </button>
    </form>
  );
}

export default CreatePostForm;
