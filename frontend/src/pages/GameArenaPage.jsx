import { useEffect, useMemo, useState } from 'react'

function HudCard({ side = 'left', name, avatarUrl, hpPct = 0.85, xpPct = 0.3 }) {
  return (
    <div className={`absolute top-6 ${side === 'left' ? 'left-6' : 'right-6'} text-white drop-shadow`}> 
      <div className="flex items-center gap-4 bg-black/25 rounded-2xl p-4 border border-white/20">
        <img src={avatarUrl} alt="avatar" className="h-16 w-16 rounded-full object-cover ring-2 ring-white/70" />
        <div>
          <div className="text-base font-semibold">{name}</div>
          <div className="w-56 bg-black/40 rounded h-3 overflow-hidden">
            <div className="h-full bg-red-500" style={{ width: `${Math.round(hpPct * 100)}%` }} />
          </div>
          <div className="w-56 bg-black/40 rounded h-2 overflow-hidden mt-1.5">
            <div className="h-full bg-yellow-400" style={{ width: `${Math.round(xpPct * 100)}%` }} />
          </div>
        </div>
      </div>
    </div>
  )
}

function AttackButton({ label, type = 'normal', cooldown = 0, total = 30 }) {
  const isCooling = cooldown > 0
  const pct = total > 0 ? Math.max(0, Math.min(1, cooldown / total)) : 0
  const types = useMemo(() => ({
    fire: { bg: 'from-orange-100 to-red-100', dot: 'bg-orange-500', icon: '🔥' },
    water: { bg: 'from-sky-100 to-blue-100', dot: 'bg-sky-500', icon: '💧' },
    grass: { bg: 'from-emerald-100 to-green-100', dot: 'bg-emerald-500', icon: '🌿' },
    electric: { bg: 'from-yellow-100 to-amber-100', dot: 'bg-yellow-500', icon: '⚡️' },
    smoke: { bg: 'from-slate-100 to-slate-200', dot: 'bg-slate-500', icon: '🌫️' },
    normal: { bg: 'from-slate-100 to-slate-200', dot: 'bg-slate-500', icon: '💥' },
  }), [])
  const style = types[type] || types.normal
  const angle = Math.round(pct * 360)
  return (
    <div className="text-center">
      <button
        disabled={isCooling}
        className="relative w-24 h-24 rounded-full p-1 shadow-sm border border-slate-300 bg-white transition disabled:opacity-60"
        style={{
          backgroundImage: isCooling
            ? `conic-gradient(#facc15 ${360 - angle}deg, #e2e8f0 0deg)`
            : 'none'
        }}
      >
        <div className={`absolute inset-1 rounded-full grid place-items-center bg-gradient-to-br ${style.bg}`}>
          <div className={`h-12 w-12 rounded-full ${style.dot} grid place-items-center text-2xl text-white`}>{style.icon}</div>
        </div>
        {isCooling && (
          <span className="absolute -top-2 -right-2 text-[10px] px-2 py-1 rounded-full bg-amber-500 text-white font-bold shadow">{cooldown}s</span>
        )}
      </button>
      <div className="mt-2 text-sm font-semibold text-slate-800">{label}</div>
    </div>
  )
}

function GameArenaPage() {
  const [playerMon, setPlayerMon] = useState(null)
  const [opponentMon, setOpponentMon] = useState(null)

  useEffect(() => {
    async function loadPair() {
      const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]
      const ids = [1, 4, 7, 25, 37, 133, 150, 151, 52, 54, 58, 92, 95, 120]
      const a = pick(ids)
      const b = pick(ids.filter(x => x !== a))
      const [ra, rb] = await Promise.all([
        fetch(`https://pokeapi.co/api/v2/pokemon/${a}`),
        fetch(`https://pokeapi.co/api/v2/pokemon/${b}`)
      ])
      const [da, db] = await Promise.all([ra.json(), rb.json()])
      setPlayerMon({ id: a, name: da.name, img: da.sprites.other["official-artwork"].front_default })
      setOpponentMon({ id: b, name: db.name, img: db.sprites.other["official-artwork"].front_default })
    }
    loadPair()
  }, [])
  return (
    <div className="relative min-h-[calc(100vh-4rem)]">
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1532274402911-5a369e4c4bb5?q=80&w=2100&auto=format&fit=crop')" }}
        aria-hidden
      />
      <div className="absolute inset-0 bg-emerald-900/35" aria-hidden />

      <div className="relative z-10 h-full">
        <HudCard side="left" name="Player One" avatarUrl="https://i.pravatar.cc/100?img=1" hpPct={0.82} xpPct={0.36} />
        <HudCard side="right" name="Player Two" avatarUrl="https://i.pravatar.cc/100?img=2" hpPct={0.64} xpPct={0.52} />

        <div className="h-full flex flex-col justify-end pb-48">
          <div className="mx-auto w-full max-w-5xl px-4">
            <div className="grid grid-cols-12 items-end">
              <div className="col-span-5 flex flex-col items-center text-white anim-fade-up" style={{ animationDelay: '.05s' }}>
                <div className="h-40 w-40 rounded-full bg-gradient-to-b from-emerald-300/40 to-emerald-900/0 blur-sm" aria-hidden />
                {playerMon ? (
                  <img src={playerMon.img} alt={playerMon.name} className="h-64 -mt-20 object-contain drop-shadow-[0_16px_20px_rgba(0,0,0,0.7)] anim-float" />
                ) : (
                  <div className="h-64 w-64 rounded-full bg-black/20 backdrop-blur border border-white/20" />
                )}
                <div className="mt-2 capitalize text-lg font-semibold drop-shadow">{playerMon ? playerMon.name : 'Your Pokémon'}</div>
              </div>
              <div className="col-span-2 flex items-center justify-center anim-pop" style={{ animationDelay: '.1s' }}>
                <div className="px-5 py-2 rounded-full bg-red-600 text-white font-black title-font drop-shadow">VS</div>
              </div>
              <div className="col-span-5 flex flex-col items-center text-white anim-fade-up" style={{ animationDelay: '.15s' }}>
                <div className="h-40 w-40 rounded-full bg-gradient-to-b from-emerald-300/40 to-emerald-900/0 blur-sm" aria-hidden />
                {opponentMon ? (
                  <img src={opponentMon.img} alt={opponentMon.name} className="h-64 -mt-20 object-contain drop-shadow-[0_16px_20px_rgba(0,0,0,0.7)] anim-float" />
                ) : (
                  <div className="h-64 w-64 rounded-full bg-black/20 backdrop-blur border border-white/20" />
                )}
                <div className="mt-2 capitalize text-lg font-semibold drop-shadow">{opponentMon ? opponentMon.name : 'Opponent Pokémon'}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 anim-slide-up">
          <div className="grid grid-cols-4 gap-4 items-end justify-items-center">
            <div className="pressable"><AttackButton label="Flame Burst" type="fire" /></div>
            <div className="pressable"><AttackButton label="Quick Attack" type="normal" cooldown={12} total={30} /></div>
            <div className="pressable"><AttackButton label="Smokescreen" type="smoke" /></div>
            <div className="pressable"><AttackButton label="Thunder" type="electric" cooldown={20} total={40} /></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default GameArenaPage


