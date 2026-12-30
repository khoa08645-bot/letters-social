import { useState } from "react";

function PostCard({ post, onLike }) {
  const [expanded, setExpanded] = useState(false);
  const isLongPost = post.content.length > 120;

  return (
    <article className="post-card">
      <div className="post-meta">
        <strong>{post.author}</strong>
        <span>{post.time}</span>
      </div>

      {post.topic && <span className="topic-badge">{post.topic}</span>}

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
        <button type="button" onClick={() => onLike(post.id)}>
          {post.liked ? "❤️ Đã thích" : "♡ Thích"} ({post.likes})
        </button>
      </div>
    </article>
  );
}

export default PostCard;
