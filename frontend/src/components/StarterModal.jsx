import { useEffect, useState } from 'react'
import { useWeb3 } from '../context/Web3Context'

const STARTERS = [
  { id: 1, name: 'bulbasaur', emoji: '🌿' },
  { id: 4, name: 'charmander', emoji: '🔥' },
  { id: 7, name: 'squirtle', emoji: '💧' },
]

export default function StarterModal({ open, onClose }) {
  const { account, contract } = useWeb3()
  const [loading, setLoading] = useState(false)
  const [picked, setPicked] = useState(STARTERS[1].id)

  useEffect(() => {
    if (!open) setPicked(STARTERS[1].id)
  }, [open])

  if (!open) return null

  const handleClaim = async () => {
    if (!contract) return
    try {
      setLoading(true)
      const tokenURI = `ipfs://placeholder/${picked}.json`
      const tx = await contract.claimStarter(picked, tokenURI)
      await tx.wait()
      onClose?.(true)
    } catch (e) {
      console.error(e)
      onClose?.(false)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center px-4">
      <div className="w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6">
        <div className="text-xl font-bold mb-2">Choose your starter</div>
        <div className="text-slate-600 text-sm mb-4">Free one-time starter for new trainers.</div>
        <div className="grid grid-cols-3 gap-3">
          {STARTERS.map(s => (
            <button key={s.id} onClick={() => setPicked(s.id)} className={`rounded-xl border p-4 ${picked===s.id?'border-slate-900':'border-slate-200'}`}>
              <div className="text-4xl" aria-hidden>{s.emoji}</div>
              <div className="mt-2 capitalize font-semibold">{s.name}</div>
            </button>
          ))}
        </div>
        <div className="mt-6 flex justify-end gap-2">
          <button onClick={() => onClose?.(false)} className="px-4 py-2 rounded-lg border border-slate-300">Cancel</button>
          <button disabled={loading} onClick={handleClaim} className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold disabled:opacity-50">
            {loading? 'Claiming...' : 'Claim Starter'}
          </button>
        </div>
      </div>
    </div>
  )
}


