function Stat({ label, value }) {
  return (
    <div className="border border-slate-200 bg-white p-4 rounded-xl text-center">
      <div className="text-sm text-slate-300">{label}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  )
}

import { useEffect, useState } from 'react'

function ProfilePage() {
  const badges = ['🔥', '💧', '🌿', '⚡️', '🪨', '❄️']
  const [team, setTeam] = useState([])

  useEffect(() => {
    async function loadTeam() {
      const ids = [1, 4, 7, 25, 37, 133]
      const data = await Promise.all(ids.map(async (id) => {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`)
        const json = await res.json()
        return { id, name: json.name, img: json.sprites.other["official-artwork"].front_default }
      }))
      setTeam(data)
    }
    loadTeam()
  }, [])

  return (
    <div className="space-y-6">
      <section className="border border-slate-200 bg-white p-6 rounded-2xl flex items-center gap-4">
        <img src="https://i.pravatar.cc/120?img=3" alt="avatar" className="h-20 w-20 rounded-full ring-4 ring-yellow-200" />
        <div>
          <h2 className="text-xl font-bold title-font">Ash on Chain</h2>
          <div className="text-slate-300 text-sm">0x1234...9abc</div>
        </div>
      </section>

      <section>
        <h3 className="font-semibold mb-3">Stats</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Stat label="Games Played" value={128} />
          <Stat label="Attacks Won" value={512} />
          <Stat label="Total XP" value={34210} />
          <Stat label="Win Rate" value="57%" />
        </div>
      </section>

      <section>
        <h3 className="font-semibold mb-3">Owned Pokémons</h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {team.map(p => (
            <div key={p.id} className="border border-slate-200 bg-white p-4 rounded-xl card-hover text-center">
              <img src={p.img} alt={p.name} className="h-24 mx-auto object-contain" />
              <div className="font-medium capitalize mt-2">{p.name}</div>
              <div className="text-sm text-slate-500">#{String(p.id).padStart(3,'0')}</div>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-semibold mb-3">Badges</h3>
        <div className="flex flex-wrap gap-2">
          {badges.map((b, i) => (
            <span key={i} className="border border-slate-200 bg-white inline-flex items-center justify-center h-10 w-10 rounded-full">
              <span className="text-xl" aria-hidden>{b}</span>
            </span>
          ))}
        </div>
      </section>

      <section>
        <h3 className="font-semibold mb-3">Game Logs</h3>
        <div className="border border-slate-200 bg-white rounded-xl divide-y divide-slate-200 overflow-hidden">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="p-4 flex items-center justify-between">
              <div>
                <div className="font-medium">Won vs Trainer #{100 + i}</div>
                <div className="text-sm text-slate-500">+120 XP • 2m ago</div>
              </div>
              <div className="text-emerald-600 font-semibold">+1 W</div>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}

export default ProfilePage


