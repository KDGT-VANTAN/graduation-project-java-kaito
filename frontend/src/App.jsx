import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import Landing from './pages/Landing'
import Home from './pages/Home'
import Account from './pages/Account'
import Closet from './pages/Closet'
import WeatherDetail from './pages/WeatherDetail'
import UserProfile from './pages/UserProfile'
import { authService } from './services/authService'
import './App.css'

// 認証ガードコンポーネント
const ProtectedRoute = ({ children }) => {
  if (!authService.isAuthenticated()) {
    // ログインしていない場合は初期画面にリダイレクト
    return <Navigate to="/" replace />;
  }
  return children;
};

function App() {
  const [isInitializing, setIsInitializing] = useState(true);

  useEffect(() => {
    const initAuth = async () => {
      try {
        await authService.getCurrentUser();
      } catch (e) {
        console.error('Auth initialization failed', e);
      } finally {
        setIsInitializing(false);
      }
    };
    initAuth();
  }, []);

  if (isInitializing) {
    return <div className="loading-screen">読み込み中...</div>;
  }

  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        
        {/* 保護されたルート */}
        <Route path="/home" element={
          <ProtectedRoute>
            <Home />
          </ProtectedRoute>
        } />
        <Route path="/account" element={
          <ProtectedRoute>
            <Account />
          </ProtectedRoute>
        } />
        <Route path="/closet" element={
          <ProtectedRoute>
            <Closet />
          </ProtectedRoute>
        } />
        <Route path="/weather-detail" element={
          <ProtectedRoute>
            <WeatherDetail />
          </ProtectedRoute>
        } />
        <Route path="/user/:userId" element={
          <ProtectedRoute>
            <UserProfile />
          </ProtectedRoute>
        } />

        {/* 不明なパスはトップへ */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Router>
  )
}

export default App
