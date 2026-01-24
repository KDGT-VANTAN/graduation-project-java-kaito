import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// 環境変数からAPIベースURLを取得（デフォルトはlocalhost:8080）
const API_BASE_URL = process.env.VITE_API_BASE_URL || 'http://localhost:8080'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: API_BASE_URL,
        changeOrigin: true,
      },
      '/uploads': {
        target: API_BASE_URL,
        changeOrigin: true,
      }
    }
  }
})

