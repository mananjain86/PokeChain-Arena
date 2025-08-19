import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Navbar from './components/Navbar'
import HomePage from './pages/HomePage'
import GameArenaPage from './pages/GameArenaPage'
import ProfilePage from './pages/ProfilePage'
import LeaderboardPage from './pages/LeaderboardPage'
import ShopPage from './pages/ShopPage'

function App() {
  const location = useLocation()
  const isArena = location.pathname.startsWith('/arena')
  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />
      <main className={isArena ? '' : 'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6'}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/arena" element={<GameArenaPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  )
}

export default App
