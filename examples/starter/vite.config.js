import { copyFileSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const ROOT = dirname(fileURLToPath(import.meta.url))
const DIST = join(ROOT, 'node_modules/gamma-chart/dist')
// The orderbook, DOM ladder and tick panels paint in a worker, and the worker loads the
// engine from its own folder. Serve the package's dist files from one folder and point the
// panels at it with `workerPath`.
const SERVE_AT = 'gamma'

/** Copies `dist/` into `public/gamma/` on dev start and into the build output. */
function gammaAssets() {
  const copy = (to) => {
    mkdirSync(to, { recursive: true })
    for (const f of readdirSync(DIST)) copyFileSync(join(DIST, f), join(to, f))
  }
  return {
    name: 'gamma-chart-assets',
    buildStart() { copy(join(ROOT, 'public', SERVE_AT)) },
    closeBundle() { copy(join(ROOT, 'dist', SERVE_AT)) },
  }
}

export default defineConfig({
  plugins: [gammaAssets()],
  // The package resolves its engine file relative to itself; pre-bundling would move it.
  optimizeDeps: { exclude: ['gamma-chart'] },
  server: { port: 5180 },
})
