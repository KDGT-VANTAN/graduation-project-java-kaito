import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import './Landing.css'

function Landing() {
  const navigate = useNavigate()
  const [loginModalOpen, setLoginModalOpen] = useState(false)
  const [signupModalOpen, setSignupModalOpen] = useState(false)

  const handleLogin = (e) => {
    e.preventDefault()
    // ログイン処理（実装予定）
    navigate('/home')
  }

  const handleSignup = (e) => {
    e.preventDefault()
    // 新規登録処理（実装予定）
    navigate('/home')
  }

  return (
    <div className="landing-page">
      {/* ヘッダー */}
      <header className="landing-header">
        <div className="container">
          <div className="header-content">
            <div className="logo">
              <svg width="40" height="40" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="16" cy="16" r="16" fill="#FF6B9D"/>
                <path d="M16 8L18 14L24 15L19 19L20 25L16 22L12 25L13 19L8 15L14 14L16 8Z" fill="white"/>
              </svg>
              <span className="logo-text">WeatherFashion</span>
            </div>
            <nav className="header-nav">
              <a href="#features" className="nav-link">機能</a>
              <a href="#situation" className="nav-link">こんな人におすすめ</a>
              <a href="#how-it-works" className="nav-link">使い方</a>
            </nav>
            <div className="header-actions">
              <button className="btn-login" onClick={() => setLoginModalOpen(true)}>ログイン</button>
              <button className="btn-signup" onClick={() => setSignupModalOpen(true)}>新規登録</button>
            </div>
          </div>
        </div>
      </header>

      {/* ヒーローセクション */}
      <section className="hero">
        <div className="container">
          <div className="hero-content">
            <h1 className="hero-title">WeatherFashion</h1>
            <p className="hero-subtitle">天気に合わせたおしゃれなコーデが見つかる</p>
            <p className="hero-description">
              天気予報と服装投稿が一つになった、新しいファッションコミュニティ。<br/>
              毎朝のコーデ選びがもっと簡単に、もっと楽しく。
            </p>
            <div className="hero-cta">
              <button className="btn-primary-large" onClick={() => setSignupModalOpen(true)}>
                <span>無料で始める</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
              <button className="btn-secondary-large" onClick={() => setLoginModalOpen(true)}>
                <span>ログイン</span>
              </button>
            </div>
          </div>
          <div className="hero-illustration">
            <div className="illustration-hand-phone">
              <div className="phone-illustration">
                <div className="phone-screen-illustration">
                  <div className="weather-icon-illustration">☀️</div>
                  <div className="temp-illustration">22°C</div>
                </div>
              </div>
              <div className="outfit-cards-illustration">
                <div className="outfit-card-illustration"></div>
                <div className="outfit-card-illustration"></div>
                <div className="outfit-card-illustration"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* こんな人におすすめセクション */}
      <section className="situation" id="situation">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">こんな人におすすめ</h2>
            <p className="section-subtitle">SITUATION</p>
          </div>
          <p className="situation-intro">
            洋服はたくさん持っているはずなのに、今日も着ていく服がない...
          </p>
          
          <div className="situation-items">
            {/* 状況1 */}
            <div className="situation-item">
              <div className="situation-before">
                <div className="illustration-box">
                  <div className="outfit-figures">
                    <div className="figure figure-1"></div>
                    <div className="figure figure-2"></div>
                    <div className="figure figure-3"></div>
                  </div>
                </div>
                <p className="situation-text">いつも同じようなコーデになってしまう</p>
              </div>
              <div className="situation-arrow">→</div>
              <div className="situation-after">
                <div className="illustration-box">
                  <div className="hand-phone-illustration">
                    <div className="phone-outline"></div>
                    <div className="outfit-grid-illustration">
                      <div className="grid-item"></div>
                      <div className="grid-item"></div>
                      <div className="grid-item"></div>
                      <div className="grid-item"></div>
                      <div className="grid-item"></div>
                      <div className="grid-item"></div>
                    </div>
                    <div className="floating-outfits">
                      <div className="floating-outfit"></div>
                      <div className="floating-outfit"></div>
                      <div className="floating-outfit"></div>
                    </div>
                  </div>
                </div>
                <p className="situation-text">天気に合わせたコーデを提案してくれるから新しい組み合わせが見つかる</p>
              </div>
            </div>

            {/* 状況2 */}
            <div className="situation-item">
              <div className="situation-before">
                <div className="illustration-box">
                  <div className="confused-person">
                    <div className="person-head"></div>
                    <div className="person-body"></div>
                    <div className="thought-bubble">?</div>
                  </div>
                  <div className="clothes-rack">
                    <div className="clothes-item clothes-1"></div>
                    <div className="clothes-item clothes-2"></div>
                    <div className="clothes-item clothes-3"></div>
                  </div>
                </div>
                <p className="situation-text">天気が悪い日、何を着ていけばいいか分からない</p>
              </div>
              <div className="situation-arrow">→</div>
              <div className="situation-after">
                <div className="illustration-box">
                  <div className="hand-phone-illustration">
                    <div className="phone-outline"></div>
                    <div className="weather-rain-illustration">🌧️</div>
                    <div className="outfit-suggestion-illustration">
                      <div className="suggested-outfit"></div>
                    </div>
                  </div>
                  <div className="happy-person">
                    <div className="person-head"></div>
                    <div className="person-body"></div>
                  </div>
                </div>
                <p className="situation-text">天気情報と一緒にコーデが見れるから、その日の服装がすぐ決まる</p>
              </div>
            </div>

            {/* 状況3 */}
            <div className="situation-item">
              <div className="situation-before">
                <div className="illustration-box">
                  <div className="messy-closet">
                    <div className="closet-item"></div>
                    <div className="closet-item"></div>
                    <div className="closet-item"></div>
                    <div className="closet-item"></div>
                    <div className="closet-item"></div>
                  </div>
                  <div className="confused-person">
                    <div className="person-head"></div>
                    <div className="person-body"></div>
                    <div className="thought-bubble">😰</div>
                  </div>
                </div>
                <p className="situation-text">同じ地域の人がどんなコーデをしているか知りたい</p>
              </div>
              <div className="situation-arrow">→</div>
              <div className="situation-after">
                <div className="illustration-box">
                  <div className="hand-phone-illustration">
                    <div className="phone-outline"></div>
                    <div className="location-illustration">📍</div>
                    <div className="community-outfits">
                      <div className="community-outfit"></div>
                      <div className="community-outfit"></div>
                      <div className="community-outfit"></div>
                    </div>
                  </div>
                  <div className="organized-closet">
                    <div className="closet-item neat"></div>
                    <div className="closet-item neat"></div>
                    <div className="closet-item neat"></div>
                  </div>
                </div>
                <p className="situation-text">同じ地域・同じ予定の人のコーデを参考にできる</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 機能セクション */}
      <section className="features" id="features">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">アプリの特徴</h2>
            <p className="section-subtitle">FEATURES</p>
          </div>
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon-illustration">
                <div className="icon-weather">☀️🌧️⛅</div>
              </div>
              <h3 className="feature-title">コーデ予報</h3>
              <p className="feature-description">
                地域ごとの天気・気温に合ったコーデを毎日お届け
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-illustration">
                <div className="icon-outfit">👗👔</div>
              </div>
              <h3 className="feature-title">コーデ投稿・共有</h3>
              <p className="feature-description">
                今日のコーデを投稿して、同じ地域・同じ予定の人のコーデを参考にできます
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-illustration">
                <div className="icon-search">🔍</div>
              </div>
              <h3 className="feature-title">予定別検索</h3>
              <p className="feature-description">
                デート、運動、通学/通勤など、予定に合わせたコーデを簡単に検索できます
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-illustration">
                <div className="icon-community">👥</div>
              </div>
              <h3 className="feature-title">コミュニティ</h3>
              <p className="feature-description">
                同じ地域のユーザーとコーデを共有し、ファッションのアイデアを交換できます
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 使い方セクション */}
      <section className="how-it-works" id="how-it-works">
        <div className="container">
          <div className="section-header">
            <h2 className="section-title">使い方</h2>
            <p className="section-subtitle">HOW TO USE</p>
          </div>
          <div className="how-it-works-content">
            <div className="how-it-works-illustration">
              <div className="clothes-scattered">
                <div className="scattered-item item-1"></div>
                <div className="scattered-item item-2"></div>
                <div className="scattered-item item-3"></div>
                <div className="scattered-item item-4"></div>
                <div className="scattered-item item-5"></div>
              </div>
              <div className="registration-icons">
                <div className="reg-icon">📱</div>
                <div className="reg-icon">📷</div>
                <div className="reg-icon">🔍</div>
                <div className="reg-icon">📝</div>
                <div className="reg-icon">💾</div>
              </div>
              <div className="hand-phone-center">
                <div className="phone-outline-large"></div>
                <div className="app-screen-illustration">
                  <div className="app-grid">
                    <div className="app-grid-item"></div>
                    <div className="app-grid-item"></div>
                    <div className="app-grid-item"></div>
                    <div className="app-grid-item"></div>
                    <div className="app-grid-item"></div>
                    <div className="app-grid-item"></div>
                  </div>
                </div>
              </div>
            </div>
            <div className="how-it-works-text">
              <h3 className="how-it-works-title">持っている服を簡単登録</h3>
              <p className="how-it-works-description">
                5つの登録方法から手持ちのアイテムを登録
              </p>
              <ul className="how-it-works-list">
                <li>「ECの購入履歴から取り込む」</li>
                <li>「Webから探す」</li>
                <li>「似ているアイテムを選ぶ」</li>
                <li>「写真を撮る」</li>
                <li>「カメラロールから選ぶ」</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* CTAセクション */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">今すぐ始めませんか？</h2>
            <p className="cta-description">
              無料でアカウントを作成して、天気に合わせたおしゃれなコーデを見つけましょう。
            </p>
            <div className="cta-buttons">
              <button className="btn-primary-large" onClick={() => setSignupModalOpen(true)}>
                <span>無料で始める</span>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="9 18 15 12 9 6"></polyline>
                </svg>
              </button>
              <button className="btn-secondary-large" onClick={() => setLoginModalOpen(true)}>
                <span>ログイン</span>
              </button>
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
                <svg width="32" height="32" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="16" cy="16" r="16" fill="#FF6B9D"/>
                  <path d="M16 8L18 14L24 15L19 19L20 25L16 22L12 25L13 19L8 15L14 14L16 8Z" fill="white"/>
                </svg>
                <span className="logo-text">WeatherFashion</span>
              </div>
              <p className="footer-description">
                天気に合わせたおしゃれなコーデが見つかる
              </p>
            </div>
            <div className="footer-links">
              <div className="footer-column">
                <h4 className="footer-title">サービス</h4>
                <a href="#features" className="footer-link">機能</a>
                <a href="#how-it-works" className="footer-link">使い方</a>
              </div>
              <div className="footer-column">
                <h4 className="footer-title">サポート</h4>
                <a href="#" className="footer-link">よくある質問</a>
                <a href="#" className="footer-link">お問い合わせ</a>
              </div>
              <div className="footer-column">
                <h4 className="footer-title">法的事項</h4>
                <a href="#" className="footer-link">利用規約</a>
                <a href="#" className="footer-link">プライバシーポリシー</a>
              </div>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2024 WeatherFashion. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* ログインモーダル */}
      {loginModalOpen && (
        <div className="modal active">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setLoginModalOpen(false)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <h2 className="modal-title">ログイン</h2>
            <form className="modal-form" onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label">メールアドレス</label>
                <input type="email" className="form-input" placeholder="example@email.com" required />
              </div>
              <div className="form-group">
                <label className="form-label">パスワード</label>
                <input type="password" className="form-input" placeholder="パスワードを入力" required />
              </div>
              <button type="submit" className="btn-primary-full">ログイン</button>
            </form>
            <div className="modal-footer">
              <p>アカウントをお持ちでない方は <a href="#" onClick={(e) => { e.preventDefault(); setLoginModalOpen(false); setSignupModalOpen(true); }}>新規登録</a></p>
            </div>
          </div>
          <div className="modal-overlay" onClick={() => setLoginModalOpen(false)}></div>
        </div>
      )}

      {/* 新規登録モーダル */}
      {signupModalOpen && (
        <div className="modal active">
          <div className="modal-content">
            <button className="modal-close" onClick={() => setSignupModalOpen(false)}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
            <h2 className="modal-title">新規登録</h2>
            <form className="modal-form" onSubmit={handleSignup}>
              <div className="form-group">
                <label className="form-label">ユーザー名</label>
                <input type="text" className="form-input" placeholder="ユーザー名を入力" required />
              </div>
              <div className="form-group">
                <label className="form-label">メールアドレス</label>
                <input type="email" className="form-input" placeholder="example@email.com" required />
              </div>
              <div className="form-group">
                <label className="form-label">パスワード</label>
                <input type="password" className="form-input" placeholder="パスワードを入力" required />
              </div>
              <button type="submit" className="btn-primary-full">新規登録</button>
            </form>
            <div className="modal-footer">
              <p>既にアカウントをお持ちの方は <a href="#" onClick={(e) => { e.preventDefault(); setSignupModalOpen(false); setLoginModalOpen(true); }}>ログイン</a></p>
            </div>
          </div>
          <div className="modal-overlay" onClick={() => setSignupModalOpen(false)}></div>
        </div>
      )}
    </div>
  )
}

export default Landing

