// Generates deterministic offline sample bars into public/data/bars.json.
// Replace that file with your own bars (same shape) or point src/feed.js at your backend.
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const OUT = join(ROOT, 'public', 'data', 'bars.json')

const RES_SECONDS = {
  1: 60, 3: 180, 5: 300, 15: 900, 30: 1800,
  60: 3600, 120: 7200, 240: 14400, 360: 21600, 720: 43200,
  '1D': 86400, '3D': 259200, '1W': 604800, '1M': 2592000,
}
const SYMBOLS = [
  { name: 'BTCUSDT', base: 68000, vol: 0.004, seed: 101 },
  { name: 'ETHUSDT', base: 3500, vol: 0.005, seed: 202 },
  { name: 'SOLUSDT', base: 175, vol: 0.007, seed: 303 },
  { name: 'BNBUSDT', base: 610, vol: 0.005, seed: 404 },
  { name: 'XRPUSDT', base: 0.58, vol: 0.006, seed: 505 },
]
const COUNT = 320
const now = Math.floor(Date.now() / 1000)
const aligned = now - (now % 60)

function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}

const data = {}
for (const s of SYMBOLS) {
  data[s.name] = {}
  for (const [res, step] of Object.entries(RES_SECONDS)) {
    const rand = rng(s.seed + step)
    const bars = []
    // Same endpoint across resolutions so switching timeframes stays coherent.
    const endPrice = s.base * (1 + (rand() - 0.45) * 0.12)
    const prices = new Array(COUNT + 1)
    let p = endPrice
    for (let i = COUNT; i >= 0; i--) {
      prices[i] = p
      p /= 1 + (rand() - 0.5) * s.vol * Math.sqrt(step / 60)
    }
    const firstTime = aligned - (COUNT - 1) * step
    for (let i = 0; i < COUNT; i++) {
      const open = prices[i]
      const close = prices[i + 1]
      const wick = Math.max(open, close) * s.vol * Math.sqrt(step / 60) * (0.3 + rand())
      const high = Math.max(open, close) + wick * rand()
      const low = Math.min(open, close) - wick * rand()
      const volume = (50 + rand() * 450) * (1 + Math.abs(close - open) / open * 80)
      const buyVolume = volume * (0.3 + rand() * 0.4)
      bars.push({
        time: firstTime + i * step,
        open: +open.toFixed(6),
        high: +high.toFixed(6),
        low: +low.toFixed(6),
        close: +close.toFixed(6),
        volume: +volume.toFixed(4),
        buyVolume: +buyVolume.toFixed(4),
      })
    }
    data[s.name][res] = bars
  }
}

mkdirSync(dirname(OUT), { recursive: true })
writeFileSync(OUT, JSON.stringify({ symbols: SYMBOLS.map(s => s.name), data }))
console.log(`wrote ${OUT} (${SYMBOLS.length} symbols x ${Object.keys(RES_SECONDS).length} resolutions x ${COUNT} bars)`)
