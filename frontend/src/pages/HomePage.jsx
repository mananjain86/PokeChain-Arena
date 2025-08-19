import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const starterOptions = [
  { id: 'fire', name: 'Fire', color: 'from-orange-500 to-red-600', emoji: '🔥' },
  { id: 'water', name: 'Water', color: 'from-sky-500 to-blue-600', emoji: '💧' },
  { id: 'grass', name: 'Grass', color: 'from-emerald-500 to-green-600', emoji: '🌿' },
]

function HomePage() {
  const [isFirstTime, setIsFirstTime] = useState(true)
  const [picked, setPicked] = useState(null)
  const [featured, setFeatured] = useState([])

  useEffect(() => {
    // Fetch some pokemon sprites from PokeAPI
    async function load() {
      const ids = [1, 4, 7, 25, 37, 133, 150, 151]
      const results = await Promise.all(
        ids.map(async (id) => {
          const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
          const data = await res.json()
          return { id, name: data.name, img: data.sprites.other["official-artwork"].front_default }
        })
      )
      setFeatured(results)
    }
    load()
  }, [])

  return (
    <div>
      <section className="relative overflow-hidden rounded-2xl bg-yellow-50 border border-yellow-200 p-6 sm:p-10">
        <div className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[var(--pokemon-yellow)] blur-xl opacity-20" />
        <div className="absolute -left-10 -bottom-10 h-40 w-40 rounded-full bg-[var(--pokemon-blue)] blur-xl opacity-20" />

        <div className="text-center space-y-4">
          <h1 className="text-4xl sm:text-6xl title-font tracking-tight text-slate-900">
            PokéChain Arena
          </h1>
          <p className="text-slate-700 max-w-2xl mx-auto">
            Battle, collect, and evolve on-chain. Connect your wallet and jump into real-time duels.
          </p>

        </div>

        <div className="mt-6 flex items-center justify-center gap-4">
          <Link to="/arena" className="px-6 py-3 rounded-lg font-semibold bg-slate-900 text-white card-hover">
            Play Now
          </Link>
          <Link to="/shop" className="px-6 py-3 rounded-lg font-semibold bg-yellow-400 text-slate-900 card-hover">
            Open Shop
          </Link>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="text-2xl font-bold">Featured Pokémon</h2>
        <p className="text-slate-600">Pulled live from PokéAPI</p>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {featured.length === 0 && Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="rounded-xl border border-slate-200 p-4 bg-white">
              <div className="skeleton h-28" />
              <div className="skeleton h-4 w-1/2 mt-3" />
              <div className="skeleton h-3 w-1/3 mt-2" />
            </div>
          ))}
          {featured.map(p => (
            <div key={p.id} className="rounded-xl border border-slate-200 p-4 text-center card-hover bg-white">
              <img src={p.img} alt={p.name} className="h-28 mx-auto object-contain" />
              <div className="mt-2 font-semibold capitalize">{p.name}</div>
              <div className="text-xs text-slate-500">#{String(p.id).padStart(3,'0')}</div>
            </div>
          ))}
        </div>
      </section>

      {isFirstTime && (
        <section className="mt-10 border border-slate-200 rounded-2xl p-6 bg-white">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <h2 className="text-xl font-bold">Choose your first companion</h2>
            <button
              onClick={() => setIsFirstTime(false)}
              className="text-sm text-slate-600 underline"
            >
              Dismiss
            </button>
          </div>
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
            {starterOptions.map(option => (
              <button
                key={option.id}
                onClick={() => setPicked(option.id)}
                className={`card-hover rounded-xl p-5 border border-slate-200 bg-white`}
              >
                <div className="text-5xl" aria-hidden>
                  {option.emoji}
                </div>
                <div className="mt-3 font-semibold">{option.name} Type</div>
                {picked === option.id && (
                  <div className="mt-2 text-sm">Selected</div>
                )}
              </button>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <button
              disabled={!picked}
              className="px-5 py-2 rounded-lg bg-slate-900 text-white disabled:opacity-50"
            >
              Confirm Starter
            </button>
          </div>
        </section>
      )}

      <section className="mt-10">
        <h2 className="text-2xl font-bold">How It Works</h2>
        <div className="grid sm:grid-cols-3 gap-4 mt-4">
          <div className="border border-slate-200 rounded-xl p-4">
            <div className="font-semibold">1. Connect Wallet</div>
            <div className="text-slate-600 text-sm">Prove ownership and store your team on-chain.</div>
          </div>
          <div className="border border-slate-200 rounded-xl p-4">
            <div className="font-semibold">2. Build Your Team</div>
            <div className="text-slate-600 text-sm">Mint or buy NFT companions from the shop.</div>
          </div>
          <div className="border border-slate-200 rounded-xl p-4">
            <div className="font-semibold">3. Battle</div>
            <div className="text-slate-600 text-sm">Enter the Arena and fight trainers to gain XP.</div>
          </div>
        </div>
      </section>
    </div>
  )
}

export default HomePage


