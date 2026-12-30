import { lazy, Suspense, useEffect, useState } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import NewsFeed from './components/NewsFeed';
import CreatePostForm from './components/CreatePostForm';
import { initialPosts } from './data/posts';
import { getPosts, sendPost } from './services/postServices';
import './App.css';

const MapView = lazy(() => import('./components/MapView'));

function App() {
  const [posts, setPosts] = useState(initialPosts);
  const [showFeed, setShowFeed] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [attachLocation, setAttachLocation] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState('Tất cả');
  const [likedOnly, setLikedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    async function loadPosts() {
      try {
        setLoading(true);
        setError('');
        const apiPosts = await getPosts(controller.signal);
        setPosts(current => [...current, ...apiPosts]);
      } catch (err) {
        if (err.name !== 'AbortError') setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    loadPosts();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    document.title = `Letters Social Mini - ${posts.length} bài viết`;
  }, [posts.length]);

  function handleLike(id) {
    setPosts(current => current.map(post => post.id === id
      ? { ...post, liked: !post.liked,
          likes: post.likes + (post.liked ? -1 : 1) }
      : post));
  }

  async function handleAddPost(newPost) {
    try {
      setSending(true);
      setSendError('');
      await sendPost(newPost);
      const localPost = {
        id: `local-${Date.now()}`,
        ...newPost,
        ...(attachLocation && selectedLocation ? { location: selectedLocation } : {}),
        likes: 0,
        liked: false,
        comments: []
      };
      setPosts(current => [localPost, ...current]);
      setShowForm(false);
      setAttachLocation(false);
      setShowFeed(true);
      setSelectedTopic('Tất cả');
      setLikedOnly(false);
    } catch (err) {
      setSendError(err.message);
      throw err;
    } finally {
      setSending(false);
    }
  }

  const filteredPosts = posts.filter(post =>
    (selectedTopic === 'Tất cả' || post.topic === selectedTopic) &&
    (!likedOnly || post.liked)
  );

  return (
    <>
      <Header />
      <main className="container">
        <div className="toolbar" role="group" aria-label="Tùy chọn bảng tin">
          <button type="button" className={showForm ? 'is-active' : undefined}
            aria-pressed={showForm}
            onClick={() => setShowForm(v => !v)}>
            {showForm ? 'Đóng biểu mẫu' : 'Tạo bài viết'}
          </button>
          <button type="button" className={showMap ? 'is-active' : undefined}
            aria-pressed={showMap}
            onClick={() => setShowMap(v => !v)}>
            {showMap ? 'Ẩn bản đồ' : 'Hiện bản đồ'}
          </button>
          <button type="button" className={showFeed ? 'is-active' : undefined}
            aria-pressed={showFeed}
            onClick={() => setShowFeed(v => !v)}>
            {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
          </button>
        </div>

        {showMap && (
          <section className="map-panel card" aria-labelledby="map-title">
            <div className="map-heading">
              <div>
                <p className="map-kicker">Kết nối quanh bạn</p>
                <h2 id="map-title">Bản đồ cộng đồng</h2>
              </div>
              {selectedLocation && (
                <p className="map-coordinates" role="status">
                  {selectedLocation.lat.toFixed(5)}, {selectedLocation.lng.toFixed(5)}
                </p>
              )}
            </div>
            <Suspense fallback={<p className="status-card" role="status">Đang mở bản đồ...</p>}>
              <MapView onLocationChange={(location) => {
                setSelectedLocation(location);
                setAttachLocation(false);
              }} />
            </Suspense>
            <div className="map-feedback">
              <p>
                {selectedLocation
                  ? 'Đã chọn một vị trí trên bản đồ.'
                  : 'Chọn điểm trên bản đồ hoặc tìm một địa điểm.'}
              </p>
              {selectedLocation && (
                <button
                  type="button"
                  className={attachLocation ? 'location-button is-attached' : 'location-button'}
                  onClick={() => {
                    if (attachLocation) {
                      setAttachLocation(false);
                    } else {
                      setAttachLocation(true);
                      setShowForm(true);
                    }
                  }}
                >
                  {attachLocation ? 'Đã gắn vị trí · Bỏ chọn' : 'Dùng vị trí cho bài viết'}
                </button>
              )}
            </div>
          </section>
        )}

        {showForm && (
          <div>
            {sending && <p className="status-card" role="status">Đang gửi bài viết...</p>}
            {sendError && <p className="alert-card" role="alert">{sendError}</p>}
            <CreatePostForm onAddPost={handleAddPost} sending={sending} />
          </div>
        )}

        <div className="filters">
          <label htmlFor="topic-filter">Chủ đề:</label>
          <select id="topic-filter" value={selectedTopic}
            onChange={e => setSelectedTopic(e.target.value)}>
            <option>Tất cả</option>
            <option>Học tập</option>
            <option>Công nghệ</option>
            <option>Chia sẻ</option>
          </select>
          <label className="filter-toggle">
            <input type="checkbox" checked={likedOnly}
              onChange={e => setLikedOnly(e.target.checked)} />
            Chỉ xem bài đã thích
          </label>
          <span className="filter-summary">
            Đang hiển thị {filteredPosts.length}/{posts.length} bài viết
          </span>
        </div>

        {loading && <p className="status-card" role="status">Đang tải bài viết từ API...</p>}
        {error && <p className="alert-card" role="alert">{error}. Đang dùng dữ liệu mẫu.</p>}
        {showFeed && (
          <NewsFeed posts={filteredPosts} onLike={handleLike} />
        )}
      </main>
      <Footer />
    </>
  );
}
export default App;
