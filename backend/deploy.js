// Deploy PokeChainArena and export ABI/address to the frontend
const fs = require('fs')
const path = require('path')
require('dotenv').config()

async function main() {
  const hre = require('hardhat')
  const { ethers, network, artifacts } = hre

  // 1) Resolve mint price
  const defaultPriceEth = process.env.MINT_PRICE_ETH || '0.05'
  const mintPriceWei = process.env.MINT_PRICE_WEI
    ? BigInt(process.env.MINT_PRICE_WEI)
    : ethers.parseEther(defaultPriceEth)

  // 2) Get deployer
  const [deployer] = await ethers.getSigners()
  console.log(`Deploying with: ${deployer.address} on ${network.name} (chainId=${network.config.chainId || 'n/a'})`)

  // 3) Deploy contract
  const Factory = await ethers.getContractFactory('PokeChainArena')
  const contract = await Factory.deploy(mintPriceWei)
  await contract.waitForDeployment()
  const address = await contract.getAddress()
  console.log(`PokeChainArena deployed at: ${address}`)

  // 4) Export ABI to frontend
  const artifact = await artifacts.readArtifact('PokeChainArena')
  const frontendRoot = path.resolve(__dirname, '../frontend') // fallback if monorepo sibling
  const repoRoot = path.resolve(__dirname, '..')
  const tryPaths = [
    path.resolve(repoRoot, 'frontend/src/abi'),
    path.resolve(repoRoot, '../frontend/src/abi'),
  ]
  const outDir = tryPaths.find(p => fs.existsSync(path.dirname(p))) || path.resolve(repoRoot, 'frontend/src/abi')
  fs.mkdirSync(outDir, { recursive: true })
  const abiPath = path.join(outDir, 'PokeChainArena.json')
  fs.writeFileSync(abiPath, JSON.stringify(artifact.abi, null, 2))
  console.log(`ABI written to: ${abiPath}`)

  // 5) Export address per chainId
  const addrDir = path.resolve(path.dirname(outDir), '../lib')
  fs.mkdirSync(addrDir, { recursive: true })
  const addrFile = path.join(addrDir, 'addresses.json')
  let addrJson = {}
  if (fs.existsSync(addrFile)) {
    try { addrJson = JSON.parse(fs.readFileSync(addrFile, 'utf8')) } catch {}
  }
  const chainId = Number(network.config.chainId || 0)
  addrJson[chainId] = { PokeChainArena: address }
  fs.writeFileSync(addrFile, JSON.stringify(addrJson, null, 2))
  console.log(`Address map updated at: ${addrFile}`)

}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})


