import { useState, useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Header from '../components/Header'
import WeatherWidget from '../components/WeatherWidget'
import PostCard from '../components/PostCard'
import SideMenu from '../components/SideMenu'
import CreatePostModal from '../components/CreatePostModal'
import { postService } from '../services/postService'
import { geocodeService } from '../services/geocodeService'
import { locationService } from '../services/locationService'
import { authService } from '../services/authService'
import './Home.css'

function Home() {
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [hasPostedToday, setHasPostedToday] = useState(false)
  const [location, setLocation] = useState({ lat: 35.6812, lon: 139.7671, name: '東京駅（デフォルト）' })
  const [locations, setLocations] = useState([])
  const [feedType, setFeedType] = useState('all') // 'all' or 'following'
  const [showHint, setShowHint] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [isSearching, setIsSearching] = useState(false)
  const routerLocation = useLocation()

  const loadLocations = async () => {
    if (!authService.isAuthenticated()) return;
    try {
      const data = await locationService.getLocations();
      setLocations(data);
    } catch (err) {
      console.error('Failed to load user locations:', err);
    }
  };

  // ハッシュ（#post-section等）がある場合にスクロールする
  useEffect(() => {
    loadLocations();
    if (routerLocation.hash) {
      const id = routerLocation.hash.replace('#', '');
      const element = document.getElementById(id);
      if (element) {
        // 少し遅延させないとマウント直後で位置がズレることがある
        setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth' });
        }, 300);
      }
    }
  }, [routerLocation])

  // ユーザー情報を取得
  useEffect(() => {
    const userId = localStorage.getItem('userId')
    if (userId) {
      setCurrentUser({ id: userId });
      // 投稿状況の確認
      postService.checkPostStatus().then(setHasPostedToday).catch(console.error);
    }

    // 数秒後にヒントを表示し、さらに数秒後に消す
    const timer = setTimeout(() => {
      setShowHint(true);
      const hideTimer = setTimeout(() => {
        setShowHint(false);
      }, 6000); // 6秒間表示
      return () => clearTimeout(hideTimer);
    }, 1500); // 1.5秒後に表示

    return () => clearTimeout(timer);
  }, [])

  // 投稿データを取得
  useEffect(() => {
    const fetchPosts = async () => {
      try {
        setLoading(true)
        let data;
        
        if (searchKeyword.trim()) {
          data = await postService.searchPosts(searchKeyword.trim());
          setIsSearching(true);
        } else {
          setIsSearching(false);
          if (feedType === 'following') {
            data = await postService.getFollowingUsersFeed()
          } else {
            data = await postService.getFeedNewest()
          }
        }
        
        setPosts(data.content || [])
      } catch (error) {
        console.error('投稿取得エラー:', error)
      } finally {
        setLoading(false)
      }
    }

    // デバウンス処理（検索ワードが変更された場合、少し待ってから実行）
    const handler = setTimeout(() => {
      fetchPosts();
    }, searchKeyword.trim() ? 500 : 0);

    return () => clearTimeout(handler);
  }, [feedType, searchKeyword])

  // 現在地の取得
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          
          try {
            // 都道府県名を取得
            const prefecture = await geocodeService.getPrefecture(lat, lon);
            setLocation({
              lat: lat,
              lon: lon,
              name: prefecture || '現在地'
            });
            console.log('位置情報取得成功:', prefecture || '現在地');
          } catch (error) {
            console.warn('ジオコーディングエラー:', error);
            setLocation({
              lat: lat,
              lon: lon,
              name: '現在地'
            });
          }
        },
        (error) => {
          console.warn('位置情報取得エラー:', error.message)
          console.log('デフォルト位置を使用します')
        },
        { timeout: 10000, enableHighAccuracy: false }
      )
    }
  }, [])

  const handlePostCreated = (newPost) => {
    setPosts([newPost, ...posts])
    setHasPostedToday(true)
    setShowCreateModal(false)
  }

  const handlePostDeleted = (postId) => {
    setPosts(posts.filter(post => post.id !== postId))
    // 削除された場合、再度投稿可能かチェック
    postService.checkPostStatus().then(setHasPostedToday).catch(console.error);
  }

  const handleLikeChange = (postId) => {
    // いいね状態が変わった後、投稿を更新
    const updatedPosts = posts.map(post =>
      post.id === postId ? { ...post } : post
    )
    setPosts(updatedPosts)
  }

  return (
    <div id="home" className="home-page">
      <Header />
      <SideMenu />

      {/* 投稿作成モーダル */}
      <CreatePostModal
        isOpen={showCreateModal}
        onClose={() => setShowCreateModal(false)}
        onPostCreated={handlePostCreated}
      />

      {/* メインコンテンツ */}
      <main className="main">
        <div className="container">
          {/* 天気情報 3カラムセクション */}
          <section className="triple-weather-grid">
            <WeatherWidget role="gps" lat={location.lat} lon={location.lon} locationName={location.name} externalLocations={locations} onLocationsChange={loadLocations} />
            <WeatherWidget role="home" lat={location.lat} lon={location.lon} locationName={location.name} externalLocations={locations} onLocationsChange={loadLocations} />
            <WeatherWidget role="fav" lat={location.lat} lon={location.lon} locationName={location.name} externalLocations={locations} onLocationsChange={loadLocations} />
          </section>

          {/* クローゼットクイックリンク */}
          <section className="closet-quick-link-section">
            <Link to="/closet" className="closet-banner-link">
              <div className="closet-banner-content">
                <div className="closet-banner-icon">🧥</div>
                <div className="closet-banner-text">
                  <h3>マイクローゼットを確認する</h3>
                  <p>登録した服をチェックして、お出かけの準備をしましょう</p>
                </div>
                <div className="closet-banner-arrow">→</div>
              </div>
            </Link>
          </section>

          {/* 検索セクション */}
          <section id="search-section" className="search-section">
            <div className="search-container">
              <div className="search-input-wrapper">
                <svg className="search-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <input 
                  type="text" 
                  placeholder="ユーザー名、場所、詳細で検索..." 
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                        // Enterキーでも検索（useEffectが反応する）
                    }
                  }}
                />
                {searchKeyword && (
                  <button className="search-clear" onClick={() => setSearchKeyword('')} title="クリア">
                    &times;
                  </button>
                )}
              </div>
              <div className="search-help">
                Enterキーでリアルタイム検索されます
              </div>
            </div>
          </section>

          {/* 投稿作成ボタンはFAB（プラスボタン）があるため削除 */}

          {/* 投稿フィード */}
          <section id="post-section" className="posts-feed" style={{ width: '100%', margin: '0 auto' }}>
            <div className="feed-header">
              <div className="feed-toggle-container">
                <button 
                  className={`feed-toggle-btn ${feedType === 'all' && !isSearching ? 'active' : ''}`}
                  onClick={() => {
                    setFeedType('all');
                    setSearchKeyword('');
                  }}
                >
                  みんなのコーデ
                </button>
                <button 
                  className={`feed-toggle-btn ${feedType === 'following' && !isSearching ? 'active' : ''}`}
                  onClick={() => {
                    setFeedType('following');
                    setSearchKeyword('');
                  }}
                >
                  フォロー中
                </button>
              </div>
              {isSearching && (
                <div className="search-status">
                  「{searchKeyword}」の検索結果 ({posts.length}件)
                </div>
              )}
            </div>

            {loading ? (
              <div className="loading-spinner-container">
                <div className="spinner"></div>
                <span>読み込み中...</span>
              </div>
            ) : posts.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', backgroundColor: '#f5f5f5', borderRadius: '12px', marginBottom: '40px' }}>
                <div style={{ fontSize: '48px', marginBottom: '16px' }}>📸</div>
                <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '8px', color: '#333' }}>投稿がまだありません</h3>
                <p style={{ color: '#666', marginBottom: '0' }}>右下のプラスボタンから最初のコーデを投稿しましょう！</p>
              </div>
            ) : (
              <div className="posts-feed-grid">
                {posts.map(post => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUserId={currentUser?.id}
                    onPostDeleted={handlePostDeleted}
                    onLikeChange={handleLikeChange}
                  />
                ))}
              </div>
            )}
          </section>
        </div>
      </main>

      {/* フローティングアクションボタン (常に表示) */}
      <div className="fab-container">
        {showHint && !hasPostedToday && (
          <div className="fab-hint">
            ここから今日のコーデを投稿しよう！
          </div>
        )}
        <button
          className={`fab ${hasPostedToday ? 'disabled' : ''}`}
          onClick={() => {
            if (hasPostedToday) {
              return;
            }
            setShowCreateModal(true);
          }}
          title={hasPostedToday ? '本日の投稿は完了しています' : '新しいコーデを投稿'}
          disabled={hasPostedToday}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            {hasPostedToday ? (
              <path d="M20 6L9 17l-5-5"></path>
            ) : (
              <>
                <line x1="12" y1="5" x2="12" y2="19"></line>
                <line x1="5" y1="12" x2="19" y2="12"></line>
              </>
            )}
          </svg>
        </button>
      </div>
    </div>
  )
}

export default Home

