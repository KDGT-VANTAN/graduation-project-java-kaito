import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import './SideMenu.css'

function SideMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    setIsLoggedIn(authService.isAuthenticated())
    
    // サイドバーが開いている間は背景スクロールを禁止
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    
    return () => {
      document.body.style.overflow = '';
    }
  }, [isOpen])

  useEffect(() => {
    const handleClick = (e) => {
      const hamburger = e.target.closest('.hamburger.left')
      if (hamburger) {
        setIsOpen(true)
      }
    }
    document.addEventListener('click', handleClick)
    return () => document.removeEventListener('click', handleClick)
  }, [])

  const handleNavClick = (e, targetId) => {
    e.preventDefault()
    const target = document.getElementById(targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
      setIsOpen(false)
    } else {
      navigate(`/home#${targetId}`)
      setIsOpen(false)
    }
  }

  return (
    <>
      <aside className={`side-menu ${isOpen ? 'active' : ''}`}>
        <div className="side-menu-header">
          <div className="logo">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
              <circle cx="16" cy="16" r="16" fill="#FF6B9D"/>
              <path d="M16 8L18 14L24 15L19 19L20 25L16 22L12 25L13 19L8 15L14 14L16 8Z" fill="white"/>
            </svg>
            <span className="logo-text">DayFit</span>
          </div>
          <button 
            className="side-close" 
            onClick={() => setIsOpen(false)}
            aria-label="閉じる"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>
        <div className="side-menu-content">
          <p className="section-kicker">Weather × Outfit</p>
          <div className="side-links">
            <Link to="/home" className="side-link" onClick={() => setIsOpen(false)}>
              <span className="side-link-icon">🏠</span>
              ホーム / タイムライン
            </Link>
            <Link to="/home#search-section" className="side-link" onClick={() => setIsOpen(false)}>
              <span className="side-link-icon">🔍</span>
              コーデを検索する
            </Link>
            <Link to="/closet" className="side-link" onClick={() => setIsOpen(false)}>
              <span className="side-link-icon">🧥</span>
              マイクローゼット
            </Link>
            <Link to="/account" className="side-link" onClick={() => setIsOpen(false)}>
              <span className="side-link-icon">👤</span>
              マイページ
            </Link>
          </div>

          <div className="side-block">
            <h4>気温別の服装目安</h4>
            <ul className="side-list">
              <li>25℃以上：半袖・ノースリーブ</li>
              <li>20℃〜25℃：シャツ・長袖Tシャツ</li>
              <li>15℃〜20℃：カーディガン・パーカー</li>
              <li>10℃〜15℃：トレンチコート・ジャケット</li>
              <li>10℃以下：冬物コート・ダウン</li>
            </ul>
          </div>

          <div className="side-block">
            <h4>アプリの機能</h4>
            <ul className="side-list">
              <li>📍 現在地のリアルタイム服装提案</li>
              <li>👕 持っている服でコーディネート作成</li>
              <li>👫 みんなのリアルな着こなしをチェック</li>
              <li>🔖 予定に合わせたスタイル検索</li>
            </ul>
          </div>

          <div className="side-cta">
            {isLoggedIn ? (
              <>
                <button 
                  className="btn-primary-large full" 
                  onClick={(e) => handleNavClick(e, 'post-section')}
                >
                  投稿を作成する
                </button>
                <button 
                  className="btn-secondary-large full logout-btn" 
                  onClick={async () => {
                    const confirmLogout = window.confirm('ログアウトしてもよろしいですか？');
                    if (confirmLogout) {
                      await authService.logout();
                      setIsLoggedIn(false);
                      setIsOpen(false);
                      navigate('/', { replace: true });
                    }
                  }}
                >
                  ログアウト
                </button>
              </>
            ) : (
              <button 
                className="btn-primary-large full" 
                onClick={() => {
                  setIsOpen(false);
                  navigate('/');
                }}
              >
                ログイン / 新規登録
              </button>
            )}
          </div>
        </div>
      </aside>
      <div 
        className={`side-overlay ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(false)}
      ></div>
    </>
  )
}

export default SideMenu

