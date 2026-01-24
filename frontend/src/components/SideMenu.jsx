import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import './SideMenu.css'

function SideMenu() {
  const [isOpen, setIsOpen] = useState(false)
  const navigate = useNavigate()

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
            <span className="logo-text">WeatherFashion</span>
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
            <Link to="/home#post-section" className="side-link" onClick={() => setIsOpen(false)}>
              今日のコーデを投稿
            </Link>
            <Link to="/home#search-section" className="side-link" onClick={() => setIsOpen(false)}>
              天気・予定で探す
            </Link>
            <Link to="/closet" className="side-link" onClick={() => setIsOpen(false)}>
              マイクローゼット
            </Link>
          </div>
          <div className="side-block">
            <h4>天気別おすすめ</h4>
            <ul className="side-list">
              <li>晴れ：日焼け対策＋軽めトップス</li>
              <li>雨：レインシューズ＋撥水アウター</li>
              <li>風：ウインドブレーカー</li>
              <li>寒：ダウン/ヒートインナー</li>
            </ul>
          </div>
          <div className="side-block">
            <h4>今すぐ使える機能</h4>
            <ul className="side-list">
              <li>現在地の天気と服装指数</li>
              <li>予定タグでフィルター</li>
              <li>地域別のリアルコーデ</li>
            </ul>
          </div>
          <div className="side-cta">
            <button 
              className="btn-primary-large full" 
              onClick={(e) => handleNavClick(e, 'post-section')}
            >
              投稿する
            </button>
            <button 
              className="btn-secondary-large full ghost" 
              onClick={(e) => handleNavClick(e, 'search-section')}
            >
              検索する
            </button>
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

