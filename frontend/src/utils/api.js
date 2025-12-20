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

export default apiClient

