import './WeatherCard.css'

function WeatherCard() {
  return (
    <section className="weather-card">
      <div className="weather-content">
        <div className="weather-location">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
            <circle cx="12" cy="10" r="3"></circle>
          </svg>
          <span>東京都渋谷区</span>
        </div>
        <div className="weather-main">
          <div className="weather-icon">
            <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"></path>
              <circle cx="12" cy="12" r="4"></circle>
            </svg>
          </div>
          <div className="weather-info">
            <div className="weather-temp">22°C</div>
            <div className="weather-desc">晴れ</div>
            <div className="weather-details">
              <span>降水確率: 10%</span>
              <span>湿度: 65%</span>
            </div>
          </div>
        </div>
        <div className="weather-indices">
          <div className="index-item">
            <span className="index-label">コート指数</span>
            <div className="index-bar">
              <div className="index-fill" style={{ width: '30%' }}></div>
            </div>
          </div>
          <div className="index-item">
            <span className="index-label">カサ指数</span>
            <div className="index-bar">
              <div className="index-fill" style={{ width: '10%' }}></div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default WeatherCard

