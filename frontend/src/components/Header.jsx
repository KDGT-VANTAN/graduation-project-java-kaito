import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { authService } from '../services/authService'
import './Header.css'
import SignupModal from './SignupModal'
import LoginModal from './LoginModal'

function Header() {
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [sideMenuOpen, setSideMenuOpen] = useState(false)
  const [isSignupModalOpen, setIsSignupModalOpen] = useState(false)
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [activeSection, setActiveSection] = useState('home')

  useEffect(() => {
    const checkAuth = async () => {
      const authenticated = authService.isAuthenticated();
      setIsLoggedIn(authenticated);
      
      // ログイン中かつIDがlocalStorageにない場合は取得を試みる
      if (authenticated) {
        try {
          await authService.getUserProfile();
        } catch (err) {
          console.error('Failed to sync user data:', err);
        }
      }
    };
    checkAuth();
  }, [])

  // スクロール位置の監視
  useEffect(() => {
    // ホーム以外にいる場合はスクロール監視しない
    if (location.pathname !== '/home' && location.pathname !== '/') return;

    const handleScroll = () => {
      const home = document.getElementById('home');
      const post = document.getElementById('post-section');
      const search = document.getElementById('search-section');

      const scrollPosition = window.scrollY + 150; // オフセット調整

      if (search && scrollPosition >= search.offsetTop) {
        setActiveSection('search-section');
      } else if (post && scrollPosition >= post.offsetTop) {
        setActiveSection('post-section');
      } else {
        setActiveSection('home');
      }
    };

    window.addEventListener('scroll', handleScroll);
    // 初期状態のチェック
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, [location.pathname]);

  const handleNavClick = (e, targetId) => {
    e.preventDefault()
    const target = document.getElementById(targetId)
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' })
      setMobileMenuOpen(false)
    } else {
      // ターゲットが現在のページにない場合（ホーム以外にいる場合など）
      navigate(`/home#${targetId}`)
      setMobileMenuOpen(false)
    }
  }

  return (
    <>
      <header className="header">
        <div className="container">
          <div className="header-content">
            <button
              className="hamburger left"
              onClick={() => setSideMenuOpen(true)}
              aria-label="機能メニューを開く"
            >
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
            </button>
            <div className="logo" onClick={() => navigate('/home')} style={{ cursor: 'pointer' }}>
              <img src="/logo.png" alt="DayFit Logo" className="logo-image" style={{ width: '32px', height: '32px', borderRadius: '8px' }} />
              <span className="logo-text">DayFit</span>
            </div>
            <nav className="nav">
              <a 
                href="#home" 
                className={`nav-link ${activeSection === 'home' ? 'active' : ''}`} 
                onClick={(e) => handleNavClick(e, 'home')}
              >
                ホーム
              </a>
              <a 
                href="#post-section" 
                className={`nav-link ${activeSection === 'post-section' ? 'active' : ''}`} 
                onClick={(e) => handleNavClick(e, 'post-section')}
              >
                投稿
              </a>
              <a 
                href="#search-section" 
                className={`nav-link ${activeSection === 'search-section' ? 'active' : ''}`} 
                onClick={(e) => handleNavClick(e, 'search-section')}
              >
                検索
              </a>

            </nav>
            <div className="header-actions">
              <button
                className="btn-icon header-user-avatar-btn"
                onClick={() => {
                  if (isLoggedIn) {
                    const userId = localStorage.getItem('userId');
                    navigate(`/user/${userId}`);
                  } else {
                    setIsLoginModalOpen(true);
                  }
                }}
              >
                {isLoggedIn && localStorage.getItem('userIcon') ? (
                  <img src={localStorage.getItem('userIcon')} alt="User" className="header-user-icon" />
                ) : (
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                    <circle cx="12" cy="7" r="4"></circle>
                  </svg>
                )}
              </button>
              {isLoggedIn && (
                <button
                  className="btn-icon"
                  onClick={async () => {
                    const confirmLogout = window.confirm('ログアウトしてもよろしいですか？');
                    if (confirmLogout) {
                      await authService.logout();
                      setIsLoggedIn(false);
                      navigate('/', { replace: true });
                    }
                  }}
                  title="ログアウト"
                >
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                    <polyline points="16 17 21 12 16 7"></polyline>
                    <line x1="21" y1="12" x2="9" y2="12"></line>
                  </svg>
                </button>
              )}
              {!isLoggedIn && (
                <button className="btn-signup-compact" onClick={() => setIsSignupModalOpen(true)}>
                  新規登録
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ログイン・新規登録モーダル */}
        <SignupModal
          isOpen={isSignupModalOpen}
          onClose={() => setIsSignupModalOpen(false)}
        />
        <LoginModal
          isOpen={isLoginModalOpen}
          onClose={() => setIsLoginModalOpen(false)}
          onLoginSuccess={() => {
            setIsLoggedIn(true);
          }}
        />
      </header>
    </>
  )
}

export default Header
