# gamma-chart

Candlestick chart engine for trading products: orderbook depth heatmap, tick heatmap,
footprint chart, TPO / market profile, volume profiles, DOM ladder, time & sales and
order-flow indicators. WebGL2 + WebAssembly, zero dependencies.

## Install

```bash
npm install gamma-chart
```

Or use it straight from this repository:

```json
{ "dependencies": { "gamma-chart": "file:../../packages/gamma-chart" } }
```

## Usage

```javascript
import { createChartBridge } from 'gamma-chart'

const chart = await createChartBridge(canvas, { licenseKey })
chart.start()
```

`createChartBridge` never rejects because of a license problem. Run the demo in
[`examples/starter`](../../examples/starter) to see every feature in action.

## Features

- Chart types: candles, hollow candles, bars, line, area, baseline, Heikin Ashi, columns,
  high-low, step line, line with markers; Renko, range, line break, Kagi and Point & Figure;
  footprint with 29 ready-made styles; TPO chart with 26 ready-made styles.
- Order flow: orderbook depth heatmap, footprint with stacked imbalances and statistics,
  liquidation heatmap, large trade bubbles, aggregated liquidations.
- 27 classic indicators, volume and profile studies (VRVP, Volume Profile, Delta Profile,
  TPO / Market Profile, CVD, VPIN), structure and derivatives indicators.
- Drawing tools, multi-chart sync, compare series, custom indicator plugin API.
- Side panels: Orderbook · Depth Profile, DOM Ladder with click trading, Tick Stream and
  Time & Sales.

## Browser support

Chrome and Edge 90+, Firefox 90+, Safari 15.4+, iOS Safari 15+, Android Chrome 90+.

## License

MIT © 2026 FENG LIANG
