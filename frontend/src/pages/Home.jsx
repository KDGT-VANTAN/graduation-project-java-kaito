import { useState, useEffect } from 'react'
import Header from '../components/Header'
import WeatherCard from '../components/WeatherCard'
import PostCard from '../components/PostCard'
import SideMenu from '../components/SideMenu'
import './Home.css'

function Home() {
  const [selectedTag, setSelectedTag] = useState('デート')
  const [posts, setPosts] = useState([
    {
      id: 1,
      author: 'みさき',
      authorInitial: 'M',
      image: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=400&fit=crop',
      weather: '晴れ',
      tags: ['デート', 'カジュアル'],
      likes: 128,
      comments: 24
    },
    {
      id: 2,
      author: 'けんた',
      authorInitial: 'K',
      image: 'https://images.unsplash.com/photo-1539109136881-4be0616af9ef?w=400&h=400&fit=crop',
      weather: '雨',
      tags: ['運動', 'アクティブ'],
      likes: 89,
      comments: 15
    },
    {
      id: 3,
      author: 'はな',
      authorInitial: 'H',
      image: 'https://images.unsplash.com/photo-1512436991641-6745cdb1723f?w=400&h=400&fit=crop',
      weather: '晴れ',
      tags: ['通学/通勤', 'シンプル'],
      likes: 156,
      comments: 32
    },
    {
      id: 4,
      author: 'さくら',
      authorInitial: 'S',
      image: 'https://images.unsplash.com/photo-1490578474895-699cd4e2cf59?w=400&h=400&fit=crop',
      weather: '晴れ',
      tags: ['デート', 'エレガント'],
      likes: 203,
      comments: 41
    },
    {
      id: 5,
      author: 'ゆい',
      authorInitial: 'Y',
      image: 'https://images.unsplash.com/photo-1483985988355-763728e1935b?w=400&h=400&fit=crop',
      weather: '雨',
      tags: ['通学/通勤', '雨の日'],
      likes: 94,
      comments: 18
    },
    {
      id: 6,
      author: 'りん',
      authorInitial: 'R',
      image: 'https://images.unsplash.com/photo-1506629905607-1b0c0b0b0b0b?w=400&h=400&fit=crop',
      weather: '晴れ',
      tags: ['カジュアル', 'リラックス'],
      likes: 167,
      comments: 28
    }
  ])

  const [recommendPosts, setRecommendPosts] = useState([])
  const [searchResults, setSearchResults] = useState([])
  const [profilePosts, setProfilePosts] = useState([])

  useEffect(() => {
    // おすすめ投稿を設定
    setRecommendPosts(posts.slice(0, 4))
    // 検索結果を設定
    setSearchResults(posts)
    // プロフィール投稿を設定
    setProfilePosts(posts.slice(0, 6))
  }, [posts])

  const handleScroll = () => {
    const sections = ['home', 'post-section', 'search-section', 'profile-section']
    const scrollPos = window.scrollY + 120
    let current = 'home'
    
    sections.forEach(sectionId => {
      const section = document.getElementById(sectionId)
      if (section && section.offsetTop <= scrollPos) {
        current = sectionId
      }
    })

    // ナビゲーションのアクティブ状態を更新
    document.querySelectorAll('.nav-link, .mobile-nav-link').forEach(link => {
      const href = link.getAttribute('href')?.replace('#', '')
      link.classList.toggle('active', href === current)
    })
  }

  useEffect(() => {
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const handlePostSubmit = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const newPost = {
      id: posts.length + 1,
      author: 'あなた',
      authorInitial: 'Y',
      image: formData.get('image') || 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&auto=format&fit=crop',
      weather: '晴れ',
      tags: [selectedTag],
      likes: 0,
      comments: 0
    }
    setPosts([newPost, ...posts])
    alert('投稿をプレビューに反映しました（ローカルデモ）')
    e.target.reset()
  }

  const handleSearch = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const keyword = formData.get('keyword')?.toLowerCase() || ''
    const weather = formData.get('weather') || ''
    const tag = formData.get('tag') || ''
    const pref = formData.get('pref') || ''

    const filtered = posts.filter(post => {
      const matchKeyword = !keyword || post.author.toLowerCase().includes(keyword) || post.tags.some(t => t.toLowerCase().includes(keyword))
      const matchWeather = !weather || post.weather === weather
      const matchTag = !tag || post.tags.includes(tag)
      return matchKeyword && matchWeather && matchTag
    })

    setSearchResults(filtered)
  }

  const handleClearFilter = () => {
    setSearchResults(posts)
    document.getElementById('searchForm')?.reset()
  }

  return (
    <div className="home-page">
      <Header />
      <SideMenu />

      {/* メインコンテンツ */}
      <main className="main" id="home">
        <div className="container">
          {/* 天気情報カード */}
          <WeatherCard />

          {/* フィルター */}
          <section className="filters">
            <div className="filter-group">
              <select className="filter-select">
                <option>都道府県を選択</option>
                <option>東京都</option>
                <option>神奈川県</option>
                <option>大阪府</option>
              </select>
              <select className="filter-select">
                <option>予定カテゴリ</option>
                <option>デート</option>
                <option>運動</option>
                <option>通学/通勤</option>
                <option>カジュアル</option>
              </select>
              <select className="filter-select">
                <option>天気</option>
                <option>晴れ</option>
                <option>曇り</option>
                <option>雨</option>
                <option>雪</option>
              </select>
            </div>
          </section>

          {/* 投稿グリッド */}
          <section className="posts-grid">
            {posts.map(post => (
              <PostCard key={post.id} post={post} />
            ))}
          </section>

          {/* 投稿作成/おすすめセクション */}
          <section className="panel-section" id="post-section">
            <div className="section-header-inline">
              <div>
                <p className="section-kicker">Create / Recommend</p>
                <h2>投稿してシェア、今日のおすすめをチェック</h2>
              </div>
              <div className="section-actions">
                <button className="btn-secondary-large ghost" id="openPostTips">投稿ガイド</button>
              </div>
            </div>
            <div className="panel-grid">
              <div className="card card-solid">
                <h3 className="card-title">コーデを投稿</h3>
                <p className="card-desc">写真・天気・予定タグをつけてシェア</p>
                <form className="form-grid" onSubmit={handlePostSubmit}>
                  <label className="form-label">写真URL</label>
                  <input className="form-input" name="image" placeholder="https://..." />
                  <label className="form-label">タイトル</label>
                  <input className="form-input" name="title" placeholder="晴れの日のデートコーデ" />
                  <label className="form-label">予定タグ</label>
                  <div className="chip-group">
                    {['デート', '通学/通勤', '運動', '雨の日', '旅行'].map(tag => (
                      <button
                        key={tag}
                        type="button"
                        className={`chip ${selectedTag === tag ? 'selected' : ''}`}
                        onClick={() => setSelectedTag(tag)}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  <label className="form-label">メモ</label>
                  <textarea className="form-input" name="note" rows="3" placeholder="ポイントや気温を書いてシェア"></textarea>
                  <button type="submit" className="btn-primary-large full">
                    <span>投稿する</span>
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <line x1="12" y1="5" x2="12" y2="19"></line>
                      <line x1="5" y1="12" x2="19" y2="12"></line>
                    </svg>
                  </button>
                  <p className="helper-text">※今回はローカルでプレビュー表示のみ</p>
                </form>
              </div>
              <div className="card card-ghost">
                <div className="card-header-row">
                  <h3 className="card-title">今日のおすすめ</h3>
                  <button className="chip soft" onClick={() => setRecommendPosts([...posts].sort(() => Math.random() - 0.5).slice(0, 4))}>
                    更新
                  </button>
                </div>
                <div className="recommend-list">
                  {recommendPosts.map(post => (
                    <div key={post.id} className="recommend-card">
                      <div className="recommend-thumb" style={{ backgroundImage: `url(${post.image})` }}></div>
                      <div>
                        <div className="recommend-title">{post.author}のコーデ</div>
                        <div className="recommend-meta">{post.tags.join(' / ')} / {post.weather}</div>
                        <div className="recommend-meta">♥ {post.likes}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* 検索セクション */}
          <section className="panel-section" id="search-section">
            <div className="section-header-inline">
              <div>
                <p className="section-kicker">Search</p>
                <h2>天気・予定・地域でコーデを検索</h2>
              </div>
              <div className="section-actions">
                <button className="btn-secondary-large ghost" onClick={handleClearFilter}>条件クリア</button>
              </div>
            </div>
            <form className="filter-bar" id="searchForm" onSubmit={handleSearch}>
              <input className="filter-input" name="keyword" placeholder="キーワード（例: デート / スニーカー）" />
              <select className="filter-input" name="weather">
                <option value="">天気</option>
                <option value="晴れ">晴れ</option>
                <option value="曇り">曇り</option>
                <option value="雨">雨</option>
                <option value="雪">雪</option>
              </select>
              <select className="filter-input" name="tag">
                <option value="">予定タグ</option>
                <option value="デート">デート</option>
                <option value="通学/通勤">通学/通勤</option>
                <option value="運動">運動</option>
                <option value="雨の日">雨の日</option>
                <option value="旅行">旅行</option>
              </select>
              <select className="filter-input" name="pref">
                <option value="">都道府県</option>
                <option value="東京">東京</option>
                <option value="神奈川">神奈川</option>
                <option value="大阪">大阪</option>
                <option value="福岡">福岡</option>
              </select>
              <button type="submit" className="btn-primary-large">検索</button>
            </form>
            <div className="search-results-grid">
              {searchResults.map(post => (
                <div key={post.id} className="search-card">
                  <img src={post.image} alt={post.author} />
                  <div className="search-card-body">
                    <div className="meta-row">
                      <span>東京</span>
                      <span>{post.weather}</span>
                    </div>
                    <strong>{post.author}のコーデ</strong>
                    <div className="tag">{post.tags[0]}</div>
                    <p className="meta-row">いいね {post.likes} / コメント {post.comments}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* プロフィールセクション */}
          <section className="panel-section" id="profile-section">
            <div className="section-header-inline">
              <div>
                <p className="section-kicker">Profile</p>
                <h2>あなたのクローゼットと投稿</h2>
              </div>
              <div className="section-actions">
                <button className="btn-secondary-large ghost" id="editProfile">プロフィール編集</button>
              </div>
            </div>
            <div className="profile-grid">
              <div className="card card-solid profile-card">
                <div className="profile-header">
                  <div className="avatar large">M</div>
                  <div>
                    <h3 className="profile-name">みさき</h3>
                    <p className="profile-meta">東京 / 20歳 / 大学生</p>
                    <div className="profile-tags">
                      <span className="tag soft">カジュアル</span>
                      <span className="tag soft">フェミニン</span>
                      <span className="tag soft">スニーカー派</span>
                    </div>
                  </div>
                </div>
                <div className="profile-stats">
                  <div className="stat-block">
                    <div className="stat-number">128</div>
                    <div className="stat-label">投稿</div>
                  </div>
                  <div className="stat-block">
                    <div className="stat-number">2.1k</div>
                    <div className="stat-label">いいね</div>
                  </div>
                  <div className="stat-block">
                    <div className="stat-number">56</div>
                    <div className="stat-label">フォロー</div>
                  </div>
                  <div className="stat-block">
                    <div className="stat-number">72</div>
                    <div className="stat-label">フォロワー</div>
                  </div>
                </div>
                <div className="closet-preview">
                  <div className="closet-item">👕</div>
                  <div className="closet-item">🧥</div>
                  <div className="closet-item">👖</div>
                  <div className="closet-item">👗</div>
                  <div className="closet-item">👟</div>
                </div>
              </div>
              <div className="card card-ghost">
                <div className="card-header-row">
                  <h3 className="card-title">最近の投稿</h3>
                  <button className="chip soft" onClick={() => setProfilePosts([...posts].sort(() => Math.random() - 0.5).slice(0, 6))}>
                    更新
                  </button>
                </div>
                <div className="profile-posts-grid">
                  {profilePosts.map(post => (
                    <div key={post.id} className="profile-post">
                      <img src={post.image} alt={post.author} />
                      <div className="profile-post-body">
                        <strong>{post.author}のコーデ</strong>
                        <div className="meta">{post.tags.join(' / ')} / {post.weather}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      </main>

      {/* フローティングアクションボタン */}
      <button className="fab" onClick={() => document.getElementById('post-section')?.scrollIntoView({ behavior: 'smooth' })}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19"></line>
          <line x1="5" y1="12" x2="19" y2="12"></line>
        </svg>
      </button>
    </div>
  )
}

export default Home

