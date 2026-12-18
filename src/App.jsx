import { useEffect, useState } from 'react'
import Header from './Header.jsx'
import NewsFeed from './NewsFeed.jsx'
import Footer from './Footer.jsx'
import { initialPosts } from './data.js'

export default function App() {
  const [posts, setPosts] = useState(initialPosts)
  const [showFeed, setShowFeed] = useState(true)

  console.log('Render App')

  function handleLike(id) {
    setPosts((prev) =>
      prev.map((post) =>
        post.id === id ? { ...post, likes: post.likes + 1 } : post,
      ),
    )
  }

  useEffect(() => {
    document.title = `Letters Social - ${posts.length} bài viết`
  }, [posts.length])

  return (
    <>
      <Header />
      <main className="page">
        <button onClick={() => setShowFeed((value) => !value)}>
          {showFeed ? 'Ẩn bảng tin' : 'Hiện bảng tin'}
        </button>
        {showFeed && <NewsFeed posts={posts} onLike={handleLike} />}
      </main>
      <Footer />
    </>
  )
}
