import PostCard from "./PostCard";

function NewsFeed({ posts, onLike }) {
  if (posts.length === 0) {
    return (
      <div className="empty-feed">
        <strong>Chưa có bài viết nào phù hợp</strong>
        Thử đổi bộ lọc hoặc đăng bài đầu tiên nhé!
      </div>
    );
  }

  return (
    <section className="feed" aria-label="Bảng tin">
      <div className="feed-heading">
        <h2>Bảng tin ({posts.length} bài viết)</h2>
        <span className="feed-count">Cập nhật mới nhất</span>
      </div>
      {posts.map((post) => (
        <PostCard key={post.id} post={post} onLike={onLike} />
      ))}
    </section>
  );
}

export default NewsFeed;
