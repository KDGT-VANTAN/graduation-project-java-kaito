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
        <h2>今日のおすすめ服装</h2>
        <div className="confidence-score">
          <span className="stars">{renderStars(confidenceScore)}</span>
          <span className="confidence-label">信頼度</span>
        </div>
      </div>

      {/* 一言メッセージ */}
      {message && (
        <div className="clothing-advice-message">
          <div className="advice-icon">💡</div>
          <div className="advice-text">{message}</div>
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
        <h3>{clothing.category}</h3>
        
        <div className="clothing-items">
          {clothing.outer && (
            <div className="clothing-item">
              <span className="item-label">アウター:</span>
              <span className="item-value">{clothing.outer}</span>
            </div>
          )}
          {clothing.top && (
            <div className="clothing-item">
              <span className="item-label">トップス:</span>
              <span className="item-value">{clothing.top}</span>
            </div>
          )}
          {clothing.bottom && (
            <div className="clothing-item">
              <span className="item-label">ボトムス:</span>
              <span className="item-value">{clothing.bottom}</span>
            </div>
          )}
          {clothing.accessories && clothing.accessories !== '不要' && (
            <div className="clothing-item">
              <span className="item-label">小物:</span>
              <span className="item-value">{clothing.accessories}</span>
            </div>
          )}
        </div>

        {clothing.layers && clothing.layers.length > 0 && (
          <div className="layering-section">
            <h4>レイヤリング提案</h4>
            <ul className="layers-list">
              {clothing.layers.map((layer, index) => (
                <li key={index}>{layer}</li>
              ))}
            </ul>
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
