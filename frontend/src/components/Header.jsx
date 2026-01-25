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
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="16" fill="#FF6B9D" />
                <path d="M16 8L18 14L24 15L19 19L20 25L16 22L12 25L13 19L8 15L14 14L16 8Z" fill="white" />
              </svg>
              <span className="logo-text">WeatherFashion</span>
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
                  onClick={() => {
                    authService.logout();
                    setIsLoggedIn(false);
                    navigate('/');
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
            <button
              className="hamburger"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="メニューを開く"
            >
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
              <span className="hamburger-line"></span>
            </button>
          </div>
        </div>

        {/* モバイルメニュー */}
        <div className={`mobile-menu ${mobileMenuOpen ? 'active' : ''}`}>
          <div className="mobile-menu-content">
            <div className="mobile-menu-header">
              <div className="logo" onClick={() => { navigate('/'); setMobileMenuOpen(false); }} style={{ cursor: 'pointer' }}>
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="16" fill="#FF6B9D" />
                  <path d="M16 8L18 14L24 15L19 19L20 25L16 22L12 25L13 19L8 15L14 14L16 8Z" fill="white" />
                </svg>
                <span className="logo-text">WeatherFashion</span>
              </div>
              <button
                className="mobile-menu-close"
                onClick={() => setMobileMenuOpen(false)}
                aria-label="メニューを閉じる"
              >
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            </div>
            <nav className="mobile-nav">
              <a 
                href="#home" 
                className={`mobile-nav-link ${activeSection === 'home' ? 'active' : ''}`} 
                onClick={(e) => handleNavClick(e, 'home')}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path>
                  <polyline points="9 22 9 12 15 12 15 22"></polyline>
                </svg>
                <span>ホーム</span>
              </a>
              <a 
                href="#post-section" 
                className={`mobile-nav-link ${activeSection === 'post-section' ? 'active' : ''}`} 
                onClick={(e) => handleNavClick(e, 'post-section')}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                <span>投稿</span>
              </a>
              <a 
                href="#search-section" 
                className={`mobile-nav-link ${activeSection === 'search-section' ? 'active' : ''}`} 
                onClick={(e) => handleNavClick(e, 'search-section')}
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <circle cx="11" cy="11" r="8"></circle>
                  <path d="m21 21-4.35-4.35"></path>
                </svg>
                <span>検索</span>
              </a>

            </nav>
            <div className="mobile-menu-divider"></div>
            <div className="mobile-menu-auth">
              {isLoggedIn ? (
                <>
                  <button
                    className="btn-primary btn-full"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      navigate('/account')
                    }}
                  >
                    {localStorage.getItem('userIcon') ? (
                      <img src={localStorage.getItem('userIcon')} alt="UserIcon" className="mobile-menu-user-icon" />
                    ) : (
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path>
                        <circle cx="12" cy="7" r="4"></circle>
                      </svg>
                    )}
                    <span>アカウント設定</span>
                  </button>
                  <button
                    className="btn-secondary btn-full"
                    onClick={() => {
                      authService.logout()
                      setIsLoggedIn(false)
                      setMobileMenuOpen(false)
                      navigate('/')
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                      <polyline points="16 17 21 12 16 7"></polyline>
                      <line x1="21" y1="12" x2="9" y2="12"></line>
                    </svg>
                    <span>ログアウト</span>
                  </button>
                </>
              ) : (
                <>
                  <button
                    className="btn-primary btn-full"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      setIsLoginModalOpen(true)
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4"></path>
                      <polyline points="10 17 15 12 10 7"></polyline>
                      <line x1="15" y1="12" x2="3" y2="12"></line>
                    </svg>
                    <span>ログイン</span>
                  </button>
                  <button
                    className="btn-secondary btn-full"
                    onClick={() => {
                      setMobileMenuOpen(false)
                      setIsSignupModalOpen(true)
                    }}
                  >
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="8.5" cy="7" r="4"></circle>
                      <line x1="20" y1="8" x2="20" y2="14"></line>
                      <line x1="23" y1="11" x2="17" y2="11"></line>
                    </svg>
                    <span>新規登録</span>
                  </button>
                </>
              )}
            </div>
            <div className="mobile-menu-divider"></div>
            <div className="mobile-menu-footer">
              <a href="#" className="mobile-menu-footer-link">利用規約</a>
              <a href="#" className="mobile-menu-footer-link">プライバシーポリシー</a>
              <a href="#" className="mobile-menu-footer-link">お問い合わせ</a>
            </div>
          </div>
        </div>
        <div
          className={`mobile-menu-overlay ${mobileMenuOpen ? 'active' : ''}`}
          onClick={() => setMobileMenuOpen(false)}
        ></div>
      </header>
      <SignupModal
        isOpen={isSignupModalOpen}
        onClose={() => setIsSignupModalOpen(false)}
      />
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={() => {
          setIsLoggedIn(true);
          // ログイン直後にパスを更新するため、少し待つか同期的に処理する
        }}
      />
    </>
  )
}

export default Header
