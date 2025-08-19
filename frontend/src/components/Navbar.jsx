import { Link, NavLink } from 'react-router-dom'
import { useState, useEffect } from 'react'
import { useWeb3 } from '../context/Web3Context'
import StarterModal from './StarterModal'

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [starterOpen, setStarterOpen] = useState(false)
  const { account, connect, contract } = useWeb3()
  const [hasStarter, setHasStarter] = useState(true)

  useEffect(() => {
    async function checkStarter() {
      if (!contract || !account) return
      try {
        const claimed = await contract.starterClaimed(account)
        setHasStarter(Boolean(claimed))
      } catch {}
    }
    checkStarter()
  }, [contract, account])
  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur sticky top-0 z-50">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            className="sm:hidden inline-flex items-center justify-center h-9 w-9 rounded-md border border-slate-300 text-slate-700"
            aria-label="Open menu"
            onClick={() => setMenuOpen(o => !o)}
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
          </button>
          <Link to="/" className="flex items-center gap-2">
            <span className="h-8 w-8 rounded-full bg-[var(--pokemon-yellow)] inline-block border-2 border-slate-900" />
            <span className="font-black tracking-tight text-slate-900 title-font">PokéChain</span>
          </Link>
        </div>

        <nav className="hidden sm:flex items-center gap-6">
          <NavLink to="/" className={({ isActive }) => isActive ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}>Home</NavLink>
          <NavLink to="/leaderboard" className={({ isActive }) => isActive ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}>Leaderboard</NavLink>
          <NavLink to="/shop" className={({ isActive }) => isActive ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}>Shop</NavLink>
          <NavLink to="/profile" className={({ isActive }) => isActive ? 'text-slate-900 font-semibold' : 'text-slate-600 hover:text-slate-900'}>Profile</NavLink>
        </nav>

        {account ? (
          <div className="hidden sm:flex items-center gap-2">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-lg border border-slate-300 bg-white text-slate-700">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              {account.slice(0,6)}...{account.slice(-4)}
            </span>
          </div>
        ) : (
          <button className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold card-hover hidden sm:inline-flex" onClick={async () => { await connect(); setStarterOpen(true) }}>
            Connect Wallet
          </button>
        )}
      </div>

      {menuOpen && (
        <div className="sm:hidden border-t border-slate-200 bg-white">
          <nav className="px-4 py-3 space-y-2">
            <NavLink to="/" onClick={() => setMenuOpen(false)} className={({ isActive }) => (isActive ? 'block font-semibold text-slate-900' : 'block text-slate-700')}>Home</NavLink>
            <NavLink to="/leaderboard" onClick={() => setMenuOpen(false)} className={({ isActive }) => (isActive ? 'block font-semibold text-slate-900' : 'block text-slate-700')}>Leaderboard</NavLink>
            <NavLink to="/shop" onClick={() => setMenuOpen(false)} className={({ isActive }) => (isActive ? 'block font-semibold text-slate-900' : 'block text-slate-700')}>Shop</NavLink>
            <NavLink to="/profile" onClick={() => setMenuOpen(false)} className={({ isActive }) => (isActive ? 'block font-semibold text-slate-900' : 'block text-slate-700')}>Profile</NavLink>
            <button className="w-full mt-2 px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold" onClick={async () => { await connect(); setMenuOpen(false); setStarterOpen(true) }}>
              {account ? 'Connected' : 'Connect Wallet'}
            </button>
          </nav>
        </div>
      )}
      <StarterModal open={account && !hasStarter && starterOpen} onClose={() => setStarterOpen(false)} />
    </header>
  )
}

export default Navbar


