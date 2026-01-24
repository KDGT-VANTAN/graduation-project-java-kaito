import { clothingAPI } from '../utils/api'

/**
 * 服装提案サービス
 */
const clothingService = {
  /**
   * 指定された位置情報から服装提案を取得
   * @param {number} latitude - 緯度
   * @param {number} longitude - 経度
   * @returns {Promise<Object>} 服装提案データ
   */
  async getClothingRecommendation(latitude, longitude) {
    try {
      const data = await clothingAPI.getRecommendation(latitude, longitude)
      return {
        success: true,
        data
      }
    } catch (error) {
      console.error('服装提案の取得に失敗しました:', error)

      let errorMessage = '服装提案の取得に失敗しました'
      if (error.response?.status === 400) {
        errorMessage = 'この機能を使用するには追加情報を登録してください'
      } else if (error.response?.status === 401) {
        errorMessage = 'ログインが必要です'
      }

      return {
        success: false,
        error: errorMessage,
        needsProfile: error.response?.status === 400
      }
    }
  },

  /**
   * @param {Object} weatherData - 天気データ
   * @param {string} scene - シーン (optional)
   * @returns {Promise<Object>} 服装提案データ
   */
  async getClothingRecommendationByWeather(weatherData, scene) {
    try {
      const data = await clothingAPI.getRecommendationByWeather(weatherData, scene)
      return {
        success: true,
        data
      }
    } catch (error) {
      console.error('服装提案の取得に失敗しました:', error)

      let errorMessage = '服装提案の取得に失敗しました'
      if (error.response?.status === 400) {
        errorMessage = 'この機能を使用するには追加情報を登録してください'
      } else if (error.response?.status === 401) {
        errorMessage = 'ログインが必要です'
      }

      return {
        success: false,
        error: errorMessage,
        needsProfile: error.response?.status === 400
      }
    }
  },

  /**
   * 信頼度スコアから星の数を取得
   * @param {number} score - 信頼度スコア (0-100)
   * @returns {number} 星の数 (1-5)
   */
  getStarRating(score) {
    if (score >= 90) return 5
    if (score >= 75) return 4
    if (score >= 60) return 3
    return 2
  },

  /**
   * 体感温度の差分を文字列で表現
   * @param {number} actual - 実際の気温
   * @param {number} apparent - 体感温度
   * @returns {string} 差分の説明
   */
  getTemperatureDifference(actual, apparent) {
    const diff = Math.abs(apparent - actual)
    if (diff < 1) {
      return '実際の気温とほぼ同じです'
    } else if (apparent > actual) {
      return `実際より${diff.toFixed(1)}℃暑く感じます`
    } else {
      return `実際より${diff.toFixed(1)}℃寒く感じます`
    }
  }
}

export default clothingService
