import { BrowserProvider, Contract } from 'ethers'
import ABI from '../abi/PokeChainArena.json'

export const CONTRACT_ADDRESS = '0x1B4DbE40C65773950d461F4e71e49DC4cD0a25CD'

export async function getProvider() {
  if (!window.ethereum) throw new Error('Wallet not found')
  return new BrowserProvider(window.ethereum)
}

export async function connectWallet() {
  const provider = await getProvider()
  const accounts = await provider.send('eth_requestAccounts', [])
  const account = accounts[0]
  const network = await provider.getNetwork()
  return { provider, account, chainId: Number(network.chainId) }
}

export async function getSigner(provider) {
  return await provider.getSigner()
}

export function getContract(providerOrSigner) {
  return new Contract(CONTRACT_ADDRESS, ABI, providerOrSigner)
}


