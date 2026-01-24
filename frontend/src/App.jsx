import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import Landing from './pages/Landing'
import Home from './pages/Home'
import Account from './pages/Account'
import Closet from './pages/Closet'
import WeatherDetail from './pages/WeatherDetail'
import './App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/home" element={<Home />} />
        <Route path="/account" element={<Account />} />
        <Route path="/closet" element={<Closet />} />
        <Route path="/weather-detail" element={<WeatherDetail />} />
      </Routes>
    </Router>
  )
}

export default App
