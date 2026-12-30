import { useState } from "react";

function getInitials(name) {
  const parts = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

function PostCard({ post, onLike }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;

  return (
    <article className="post-card card">
      <div className="post-header">
        <div className="avatar" aria-hidden="true">{getInitials(post.author)}</div>
        <div className="post-meta">
          <strong>{post.author}</strong>
          {post.time && <span>· {post.time}</span>}
        </div>
      </div>

      {post.topic && <span className="topic-badge" data-topic={post.topic}>{post.topic}</span>}

      <p>
        {expanded || !isLongPost
          ? post.content
          : `${post.content.slice(0, 120)}...`}
      </p>

      {post.location && (
        <p className="post-location">
          Có vị trí đính kèm · {post.location.lat.toFixed(5)}, {post.location.lng.toFixed(5)}
        </p>
      )}

      {isLongPost && (
        <button type="button" onClick={() => setExpanded((value) => !value)}>
          {expanded ? "Thu gọn" : "Xem thêm"}
        </button>
      )}

      <div className="post-actions">
        <button
          type="button"
          className={post.liked ? "is-liked" : undefined}
          aria-pressed={Boolean(post.liked)}
          onClick={() => onLike(post.id)}
        >
          {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
        </button>
      </div>
    </article>
  );
}

export default PostCard;
