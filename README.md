<p align="center">
  <img src="./assets/media/terminal.jpg" alt="Footprint chart, volume profile and tick heatmap built on GammaChart" width="100%" />
</p>

<h1 align="center">GammaChart</h1>

<p align="center">
  Candlestick chart library for trading products, with an orderbook depth heatmap, tick heatmap, footprint chart, TPO / market profile, volume profiles and order-flow indicators.
</p>

<p align="center">
  <a href="#features"><strong>Features</strong></a> ·
  <a href="./docs/README.md">Documentation</a> ·
  <a href="./examples/starter">Starter demo</a> ·
  <a href="./CHANGELOG.md">Changelog</a>
</p>

***

## Install

```bash
npm install gamma-chart
```

Or run it straight from this repository:

```bash
cd examples/starter && npm install && npm run dev     # http://localhost:5180
```

## Quick start

```javascript
import { createChartBridge } from 'gamma-chart'

const chart = await createChartBridge(canvas, { licenseKey })
chart.start()
```

## License key

The engine runs a free tier without a key: candles, volume and the basic drawing tools with a
small brand mark. A license key unlocks every feature — footprint, orderbook depth heatmap,
tick heatmap, TPO / market profile, volume profiles, DOM ladder, Time & Sales, options
analytics and custom indicators — with no watermark.

Keys are verified offline on the device; no network request is made. Put the key in
`examples/starter/.env.local`:

```
VITE_GAMMA_LICENSE_KEY=your-key
```

`createChartBridge` never rejects because of a license problem: an invalid key shows a notice
on the canvas, an expired key keeps working for its grace period and then runs the free tier.

## Features

| Area | Included |
|---|---|
| Chart types | Candles, hollow candles, bars, line, area, baseline, Heikin Ashi, columns, high-low, step line, line with markers; Renko, range, line break, Kagi and Point & Figure built from your bars; footprint with 29 ready-made styles; TPO chart with 26 ready-made styles |
| Price scale | Linear, logarithmic, percent; localized month names and number format |
| Order flow | Orderbook depth heatmap, footprint with stacked imbalances and a statistics table, liquidation heatmap, large trade bubbles, aggregated liquidations |
| Classic indicators | 27 built in: SMA, EMA, WMA, HMA, VWMA, MA ribbon and cross, Bollinger Bands, Keltner, Donchian, Ichimoku, Parabolic SAR, Supertrend, VWAP, MACD, Stochastic, Stochastic RSI, CCI, Williams %R, MFI, Momentum, ROC, ATR, ADX, OBV |
| Volume and profile | Volume, Volume Heatmap, VRVP, Volume Profile, Delta Profile, TPO / Market Profile with 11 ready-made styles, CVD, VPIN |
| Structure | RSI, EMA Structure, Gaussian VWAP Cloud, Smart Ranges |
| Derivatives | Open Interest, Funding Rate |
| Drawing | Trend lines, horizontals, channels, measure tools, text, emoji, images, brush, path; Fibonacci, positions, anchored VWAP, fixed-range profile, Elliott and chart patterns |
| Multi-chart | Crosshair, visible range and drawing sync, compare series, pane order and heights |
| Custom indicators | JavaScript plugin API |
| Side panels | Orderbook · Depth Profile, DOM Ladder with click trading, Tick Stream, Time & Sales tape |
| Options | GEX levels and profile on the chart, GEX heatmap behind the candles; GEX heatmap, gamma curve and IV surface engines |
| Interaction | Pan, zoom, pinch, crosshair, price-alert lines, marks, tooltips; keyboard shortcuts you can limit or turn off |

The library renders data you supply; it does not include market data, application UI
(toolbars, settings dialogs, symbol search) or alert delivery. The starter in
[`examples/starter`](./examples/starter) gives you that UI, ready to restyle.

## What you can build

- **Orderbook heatmap**: resting size by price over time behind the candles, from depth snapshots you supply.
- **Footprint**: bid × ask, delta and volume per price inside each bar, with stacked imbalances and ready-made styles.
- **TPO chart**: market profile sessions with POC, value area and levels.
- **Tick heatmap**: the order book as a heatmap over time, trades as bubbles.
- **Drawings**: the full drawing toolbar, saved and restored with the chart.
- **Frameworks**: React, Vue, Svelte or plain JavaScript; the package ships its TypeScript declarations.

## Documentation

- [docs/README.md](./docs/README.md) — overview and links to every guide in this repository.
- [examples/starter/README.md](./examples/starter/README.md) — the full terminal UI: toolbar, instrument search, timeframes, indicator dialog, watchlist, context menu, layouts and a 1 / 2 / 4 chart grid.
- [examples/datafeeds/README.md](./examples/datafeeds/README.md) — datafeed adapters and a Node backend template.
- API reference: [`packages/gamma-chart/dist/index.d.ts`](./packages/gamma-chart/dist/index.d.ts).

## Performance

Measured in Chrome with the GPU on, version 2.7.0. Times are CPU time per operation, the median of three fresh browser sessions; the GPU draws in parallel. A 60 Hz display allows 16.7 ms per frame.

| Measurement | Median | p95 |
|---|---|---|
| Download, engine and JavaScript (gzip / brotli) | 2.8 MB / 2.0 MB | — |
| Engine start: download from a local server and compile | 187 ms | — |
| First load of 50,000 bars, through the first frame | 27 ms | — |
| Frame, 100,000 bars loaded, default view | 0.2 ms | 0.8 ms |
| Frame with volume, RSI and EMA Structure | 0.2 ms | 0.5 ms |
| Pan frame | 0.2 ms | 0.9 ms |
| Crosshair frame | < 0.1 ms | 0.3 ms |
| Live candle update and frame | 0.2 ms | 0.6 ms |
| Heatmap column (400 price rows) and frame | 0.2 ms | 0.7 ms |
| Frame with all 100,000 bars on screen (zoomed fully out) | 51 ms | 83 ms |

## Browser support

Chrome and Edge 90+, Firefox 90+, Safari 15.4+, iOS Safari 15+, Android Chrome 90+.

## Desktop and mobile apps

The package runs in desktop apps built with Electron or Tauri and in mobile apps through a web
view: Capacitor, Cordova or React Native WebView. Native apps use the iOS and Android SDKs:
the same chart with Swift and Kotlin APIs, no web view.

- **iOS:** Swift Package Manager, `Package.swift`, product `GammaChart`.
- **Android:** Maven artifact `io.gammachart:gamma-chart`.

## Starter UI kit

The library draws charts; a terminal also needs a toolbar, instrument search, timeframes, an
indicator dialog, a watchlist, a right-click menu and saved layouts. Those are in
[`examples/starter`](./examples/starter) — plain JavaScript and CSS, MIT, with a 1 / 2 / 4
chart grid, a datafeed you repoint at your own data, an indicator dialog generated from each
indicator's schema, and a `destroy()` on every cell.

```bash
cd examples/starter && npm install && npm run dev
```

<p align="center">
  <img src="./assets/media/starter-chart.png" alt="GammaChart starter terminal" width="49%" />
  <img src="./assets/media/starter-panels.png" alt="GammaChart side panels" width="49%" />
</p>

## Versioning and support

- **Versioning.** [Semantic Versioning](https://semver.org/). Breaking changes only in major versions, listed in the [changelog](./CHANGELOG.md).
- **Self-hosted.** You serve `dist/`; the license key is verified offline. No telemetry, no runtime dependency on external servers.
- **Issues.** [github.com/fliang0099/gamma-chart/issues](https://github.com/fliang0099/gamma-chart/issues).

## License

MIT © 2026 FENG LIANG
