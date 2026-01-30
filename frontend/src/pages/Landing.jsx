import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { authService } from '../services/authService'
import './Landing.css'
import SignupModal from '../components/SignupModal'
import LoginModal from '../components/LoginModal'

function Landing() {
  const navigate = useNavigate()
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [signupModalOpen, setSignupModalOpen] = useState(false)

  useEffect(() => {
    // すでにログインしている場合はホームへ
    if (authService.isAuthenticated()) {
      navigate('/home');
    }
  }, [navigate]);

  const handleLoginSuccess = (response) => {
    // ログイン成功後、ホームページに遷移
    navigate('/home')
  }

  // handleSignup removed as it is handled by SignupModal

  return (
    <div className="landing-page">
      <header className="landing-header">
        <div className="container">
          <div className="header-content">
            <div className="logo" onClick={() => navigate('/home')} style={{ cursor: 'pointer' }}>
              <img src="/logo.png" alt="Dayfit Logo" className="logo-image" style={{ width: '40px', height: '40px', borderRadius: '10px' }} />
              <span className="logo-text">Dayfit</span>
            </div>
            <div className="header-actions">
              <button className="btn-login" onClick={() => setLoginModalOpen(true)}>ログイン</button>
              <button className="btn-signup" onClick={() => setSignupModalOpen(true)}>新規登録</button>
            </div>
          </div>
        </div>
      </header >

      {/* ヒーローセクション */}
      <section className="hero">
        <div className="container">
          <div className="hero-simple-content">
            <div className="hero-catchphrase-wrapper">
              <p className="hero-catchphrase hero-catchphrase-right">その日の天気、</p>
              <p className="hero-catchphrase hero-catchphrase-left">そして自分に<span className="tate-chu-yoko">fit</span>するアプリ</p>
            </div>
            <div className="hero-cta-simple">
              <button className="btn-primary-large" onClick={() => setSignupModalOpen(true)}>
                <span>無料で始める</span>
              </button>
              <button className="btn-secondary-large" onClick={() => setLoginModalOpen(true)}>
                <span>ログイン</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* フィーチャーセクション */}
      <section className="features-showcase">
        <div className="container">
          <div className="feature-item">
            <div className="feature-mockup">
              <img src="/feature-mockup.png" alt="App Mockup" />
            </div>
            <div className="feature-info">
              <div className="section-header" style={{ textAlign: 'left', marginBottom: '32px' }}>
                <h2 className="section-title">毎日の服選びをスマートに</h2>
                <p className="section-subtitle">FEATURES</p>
              </div>
              <ul className="features-list">
                <li>
                  <span className="feature-icon">✨</span>
                  <div>
                    <h4>コーデ提案</h4>
                    <p>その日の天気と気温に合わせて、最適な組み合わせを提案。</p>
                  </div>
                </li>
                <li>
                  <span className="feature-icon">🧥</span>
                  <div>
                    <h4>マイクローゼット</h4>
                    <p>自分の服を登録して、手持ちのアイテムを賢く管理。</p>
                  </div>
                </li>
                <li>
                  <span className="feature-icon">📱</span>
                  <div>
                    <h4>スタイルフィード</h4>
                    <p>同じ地域やシーンのユーザーの着こなしを参考に。</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* フッター */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-brand">
              <div className="logo">
                <img src="/logo.png" alt="Dayfit Logo" className="logo-image" style={{ width: '32px', height: '32px', borderRadius: '8px' }} />
                <span className="logo-text">Dayfit</span>
              </div>
              <p className="footer-description">
                その日の天気、そして自分にfitするアプリ
              </p>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 Dayfit. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* ログインモーダル - LoginModalコンポーネントを使用 */}
      <LoginModal
        isOpen={loginModalOpen}
        onClose={() => setLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />

      {/* 新規登録モーダル - Replaced with Component */}
      <SignupModal
        isOpen={signupModalOpen}
        onClose={() => setSignupModalOpen(false)}
      />
    </div >
  )
}

export default Landing


