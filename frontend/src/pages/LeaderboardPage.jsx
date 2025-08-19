function LeaderboardRow({ rank, name, xp, wins }) {
  return (
    <div className="grid grid-cols-12 items-center p-3">
      <div className="col-span-2 font-bold">#{rank}</div>
      <div className="col-span-6 truncate">{name}</div>
      <div className="col-span-2 text-right text-amber-600 font-semibold">{xp} XP</div>
      <div className="col-span-2 text-right text-emerald-600 font-semibold">{wins} W</div>
    </div>
  )
}

function LeaderboardPage() {
  const rows = Array.from({ length: 12 }).map((_, i) => ({ rank: i + 1, name: `Trainer #${1000 + i}`, xp: 10000 - i * 321, wins: 300 - i * 7 }))
  const podium = rows.slice(0, 3)
  const rest = rows.slice(3)

  return (
    <div className="space-y-6">
      <section className="grid grid-cols-3 gap-4">
        <div className="border border-slate-200 bg-white rounded-2xl p-4 text-center">
          <div className="text-slate-500 text-sm">2nd</div>
          <div className="mt-2 text-xl font-bold">{podium[1].name}</div>
          <div className="mt-1 text-amber-600 font-semibold">{podium[1].xp} XP</div>
        </div>
        <div className="border-2 border-yellow-400 bg-yellow-50 rounded-2xl p-4 text-center shadow-sm">
          <div className="text-yellow-600 text-sm">1st</div>
          <div className="mt-2 text-2xl font-bold title-font">{podium[0].name}</div>
          <div className="mt-1 text-amber-600 font-semibold">{podium[0].xp} XP</div>
        </div>
        <div className="border border-slate-200 bg-white rounded-2xl p-4 text-center">
          <div className="text-slate-500 text-sm">3rd</div>
          <div className="mt-2 text-xl font-bold">{podium[2].name}</div>
          <div className="mt-1 text-amber-600 font-semibold">{podium[2].xp} XP</div>
        </div>
      </section>

      <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white">
        <div className="p-4 bg-yellow-100 text-slate-900 font-bold title-font">Global Leaderboard</div>
        <div className="divide-y divide-slate-200">
          <div className="grid grid-cols-12 p-3 text-slate-600 text-sm">
            <div className="col-span-2">Rank</div>
            <div className="col-span-6">Trainer</div>
            <div className="col-span-2 text-right">XP</div>
            <div className="col-span-2 text-right">Wins</div>
          </div>
          {rest.map(r => (
            <LeaderboardRow key={r.rank} {...r} />
          ))}
        </div>
      </div>
    </div>
  )
}

export default LeaderboardPage


