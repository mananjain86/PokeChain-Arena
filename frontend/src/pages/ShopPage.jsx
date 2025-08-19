import { useEffect, useMemo, useState } from 'react'
import { useWeb3 } from '../context/Web3Context'

function TypeBadge({ type }) {
  const styles = {
    fire: 'bg-orange-100 text-orange-700',
    water: 'bg-sky-100 text-sky-700',
    grass: 'bg-emerald-100 text-emerald-700',
    electric: 'bg-yellow-100 text-yellow-800',
    normal: 'bg-slate-100 text-slate-700',
  }
  const cls = styles[type] || styles.normal
  return <span className={`text-xs px-2 py-1 rounded-full font-semibold ${cls}`}>{type}</span>
}

function NftCard({ title, priceEth, accent, img, type }) {
  return (
    <div className="border border-slate-200 bg-white p-4 rounded-2xl card-hover flex flex-col">
      <div className={`h-36 rounded-xl bg-gradient-to-br ${accent} mb-3 flex items-center justify-center overflow-hidden`}>
        {img && <img src={img} alt={title} className="h-28 object-contain drop-shadow" />}
      </div>
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="font-semibold">{title}</div>
          <div className="text-sm text-slate-500">Genesis Pokémon</div>
        </div>
        <TypeBadge type={type} />
      </div>
      <div className="mt-auto pt-3 flex items-center justify-between">
        <div className="font-bold text-amber-600">{priceEth} ETH</div>
        <button className="px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold pressable">
          Mint NFT
        </button>
      </div>
    </div>
  )
}

function ShopPage() {
  const [items, setItems] = useState([])
  const [filter, setFilter] = useState('all')
  const [sort, setSort] = useState('popular')
  const { account, contract } = useWeb3()

  useEffect(() => {
    async function loadShop() {
      const map = [
        { id: 4, title: 'Blaze Cub', type: 'fire', priceEth: 0.05, accent: 'from-orange-500 to-red-600' },
        { id: 7, title: 'Aqua Sprout', type: 'water', priceEth: 0.05, accent: 'from-sky-500 to-blue-600' },
        { id: 1, title: 'Leafling', type: 'grass', priceEth: 0.05, accent: 'from-emerald-500 to-green-600' },
        { id: 25, title: 'Volt Pup', type: 'electric', priceEth: 0.06, accent: 'from-yellow-400 to-amber-500' },
        { id: 133, title: 'Frost Cub', type: 'water', priceEth: 0.07, accent: 'from-cyan-400 to-blue-500' },
        { id: 52, title: 'Stone Beetle', type: 'normal', priceEth: 0.04, accent: 'from-stone-400 to-stone-600' },
      ]
      const enriched = await Promise.all(map.map(async (m) => {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${m.id}`)
        const json = await res.json()
        return { ...m, img: json.sprites.other["official-artwork"].front_default }
      }))
      setItems(enriched)
    }
    loadShop()
  }, [])

  const filtered = useMemo(() => {
    let arr = items
    if (filter !== 'all') arr = arr.filter(i => i.type === filter)
    if (sort === 'price-asc') arr = [...arr].sort((a,b) => a.priceEth - b.priceEth)
    if (sort === 'price-desc') arr = [...arr].sort((a,b) => b.priceEth - a.priceEth)
    return arr
  }, [items, filter, sort])

  const handleMint = async (item) => {
    if (!contract) return
    try {
      const tokenURI = `ipfs://placeholder/${item.id}.json`
      const price = await contract.mintPriceWei()
      const tx = await contract.buyPokemon(item.id, tokenURI, { value: price })
      await tx.wait()
      alert('Minted!')
    } catch (e) {
      console.error(e)
      alert('Mint failed')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold title-font">PokéChain Shop</h2>
          <p className="text-slate-600">Collect on-chain companions as NFTs. Own them forever.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 border border-slate-200 rounded-lg p-1 bg-white">
            {['all','fire','water','grass','electric','normal'].map(t => (
              <button
                key={t}
                onClick={() => setFilter(t)}
                className={`px-3 py-1 rounded-md text-sm ${filter===t ? 'bg-slate-900 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                {t.charAt(0).toUpperCase() + t.slice(1)}
              </button>
            ))}
          </div>
          <select value={sort} onChange={e=>setSort(e.target.value)} className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white">
            <option value="popular">Sort: Popular</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-3 gap-6">
        {filtered.map(item => (
          <div key={item.id}>
            <NftCard {...item} />
            <div className="mt-2">
              <button
                onClick={() => handleMint(item)}
                className="w-full px-4 py-2 rounded-lg bg-slate-900 text-white font-semibold pressable disabled:opacity-50"
                disabled={false}
              >
                Mint NFT
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ShopPage