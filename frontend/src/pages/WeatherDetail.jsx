import React, { useState, useEffect } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import { weatherService } from '../services/weatherService'
import { geocodeService } from '../services/geocodeService'
import { generateOutfitSets, getScenesForItem, SCENES } from '../utils/outfitGenerator'
import clothingService from '../services/clothingService'
import './WeatherDetail.css'

function WeatherDetail() {
  const location = useLocation()
  const navigate = useNavigate()
  const { lat, lon, locationName, role } = location.state || {}

  const [weather, setWeather] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [address, setAddress] = useState(
    locationName && !/^-?\d+/.test(locationName) ? locationName : '住所を取得中...'
  )
  const [selectedDateIndex, setSelectedDateIndex] = useState(0)
  const [clothingRecommendation, setClothingRecommendation] = useState(null)
  const [clothingLoading, setClothingLoading] = useState(false)
  const [clothingError, setClothingError] = useState(null)
  const [needsProfile, setNeedsProfile] = useState(false)
  const [selectedScene, setSelectedScene] = useState('すべて')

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
  const fetchClothingRecommendationForDate = async (selectedDateStr, srfData, mrfData) => {
    if (!selectedDateStr || !mrfData) return

    // その日の時間帯データを取得（srfがある場合）
    const dayData = srfData ? srfData.filter(item => item.date?.startsWith(selectedDateStr)) : []

    let clothingWeatherData = {}

    if (dayData.length > 0) {
      // srf（詳細データ）がある場合は統計を計算
      const temperatures = dayData.map(d => d.temp).filter(t => t != null)
      const maxTemp = Math.max(...temperatures)
      const minTemp = Math.min(...temperatures)
      const avgTemp = temperatures.reduce((sum, t) => sum + t, 0) / temperatures.length

      const humidities = dayData.map(d => d.rhum).filter(h => h != null)
      const avgHumidity = humidities.length > 0
        ? humidities.reduce((sum, h) => sum + h, 0) / humidities.length
        : null

      const windSpeeds = dayData.map(d => d.wndspd).filter(w => w != null)
      const avgWindSpeed = windSpeeds.length > 0
        ? windSpeeds.reduce((sum, w) => sum + w, 0) / windSpeeds.length
        : null

      const weatherCodes = dayData.map(d => d.wx).filter(w => w != null)
      const weatherCodeCount = {}
      weatherCodes.forEach(code => {
        weatherCodeCount[code] = (weatherCodeCount[code] || 0) + 1
      })
      const dominantWeatherCode = Object.keys(weatherCodeCount).reduce((a, b) =>
        weatherCodeCount[a] > weatherCodeCount[b] ? a : b, weatherCodes[0]
      )

      const precipProbs = dayData.map(d => calculatePrecipitationProb(d, mrfData))
      const maxPrecipProb = precipProbs.length > 0 ? Math.max(...precipProbs) : null

      clothingWeatherData = {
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
    } else {
      // srfがない場合、mrf（日別要約）を使用
      clothingWeatherData = {
        temperature: (mrfData.maxtemp + mrfData.mintemp) / 2,
        maxTemperature: mrfData.maxtemp,
        minTemperature: mrfData.mintemp,
        humidity: 60, // デフォルト
        windSpeed: 3.0, // デフォルト
        weatherCondition: determineWeatherCondition(mrfData.wx),
        precipProbability: mrfData.pop,
        uvIndex: null,
        dateTime: mrfData.date
      }
    }

    console.log('服装提案リクエストデータ:', clothingWeatherData)

    setClothingLoading(true)
    setClothingError(null)

    const result = await clothingService.getClothingRecommendationByWeather(clothingWeatherData, selectedScene)

    if (result.success) {
      setClothingRecommendation(result.data)
    } else {
      setClothingError(result.error)
      setNeedsProfile(result.needsProfile || false)
    }
    setClothingLoading(false)
  }

  // 天気データから降水確率を計算 (srfにpopがないため、wxとprec、mrfのpopから推定)
  const calculatePrecipitationProb = (data, mrfData) => {
    if (!data) return 0;

    // APIから有効な値が来ている場合は優先して使用
    if (data.pop !== undefined && data.pop !== -99 && data.pop !== null) {
      return data.pop;
    }

    // 中期予報(mrf)の当日の降水確率を取得（ベース値として使用）
    const dailyBasePop = (mrfData && mrfData.pop !== undefined && mrfData.pop !== -99) ? mrfData.pop : 0;

    const prec = data.prec || 0;
    const wx = parseInt(data.wx) || 100;

    // 1. 降水がある時間帯（0.1mm以上）は、確実に雨/雪なので高い確率に固定
    if (prec > 0) {
      // 一般的な天気予報の表示に合わせ、10%刻み（90%または100%）に調整します
      return prec >= 1.0 ? 100 : 90;
    }

    // 2. 予報コード(wx)から判定
    const isRain = [102, 106, 202, 203, 206, 207, 208, 300, 301, 302, 303, 308, 309, 310, 311].includes(wx);
    const isSnow = [103, 104, 105, 107, 108, 204, 205, 209, 210, 211, 400, 401, 402, 403, 405, 406, 407, 408, 409].includes(wx);

    if (isRain || isSnow) {
      return Math.max(dailyBasePop, 70);
    }

    if ([101, 200, 201].includes(wx) || (wx >= 200 && wx < 300)) {
      return dailyBasePop;
    }

    if (wx === 100) return 0;
    return Math.min(dailyBasePop, 10);
  }

  // 天気コードから天候状態を判定
  const determineWeatherCondition = (wx) => {
    if (!wx) return 'unknown'
    const code = parseInt(wx)
    const isRain = [102, 106, 202, 203, 206, 207, 208, 300, 301, 302, 303, 308, 309, 310, 311].includes(code);
    const isSnow = [103, 104, 105, 107, 108, 204, 205, 209, 210, 211, 400, 401, 402, 403, 405, 406, 407, 408, 409].includes(code);

    if (isRain) return 'rain';
    if (isSnow) return 'snow';
    if (code === 100) return 'clear';
    if (code >= 101 && code < 300) return 'cloudy';
    return 'unknown'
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

    if (selectedDateStr && (srfData.length > 0 || selectedDayData)) {
      fetchClothingRecommendationForDate(selectedDateStr, srfData, selectedDayData)
    }
  }, [weather, selectedDateIndex, selectedScene])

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

  if (!wxData || weeklyForecast.length === 0) {
    return (
      <div className="weather-detail">
        <Header />
        <div className="error-container">
          <p>天気データが見つかりません</p>
          <button onClick={() => navigate('/home')}>ホームに戻る</button>
        </div>
      </div>
    )
  }

  const selectedDayData = weeklyForecast[selectedDateIndex] || weeklyForecast[0]

  // 選択された日付のsrfデータを取得
  const selectedDateStr = selectedDayData?.date?.split(/[ T]/)[0] || ''
  const dayDataFiltered = (wxData?.srf || []).filter(item => item.date && item.date.startsWith(selectedDateStr))

  const currentData = dayDataFiltered.find(item => {
    if (!item.date) return false
    const parts = item.date.split(/[ T]/)
    if (parts.length < 2) return false
    const hour = parseInt(parts[1].split(':')[0])
    return hour === new Date().getHours()
  }) || dayDataFiltered[0] || wxData?.srf?.[0]

  const todaySummary = selectedDayData

  if (!currentData || !todaySummary) {
    return (
      <div className="weather-detail">
        <Header />
        <div className="error-container">
          <p>詳細な天気データが不完全です</p>
          <button onClick={() => navigate('/home')}>ホームに戻る</button>
        </div>
      </div>
    )
  }

  // 統計値の計算（選択された日の平均値など）
  const getDayStats = () => {
    if (!dayDataFiltered || dayDataFiltered.length === 0) return { humidity: null, windSpeed: null }

    const validHumidities = dayDataFiltered.map(d => d.rhum).filter(h => h != null)
    const avgHum = validHumidities.length > 0
      ? Math.round(validHumidities.reduce((a, b) => a + b, 0) / validHumidities.length)
      : null

    const validWindSpeeds = dayDataFiltered.map(d => d.wndspd).filter(w => w != null)
    const avgWind = validWindSpeeds.length > 0
      ? (validWindSpeeds.reduce((a, b) => a + b, 0) / validWindSpeeds.length).toFixed(1)
      : null

    return { humidity: avgHum, windSpeed: avgWind }
  }

  const dayStats = getDayStats()

  // 天気コードから天気説明を取得
  const getWeatherDescription = (wxCode) => {
    const descriptions = {
      100: '晴れ', 101: 'くもり', 102: '雨', 103: '雪', 104: 'みぞれ', 105: 'あられ',
      106: '雨', 107: 'みぞれ', 108: '雪',
      200: '晴時々くもり', 201: 'くもり時々晴', 202: 'くもり一時雨', 203: '雨一時くもり',
      204: 'くもり一時雪', 205: '雪一時くもり', 206: '雨時々くもり', 207: 'くもり時々雨',
      208: '雨時々晴', 209: '雪時々くもり', 210: 'くもり時々雪', 211: '雪時々晴'
    };
    if (descriptions[wxCode]) return descriptions[wxCode];
    if (wxCode >= 300 && wxCode < 400) return '雨';
    if (wxCode >= 400 && wxCode < 500) return '雪';
    return '晴れ';
  }

  // 天気コードから絵文字を取得
  const getWeatherEmoji = (wxCode) => {
    const emojis = {
      100: '☀️', 101: '⛅', 102: '🌧️', 103: '❄️', 104: '🌨️', 105: '🌨️',
      200: '🌤️', 201: '⛅', 202: '🌦️', 203: '🌧️', 204: '🌨️', 205: '❄️'
    };
    if (emojis[wxCode]) return emojis[wxCode];
    if (wxCode >= 300 && wxCode < 400) return '🌧️';
    if (wxCode >= 400 && wxCode < 500) return '❄️';
    return '☀️';
  }

  // 時間ごとの天気データを準備
  const hourlyData = Array.from({ length: 24 }, (_, i) => {
    const targetHour = i
    // 選択された日付（selectedDateStr）かつ 対象時間（targetHour）のデータをsrfから探す
    const targetData = wxData?.srf?.find(item => {
      if (!item.date) return false
      const itemDate = new Date(item.date)
      const itemHour = itemDate.getHours()
      return item.date.startsWith(selectedDateStr) && itemHour === targetHour
    })

    if (targetData) {
      return {
        hour: `${targetHour}:00`,
        temp: Math.round(targetData.temp),
        condition: getWeatherDescription(targetData.wx),
        icon: getWeatherEmoji(targetData.wx),
        precipitation: calculatePrecipitationProb(targetData, todaySummary)
      }
    } else {
      const isDaytime = i >= 6 && i <= 18;
      return {
        hour: `${i}:00`,
        temp: Math.round(todaySummary.maxtemp - Math.abs(i - 14) * 0.5),
        condition: isDaytime ? '晴れ' : '夜',
        icon: isDaytime ? '☀️' : '🌙',
        precipitation: todaySummary.pop || 0
      }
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

    if (dayDataFiltered.length === 0) {
      return todaySummary.wx
    }

    // 天気コードの出現頻度をカウント
    const wxCount = {}
    dayDataFiltered.forEach(item => {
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

  // 住所から日本と郵便番号を削除し、順番を逆にして「都道府県、市区町村、町名」の形式に整形
  const formatLocationName = (addr, name) => {
    // 共通のクリーンアップ処理
    const clean = (str) => {
      if (!str || str === '読み込み中...' || str === '住所を取得中...') return str;
      
      // 全角カンマを半角に変換し、分割
      const parts = str.replace(/、/g, ',').split(',').map(p => p.trim()).filter(p => p);
      
      // 不要な要素（日本、郵便番号）を除去
      const filteredParts = parts.filter(p => {
        if (p === '日本' || p === 'Japan') return false;
        if (/^\d{3}-?\d{4}$/.test(p)) return false; // 郵便番号
        return true;
      });

      if (filteredParts.length === 0) return str;
      if (filteredParts.length === 1) return filteredParts[0];

      // Nominatimは詳細->広域の順なので、日本式（広域->詳細）にするために逆順にする
      const reversed = [...filteredParts].reverse();
      
      // 「都道府県、市区町村、町名」の最大3つに絞る
      if (reversed.length <= 3) {
        return reversed.join(', ');
      } else {
        // 最初（都道府県）、2番目（市区町村）、最後（最も具体的な地点名）を表示
        return `${reversed[0]}, ${reversed[1]}, ${reversed[reversed.length - 1]}`;
      }
    };

    // 登録名（name）が座標でない有効な名前なら、それを最優先でクリーンアップ
    if (name && !/^-?\d+/.test(name)) {
      const cleanedName = clean(name);
      if (cleanedName) return cleanedName;
    }

    // 次に住所（addr）をクリーンアップ
    if (addr && addr !== '読み込み中...' && addr !== '住所を取得中...') {
      return clean(addr);
    }

    return name || addr || '天気詳細';
  };

  const displayWeather = getMostFrequentWeather()

  return (
    <div className="weather-detail">
      <Header />

      <div className="detail-container">
        <div className="detail-header">
          <button className="back-button" onClick={() => navigate('/home')}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7" />
            </svg>
          </button>
          <div className="location-info">
            <div className="location-name-container">
              {getRoleLabel(role) && <span className="location-label">{getRoleLabel(role)}</span>}
              <h1>{formatLocationName(address, locationName)}</h1>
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
                <span className="detail-value">
                  {selectedDateIndex === 0
                    ? calculatePrecipitationProb(currentData, todaySummary)
                    : calculatePrecipitationProb({ pop: todaySummary.pop }, todaySummary)}%
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">湿度</span>
                <span className="detail-value">
                  {selectedDateIndex === 0
                    ? (currentData?.rhum != null ? `${currentData.rhum}%` : '---')
                    : (dayStats.humidity != null ? `${dayStats.humidity}%` : '---')}
                </span>
              </div>
              <div className="detail-item">
                <span className="detail-label">風速</span>
                <span className="detail-value">
                  {selectedDateIndex === 0
                    ? (currentData?.wndspd != null ? `${currentData.wndspd}m/s` : '---')
                    : (dayStats.windSpeed != null ? `${dayStats.windSpeed}m/s` : '---')}
                </span>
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
          <div className="section-header-with-note">
            <h2>24時間予報</h2>
            {dayDataFiltered.length === 0 && (
              <span className="forecast-note">※4日後以降は日別データからの推定値です</span>
            )}
          </div>
          <div className="hourly-scroll-container">
            {hourlyData.map((data, index) => (
              <div key={index} className="hourly-item">
                <div className="hourly-time">{data.hour}</div>
                <div className="hourly-icon">
                  {data.icon}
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

            {/* シーン選択ボタン (ここに移動) */}
            <div className="scene-selector" style={{ marginBottom: '20px' }}>
              {SCENES.map(scene => (
                <button
                  key={scene}
                  className={`scene-btn ${selectedScene === scene ? 'active' : ''}`}
                  onClick={() => setSelectedScene(scene)}
                >
                  {scene}
                </button>
              ))}
            </div>

            {/* 一言メッセージ */}
            {clothingRecommendation.message && (
              <div className="clothing-advice-message">
                <div className="advice-icon">💡</div>
                <div className="advice-text">{clothingRecommendation.message}</div>
              </div>
            )}

            <div className="recommendation-confidence">
              <span className="stars">
                {'★'.repeat(clothingService.getStarRating(clothingRecommendation.confidenceScore))}
                {'☆'.repeat(5 - clothingService.getStarRating(clothingRecommendation.confidenceScore))}
              </span>
              <span className="confidence-label">信頼度</span>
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

            {/* クローゼットからの提案 (「すべて」の場合のみ表示) */}
            {selectedScene === 'すべて' && (
              <div className="closet-recommendations">
                <h3><span>🧥</span> あなたのクローゼットからのおすすめコーデ</h3>

                {(() => {
                  const allItems = clothingRecommendation.closetRecommendations;
                  let items = allItems;

                  // Filter by scene (redundant now if we only show for 'All', but safe to keep or simplify)
                  // If we only show for 'All', we don't need to filter by scene anymore inside here, 
                  // BUT the user might mean "When 'All' is selected, show everything".
                  // Actually, 'All' scene usually means showing all appropriate items.
                  // I'll keep the logic simple: Just hide the whole block if not 'すべて'.

                  if (!items || items.length === 0) {
                    return (
                      <div className="no-closet-items">
                        <p>ピッタリの服が見つかりませんでした。</p>
                        <button className="go-to-closet-btn" onClick={() => navigate('/closet')}>
                          クローゼットへ服を登録する
                        </button>
                      </div>
                    );
                  }

                  // Generate sets
                  const sets = generateOutfitSets(items, 3);

                  if (sets.length === 0) {
                    // Fallback to existing list view
                    const grouped = items.reduce((acc, item) => {
                      const cat = item.category || 'その他';
                      if (!acc[cat]) acc[cat] = [];
                      acc[cat].push(item);
                      return acc;
                    }, {});
                    const order = ["アウター", "トップス", "ボトムス", "ワンピース", "小物", "その他"];
                    return (
                      <div className="closet-groups-wrapper">
                        {order.filter(cat => grouped[cat]).map(category => (
                          <div key={category} className="closet-category-group">
                            <div className="closet-category-header">
                              <span className="category-label">{category}</span>
                              <div className="category-line"></div>
                            </div>
                            <div className="closet-items-list">
                              {grouped[category].map((item, idx) => (
                                <React.Fragment key={item.id}>
                                  {idx > 0 && <div className="closet-item-separator">or</div>}
                                  <div className="closet-item-card">
                                    <div
                                      className="closet-item-image"
                                      style={item.imageUrl ? { backgroundImage: `url(${item.imageUrl})` } : {}}
                                    >
                                      {!item.imageUrl && '👕'}
                                    </div>
                                    <div className="closet-item-info">
                                      <p className="closet-item-type">{item.type}</p>
                                      <div className="closet-item-meta">
                                        <span className="closet-item-size">{item.size}</span>
                                      </div>
                                    </div>
                                  </div>
                                </React.Fragment>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    );
                  }

                  // Display sets as cards
                  return (
                    <div className="outfit-sets-container">
                      {sets.map((set, index) => (
                        <div key={index} className="outfit-set-card">
                          <div className="outfit-set-header">
                            <span className="set-label">コーデ {index + 1}</span>
                          </div>
                          <div className="outfit-set-items">
                            {set.map((item) => (
                              <div key={item.id} className="outfit-set-item">
                                <div
                                  className="outfit-set-img-wrapper"
                                  style={item.imageUrl ? { backgroundImage: `url(${item.imageUrl})` } : {}}
                                >
                                  {!item.imageUrl && <span>Img</span>}
                                </div>
                                <span className="outfit-set-label">{item.type}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  )
}

export default WeatherDetail