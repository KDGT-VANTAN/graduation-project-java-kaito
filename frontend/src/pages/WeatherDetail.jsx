import { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { weatherService } from '../services/weatherService'
import { geocodeService } from '../services/geocodeService'
import clothingService from '../services/clothingService'
import './WeatherDetail.css'

function WeatherDetail() {
  const location = useLocation()
  const navigate = useNavigate()
  const { lat, lon, locationName, role } = location.state || {}

  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [address, setAddress] = useState(locationName || '読み込み中...')
  const [selectedDateIndex, setSelectedDateIndex] = useState(0)
  const [clothingRecommendation, setClothingRecommendation] = useState(null)
  const [clothingLoading, setClothingLoading] = useState(false)
  const [clothingError, setClothingError] = useState(null)
  const [needsProfile, setNeedsProfile] = useState(false)

  // roleからラベルを取得
  const getRoleLabel = (role) => {
    switch (role) {
      case 'gps': return '現在地';
      case 'home': return '自宅';
      case 'fav': return 'お気に入り地点';
      default: return null;
    }
  };

  // 服装提案を取得する関数
  const fetchClothingRecommendationForDate = async (selectedDateStr, srfData) => {
    if (!selectedDateStr || !srfData || srfData.length === 0) return
    
    // その日の全ての時間帯データを取得
    const dayData = srfData.filter(item => item.date?.startsWith(selectedDateStr))
    
    if (dayData.length === 0) {
      console.warn('選択された日付のデータが見つかりません')
      return
    }
    
    console.log(`${selectedDateStr}の全データ:`, dayData)
    
    // 気温の統計を計算
    const temperatures = dayData.map(d => d.temp).filter(t => t != null)
    const maxTemp = Math.max(...temperatures)
    const minTemp = Math.min(...temperatures)
    const avgTemp = temperatures.reduce((sum, t) => sum + t, 0) / temperatures.length
    
    // 湿度・風速の平均
    const humidities = dayData.map(d => d.rhum).filter(h => h != null)
    const avgHumidity = humidities.length > 0 
      ? humidities.reduce((sum, h) => sum + h, 0) / humidities.length 
      : null
    
    const windSpeeds = dayData.map(d => d.wndspd).filter(w => w != null)
    const avgWindSpeed = windSpeeds.length > 0
      ? windSpeeds.reduce((sum, w) => sum + w, 0) / windSpeeds.length
      : null
    
    // 最も多い天気状態を判定
    const weatherCodes = dayData.map(d => d.wx).filter(w => w != null)
    const weatherCodeCount = {}
    weatherCodes.forEach(code => {
      weatherCodeCount[code] = (weatherCodeCount[code] || 0) + 1
    })
    const dominantWeatherCode = Object.keys(weatherCodeCount).reduce((a, b) => 
      weatherCodeCount[a] > weatherCodeCount[b] ? a : b, weatherCodes[0]
    )
    
    // 降水確率の最大値
    const precipProbs = dayData.map(d => d.pop).filter(p => p != null)
    const maxPrecipProb = precipProbs.length > 0 ? Math.max(...precipProbs) : null
    
    console.log('気温統計:', { maxTemp, minTemp, avgTemp })
    
    setClothingLoading(true)
    setClothingError(null)
    
    // WeatherDataオブジェクトを作成（平均気温を使用）
    const clothingWeatherData = {
      temperature: avgTemp,
      maxTemperature: maxTemp,
      minTemperature: minTemp,
      humidity: avgHumidity,
      windSpeed: avgWindSpeed,
      weatherCondition: determineWeatherCondition(parseInt(dominantWeatherCode)),
      precipProbability: maxPrecipProb,
      uvIndex: null,
      dateTime: dayData[0].date
    }
    
    console.log('服装提案リクエストデータ:', clothingWeatherData)
    
    const result = await clothingService.getClothingRecommendationByWeather(clothingWeatherData)
    console.log('服装提案取得結果:', result)
    
    if (result.success) {
      setClothingRecommendation(result.data)
    } else {
      setClothingError(result.error)
      setNeedsProfile(result.needsProfile || false)
    }
    setClothingLoading(false)
  }

  // 天気コードから天候状態を判定
  const determineWeatherCondition = (wx) => {
    if (!wx) return 'unknown'
    switch (wx) {
      case 1: return 'clear'
      case 2: return 'cloudy'
      case 3: return 'rain'
      case 4: return 'snow'
      default: return 'unknown'
    }
  }

  useEffect(() => {
    if (!lat || !lon) {
      navigate('/home')
      return
    }

    // 住所を取得
    const getAddress = async () => {
      const addr = await geocodeService.reverseGeocode(lat, lon)
      setAddress(addr)
    }
    getAddress()

    const fetchWeather = async () => {
      try {
        setLoading(true)
        const data = await weatherService.getWeather(lat, lon)
        setWeather(data)
      } catch (err) {
        console.error('Weather fetch error:', err)
        setError('天気情報を取得できませんでした')
      } finally {
        setLoading(false)
      }
    }

    fetchWeather()
  }, [lat, lon, navigate])

  // 天気データが取得できたら、選択された日付の服装提案を取得
  useEffect(() => {
    if (!weather) return
    
    const wxData = weather.wxdata?.[0]
    const weeklyForecast = wxData?.mrf || []
    const selectedDayData = weeklyForecast[selectedDateIndex]
    const selectedDateStr = selectedDayData?.date?.split('T')[0]
    const srfData = wxData?.srf || []
    
    console.log('=== 服装提案取得開始 ===')
    console.log('selectedDateIndex:', selectedDateIndex)
    console.log('selectedDayData:', selectedDayData)
    console.log('selectedDateStr:', selectedDateStr)
    console.log('srfData件数:', srfData.length)
    console.log('srfData:', srfData)
    
    if (selectedDateStr && srfData.length > 0) {
      fetchClothingRecommendationForDate(selectedDateStr, srfData)
    }
  }, [weather, selectedDateIndex])

  if (loading) {
    return (
      <div className="weather-detail">
        <Header />
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>天気情報を読み込み中...</p>
        </div>
      </div>
    )
  }

  if (error || !weather) {
    return (
      <div className="weather-detail">
        <Header />
        <div className="error-container">
          <p>{error || 'データが見つかりません'}</p>
          <button onClick={() => navigate('/home')}>ホームに戻る</button>
        </div>
      </div>
    )
  }

  // APIレスポンスからデータを取得
  const wxData = weather.wxdata?.[0]
  const weeklyForecast = wxData?.mrf || []
  const selectedDayData = weeklyForecast[selectedDateIndex]
  
  // 選択された日付のsrfデータを取得
  const selectedDateStr = selectedDayData?.date?.split('T')[0]
  const currentData = wxData?.srf?.find(item => item.date?.startsWith(selectedDateStr)) || wxData?.srf?.[0]
  const todaySummary = selectedDayData || wxData?.mrf?.[0]
  
  if (!wxData || !currentData || !todaySummary) {
    return (
      <div className="weather-detail">
        <Header />
        <div className="error-container">
          <p>天気データが不完全です</p>
          <button onClick={() => navigate('/home')}>ホームに戻る</button>
        </div>
      </div>
    )
  }

  // 天気コードから天気説明を取得
  const getWeatherDescription = (wxCode) => {
    const descriptions = {
      100: '晴れ',
      101: 'くもり',
      102: '雨',
      103: '雪',
      104: 'みぞれ',
      105: 'あられ',
      200: '晴時々くもり',
      201: 'くもり時々晴',
      202: 'くもり一時雨',
      203: '雨一時くもり',
    }
    return descriptions[wxCode] || '晴れ'
  }

  // 天気コードから絵文字を取得
  const getWeatherEmoji = (wxCode) => {
    const emojis = {
      100: '☀️',
      101: '⛅',
      102: '🌧️',
      103: '❄️',
      104: '🌨️',
      105: '🌨️',
      200: '🌤️',
      201: '⛅',
      202: '🌦️',
      203: '🌧️',
    }
    return emojis[wxCode] || '☀️'
  }

  // 時間ごとの天気データを準備
  const hourlyData = Array.from({ length: 24 }, (_, i) => {
    const hour = i
    const temp = currentData.temp + Math.sin(i / 3) * 5
    return {
      hour: `${hour}:00`,
      temp: Math.round(temp),
      condition: i >= 6 && i <= 18 ? '晴れ' : '夜',
      precipitation: Math.max(0, Math.round(Math.random() * 30))
    }
  })

  // 曜日を取得
  const getDayOfWeek = (dateStr) => {
    const days = ['日', '月', '火', '水', '木', '金', '土']
    const date = new Date(dateStr)
    return days[date.getDay()]
  }

  // 選択された日付のsrfデータから最も多い天気コードを取得
  const getMostFrequentWeather = () => {
    if (selectedDateIndex === 0 || !selectedDateStr || !wxData?.srf) {
      return currentData.wx
    }
    
    const dayData = wxData.srf.filter(item => item.date?.startsWith(selectedDateStr))
    if (dayData.length === 0) {
      return todaySummary.wx
    }
    
    // 天気コードの出現頻度をカウント
    const wxCount = {}
    dayData.forEach(item => {
      if (item.wx) {
        wxCount[item.wx] = (wxCount[item.wx] || 0) + 1
      }
    })
    
    // 最も多い天気コードを取得
    let maxCount = 0
    let mostFrequentWx = todaySummary.wx
    for (const [wx, count] of Object.entries(wxCount)) {
      if (count > maxCount) {
        maxCount = count
        mostFrequentWx = parseInt(wx)
      }
    }
    
    return mostFrequentWx
  }

  const displayWeather = getMostFrequentWeather()

  return (
    <div className="weather-detail">
      <Header />
      
      <div className="detail-container">
        <div className="detail-header">
          <button className="back-button" onClick={() => navigate('/home')}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
          </button>
          <div className="location-info">
            <div className="location-name-container">
              {getRoleLabel(role) && <span className="location-label">{getRoleLabel(role)}</span>}
              <h1>{address || '天気詳細'}{locationName && role !== 'gps' && ` (${locationName})`}</h1>
            </div>
            <p className="coordinates">緯度: {lat?.toFixed(4)}, 経度: {lon?.toFixed(4)}</p>
          </div>
        </div>

        {/* 日付選択セクション */}
        <div className="date-selector-section">
          <div className="selected-date-display">
            <span className="date-label">
              {selectedDateIndex === 0 ? '今日' : selectedDateIndex === 1 ? '明日' : `${new Date(selectedDayData.date).getMonth() + 1}月${new Date(selectedDayData.date).getDate()}日`}
            </span>
            <span className="day-label">({getDayOfWeek(selectedDayData.date)})</span>
          </div>
          <div className="date-buttons">
            {weeklyForecast.slice(0, 7).map((day, index) => (
              <button
                key={index}
                className={`date-button ${selectedDateIndex === index ? 'active' : ''}`}
                onClick={() => setSelectedDateIndex(index)}
              >
                <div className="date-button-label">
                  {index === 0 ? '今日' : index === 1 ? '明日' : `${new Date(day.date).getDate()}日`}
                </div>
                <div className="date-button-day">({getDayOfWeek(day.date)})</div>
              </button>
            ))}
          </div>
        </div>

        {/* 現在の天気 */}
        <div className="current-weather-section">
          <div className="current-weather-card">
            <div className="weather-emoji-large">{getWeatherEmoji(displayWeather)}</div>
            <div className="current-temp-large">
              {selectedDateIndex === 0 
                ? `${Math.round(currentData.temp)}°C`
                : `${Math.round((todaySummary.maxtemp + todaySummary.mintemp) / 2)}°C`
              }
            </div>
            <div className="current-condition">{getWeatherDescription(displayWeather)}</div>
            <div className="current-details-grid">
              <div className="detail-item">
                <span className="detail-label">降水確率</span>
                <span className="detail-value">{selectedDateIndex === 0 ? (currentData.pop || 0) : todaySummary.pop}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">湿度</span>
                <span className="detail-value">{selectedDateIndex === 0 ? currentData.rhum : '-'}%</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">風速</span>
                <span className="detail-value">{selectedDateIndex === 0 ? currentData.wndspd : '-'}m/s</span>
              </div>
              <div className="detail-item">
                <span className="detail-label">最高/最低</span>
                <span className="detail-value">{todaySummary.maxtemp}° / {todaySummary.mintemp}°</span>
              </div>
            </div>
          </div>
        </div>

        {/* 24時間予報 */}
        <div className="hourly-forecast-section">
          <h2>24時間予報</h2>
          <div className="hourly-scroll-container">
            {hourlyData.map((data, index) => (
              <div key={index} className="hourly-item">
                <div className="hourly-time">{data.hour}</div>
                <div className="hourly-icon">
                  {data.condition === '晴れ' ? '☀️' : '🌙'}
                </div>
                <div className="hourly-temp">{data.temp}°</div>
                <div className="hourly-precip">{data.precipitation}%</div>
              </div>
            ))}
          </div>
        </div>

        {/* 気温グラフ */}
        <div className="temperature-chart-section">
          <h2>気温の推移</h2>
          <div className="chart-container">
            <svg className="temp-chart" viewBox="0 0 800 210">
              {/* グリッドライン */}
              <line x1="50" y1="10" x2="750" y2="10" stroke="#e0e0e0" strokeWidth="1" />
              <line x1="50" y1="50" x2="750" y2="50" stroke="#e0e0e0" strokeWidth="1" />
              <line x1="50" y1="90" x2="750" y2="90" stroke="#e0e0e0" strokeWidth="1" />
              {/* 0°基準線（強調） */}
              <line x1="50" y1="130" x2="750" y2="130" stroke="#FF6B9D" strokeWidth="2" strokeDasharray="4,4" />
              <line x1="50" y1="170" x2="750" y2="170" stroke="#e0e0e0" strokeWidth="1" />
              
              {/* 温度ライン */}
              <polyline
                points={hourlyData.map((d, i) => {
                  const x = 50 + (i * 700 / 23)
                  const y = 170 - ((d.temp - (-10)) * 160 / 40)
                  return `${x},${y}`
                }).join(' ')}
                fill="none"
                stroke="#FF6B9D"
                strokeWidth="3"
              />
              
              {/* 温度ポイント */}
              {hourlyData.map((d, i) => {
                const x = 50 + (i * 700 / 23)
                const y = 170 - ((d.temp - (-10)) * 160 / 40)
                return (
                  <g key={i}>
                    <circle cx={x} cy={y} r="4" fill="#FF6B9D" />
                    {i % 3 === 0 && (
                      <text x={x} y="190" textAnchor="middle" fontSize="12" fill="#666">
                        {i}時
                      </text>
                    )}
                  </g>
                )
              })}
              
              {/* Y軸ラベル */}
              <text x="40" y="15" textAnchor="end" fontSize="12" fill="#666">30°</text>
              <text x="40" y="55" textAnchor="end" fontSize="12" fill="#666">20°</text>
              <text x="40" y="95" textAnchor="end" fontSize="12" fill="#666">10°</text>
              <text x="40" y="135" textAnchor="end" fontSize="12" fill="#666">0°</text>
              <text x="40" y="175" textAnchor="end" fontSize="12" fill="#666">-10°</text>
            </svg>
          </div>
        </div>

        {/* 降水確率グラフ */}
        <div className="precipitation-chart-section">
          <h2>降水確率</h2>
          <div className="precip-bars">
            {hourlyData.map((d, i) => (
              <div key={i} className="precip-bar-item">
                <div className="precip-value">{d.precipitation}%</div>
                <div className="precip-bar-container">
                  <div 
                    className="precip-bar-fill" 
                    style={{ height: `${d.precipitation}%` }}
                  ></div>
                </div>
                <div className="precip-label">
                  {i % 3 === 0 ? `${i}時` : ''}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 服装提案セクション */}
        {clothingLoading ? (
          <div className="clothing-recommendation-section loading">
            <h2>おすすめの服装</h2>
            <div className="loading-spinner"></div>
          </div>
        ) : clothingError ? (
          <div className="clothing-recommendation-section error">
            <h2>おすすめの服装</h2>
            <div className="error-message">
              <p>{clothingError}</p>
              {needsProfile && (
                <button 
                  className="profile-button"
                  onClick={() => navigate('/account')}
                >
                  プロフィール設定へ
                </button>
              )}
            </div>
          </div>
        ) : clothingRecommendation ? (
          <div className="clothing-recommendation-section">
            <h2>おすすめの服装</h2>
            
            <div className="recommendation-confidence">
              <span className="stars">
                {'★'.repeat(clothingService.getStarRating(clothingRecommendation.confidenceScore))}
                {'☆'.repeat(5 - clothingService.getStarRating(clothingRecommendation.confidenceScore))}
              </span>
              <span className="confidence-message">{clothingRecommendation.message}</span>
            </div>

            <div className="temp-comparison">
              <div className="temp-item">
                <span className="temp-label">実際の気温</span>
                <span className="temp-value">{clothingRecommendation.actualTemperature.toFixed(1)}℃</span>
              </div>
              <div className="temp-item apparent">
                <span className="temp-label">体感温度</span>
                <span className="temp-value">{clothingRecommendation.apparentTemperature.toFixed(1)}℃</span>
              </div>
            </div>
            <p className="temp-note">
              {clothingService.getTemperatureDifference(
                clothingRecommendation.actualTemperature, 
                clothingRecommendation.apparentTemperature
              )}
            </p>

            <div className="clothing-category">
              <h3>{clothingRecommendation.clothing.category}</h3>
              
              <div className="clothing-items">
                {clothingRecommendation.clothing.outer && (
                  <div className="item-row">
                    <span className="item-icon">🧥</span>
                    <div>
                      <div className="item-label">アウター</div>
                      <div className="item-value">{clothingRecommendation.clothing.outer}</div>
                    </div>
                  </div>
                )}
                {clothingRecommendation.clothing.top && (
                  <div className="item-row">
                    <span className="item-icon">👕</span>
                    <div>
                      <div className="item-label">トップス</div>
                      <div className="item-value">{clothingRecommendation.clothing.top}</div>
                    </div>
                  </div>
                )}
                {clothingRecommendation.clothing.bottom && (
                  <div className="item-row">
                    <span className="item-icon">👖</span>
                    <div>
                      <div className="item-label">ボトムス</div>
                      <div className="item-value">{clothingRecommendation.clothing.bottom}</div>
                    </div>
                  </div>
                )}
                {clothingRecommendation.clothing.accessories && clothingRecommendation.clothing.accessories !== '不要' && (
                  <div className="item-row">
                    <span className="item-icon">🧤</span>
                    <div>
                      <div className="item-label">小物</div>
                      <div className="item-value">{clothingRecommendation.clothing.accessories}</div>
                    </div>
                  </div>
                )}
              </div>

              {clothingRecommendation.clothing.layers && clothingRecommendation.clothing.layers.length > 0 && (
                <div className="layering-tips">
                  <h4>💡 重ね着のポイント</h4>
                  <ul>
                    {clothingRecommendation.clothing.layers.map((layer, index) => (
                      <li key={index}>{layer}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {clothingRecommendation.additionalItems && clothingRecommendation.additionalItems.length > 0 && (
              <div className="additional-items">
                <h4>🌦️ 天候に応じた持ち物</h4>
                <ul>
                  {clothingRecommendation.additionalItems.map((item, index) => (
                    <li key={index}>{item}</li>
                  ))}
                </ul>
              </div>
            )}

            {clothingRecommendation.warnings && clothingRecommendation.warnings.length > 0 && (
              <div className="warnings">
                <h4>⚠️ 注意事項</h4>
                <ul>
                  {clothingRecommendation.warnings.map((warning, index) => (
                    <li key={index}>{warning}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default WeatherDetail
