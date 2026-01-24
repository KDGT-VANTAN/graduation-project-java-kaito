import React, { useState, useEffect } from 'react'
import './ClothingRecommendation.css'
import clothingService from '../services/clothingService'
import locationService from '../services/locationService'

/**
 * 服装提案コンポーネント
 */
const ClothingRecommendation = () => {
  const [recommendation, setRecommendation] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [location, setLocation] = useState(null)

  // 現在地を取得して服装提案をロード
  useEffect(() => {
    loadRecommendation()
  }, [])

  const loadRecommendation = async () => {
    setLoading(true)
    setError(null)

    try {
      // 位置情報を取得
      const position = await locationService.getCurrentPosition()
      setLocation(position)

      // 服装提案を取得
      const result = await clothingService.getClothingRecommendation(
        position.latitude,
        position.longitude
      )

      if (result.success) {
        setRecommendation(result.data)
      } else {
        setError(result.error)
      }
    } catch (err) {
      setError('位置情報の取得に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  const renderStars = (score) => {
    const stars = clothingService.getStarRating(score)
    return '★'.repeat(stars) + '☆'.repeat(5 - stars)
  }

  if (loading) {
    return (
      <div className="clothing-recommendation loading">
        <div className="spinner"></div>
        <p>服装を提案中...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="clothing-recommendation error">
        <p className="error-message">{error}</p>
        <button onClick={loadRecommendation} className="retry-button">
          再読み込み
        </button>
      </div>
    )
  }

  if (!recommendation) {
    return null
  }

  const { apparentTemperature, actualTemperature, confidenceScore, clothing, additionalItems, message, warnings } = recommendation

  return (
    <div className="clothing-recommendation">
      <div className="recommendation-header">
        <div className="header-main">
          <h2>今日のお出かけスタイル</h2>
          <div className="style-badge">Fashion Focus</div>
        </div>
        <div className="confidence-score">
          <span className="stars">{renderStars(confidenceScore)}</span>
          <span className="confidence-label">AI信頼度</span>
        </div>
      </div>

      {/* スタイリストのアドバイス */}
      {message && (
        <div className="stylist-advice-box">
          <div className="stylist-header">
            <span className="stylist-icon">👩‍🎨</span>
            <span className="stylist-name">AIスタイリストのアドバイス</span>
          </div>
          <div className="advice-content">{message}</div>
        </div>
      )}

      <div className="temperature-info">
        <div className="temp-card">
          <span className="temp-label">実際の気温</span>
          <span className="temp-value">{actualTemperature.toFixed(1)}℃</span>
        </div>
        <div className="temp-card apparent">
          <span className="temp-label">体感温度</span>
          <span className="temp-value">{apparentTemperature.toFixed(1)}℃</span>
        </div>
        <div className="temp-difference">
          {clothingService.getTemperatureDifference(actualTemperature, apparentTemperature)}
        </div>
      </div>

      <div className="clothing-details">
        <div className="category-tag">{clothing.category}</div>
        
        <div className="clothing-grid">
          {clothing.outer && (
            <div className="clothing-card">
              <div className="card-icon">🧥</div>
              <div className="card-content">
                <span className="card-label">アウター</span>
                <span className="card-value">{clothing.outer}</span>
              </div>
            </div>
          )}
          {clothing.top && (
            <div className="clothing-card">
              <div className="card-icon">👕</div>
              <div className="card-content">
                <span className="card-label">トップス</span>
                <span className="card-value">{clothing.top}</span>
              </div>
            </div>
          )}
          {clothing.bottom && (
            <div className="clothing-card">
              <div className="card-icon">👖</div>
              <div className="card-content">
                <span className="card-label">ボトムス</span>
                <span className="card-value">{clothing.bottom}</span>
              </div>
            </div>
          )}
          {clothing.accessories && clothing.accessories !== '不要' && (
            <div className="clothing-card">
              <div className="card-icon">🧣</div>
              <div className="card-content">
                <span className="card-label">小物</span>
                <span className="card-value">{clothing.accessories}</span>
              </div>
            </div>
          )}
        </div>

        {clothing.layers && clothing.layers.length > 0 && (
          <div className="layering-section">
            <h4>重ね着のポイント 💡</h4>
            <div className="layers-flow">
              {clothing.layers.map((layer, index) => (
                <React.Fragment key={index}>
                  <span className="layer-item">{layer}</span>
                  {index < clothing.layers.length - 1 && <span className="layer-arrow">→</span>}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>

      {additionalItems && additionalItems.length > 0 && (
        <div className="additional-items">
          <h4>天候に応じた追加アイテム</h4>
          <ul>
            {additionalItems.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        </div>
      )}

      {warnings && warnings.length > 0 && (
        <div className="warnings">
          <h4>⚠️ 注意事項</h4>
          <ul>
            {warnings.map((warning, index) => (
              <li key={index}>{warning}</li>
            ))}
          </ul>
        </div>
      )}

      <button onClick={loadRecommendation} className="refresh-button">
        更新
      </button>
    </div>
  )
}

export default ClothingRecommendation
