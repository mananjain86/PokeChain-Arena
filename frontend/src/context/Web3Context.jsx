import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { BrowserProvider, Contract } from 'ethers'
import abi from '../abi/PokeChainArena.json'
import { CONTRACT_ADDRESS } from '../lib/eth'

const Web3Context = createContext(null)

export function Web3Provider({ children }) {
  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [account, setAccount] = useState(null)
  const [chainId, setChainId] = useState(null)
  const contractAddress = CONTRACT_ADDRESS;

  const contract = useMemo(() => {
    if (!provider || !contractAddress) return null
    const rw = signer ?? provider
    return new Contract(contractAddress, abi, rw)
  }, [provider, signer, contractAddress])

  const connect = useCallback(async () => {
    if (!window.ethereum) throw new Error('No wallet found')
    const p = new BrowserProvider(window.ethereum)
    const accounts = await p.send('eth_requestAccounts', [])
    const network = await p.getNetwork()
    setProvider(p)
    setAccount(accounts[0])
    setChainId(Number(network.chainId))
    setSigner(await p.getSigner())
    return { provider: p, account: accounts[0], chainId: Number(network.chainId) }
  }, [])

  useEffect(() => {
    if (window.ethereum) {
      const handler = (accs) => setAccount(accs?.[0] || null)
      window.ethereum.on?.('accountsChanged', handler)
      return () => window.ethereum.removeListener?.('accountsChanged', handler)
    }
  }, [])

  const value = { provider, signer, account, chainId, contract, connect, contractAddress }
  return <Web3Context.Provider value={value}>{children}</Web3Context.Provider>
}

export function useWeb3() {
  return useContext(Web3Context)
}


