import axios from 'axios'

// APIのベースURLを設定
// 開発環境ではプロキシ経由で /api を使用
// 本番環境では環境変数から取得（必要に応じて）
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
  ? `${import.meta.env.VITE_API_BASE_URL}/api`
  : '/api'

// axiosインスタンスを作成（共通設定）
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// リクエストインターセプター（認証トークンを自動追加）
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// ユーザー関連のAPI関数
export const userAPI = {
  // 全ユーザー取得
  getAllUsers: async () => {
    const response = await apiClient.get('/users')
    return response.data
  },

  // ユーザー作成
  createUser: async (userData) => {
    const response = await apiClient.post('/users', userData)
    return response.data
  },

  // ユーザー取得（ID指定）
  getUserById: async (id) => {
    const response = await apiClient.get(`/users/${id}`)
    return response.data
  },
}

// 服装提案API
export const clothingAPI = {
  // 服装提案を取得
  getRecommendation: async (latitude, longitude) => {
    const response = await apiClient.get('/clothing/recommend', {
      params: { latitude, longitude }
    })
    return response.data
  },

  // 天気データを指定して服装提案を取得
  getRecommendationByWeather: (weatherData, scene) => {
    return apiClient.post('/clothing/recommend-by-weather', weatherData, {
      params: { scene }
    })
      .then(res => res.data)
  },
}

export default apiClient
