// Type definitions for gamma-chart.
// Everything declared here is the supported public API. Members that exist on
// the runtime objects but are not declared here are internal and may change
// in any release.

/** Numeric array input. */
export type NumArray = ArrayLike<number>;

// ── Module functions ────────────────────────────────────────────────────────

/** Create a chart on a canvas. */
export declare function createChartBridge(
  canvas: HTMLCanvasElement,
  options?: ChartBridgeOptions,
): Promise<ChartEngine>;

/** Start downloading and compiling the engine in the background. */
export declare function prefetchEngine(): void;

export declare function prefetchWasm(): void;

/** Cap the render rate of every chart on the page. */
export declare function setMaxFps(fps: number): void;

/** Mouse cursor over the plot: a thin cross (default), a bold cross with a dark edge, a dot, or the arrow. */
export type CursorType = 'cross' | 'bold_cross' | 'dot' | 'arrow';
/** Every cursor type, in the order of the `cursor_type` setting (0–3). */
export declare const CURSOR_TYPES: readonly CursorType[];
/** CSS `cursor` value a chart's canvas uses over the plot, for your own overlay on top of it. */
export declare function plotCursor(canvas: HTMLCanvasElement): string;

export interface ChartBridgeOptions {
  /** Signed license key. */
  licenseKey?: string | null;
  /** Alias of `licenseKey`. */
  key?: string | null;
  /** Bundle id for a mobile license (React Native / Capacitor / Cordova web view). */
  appId?: string;
  /** Chart keyboard shortcuts. */
  keyboard?: boolean | ChartKeyboardOptions;
  /** Touch: a long press raises the `contextmenu` chart / drawing events. */
  longPressContextMenu?: boolean;
  /** Where ChartEngine.setDefaultDrawingProps defaults live: `'local'` (localStorage, default) or `'none'` (memory only; store them yourself with `getAllDefaultDrawingProps`). */
  drawingDefaultsStorage?: 'local' | 'none';
}

/** A chart keyboard shortcut, by what it does. */
export type ChartKeyAction =
  | 'delete' | 'escape' | 'undo' | 'redo' | 'copy' | 'paste' | 'pan' | 'zoom' | 'autoScale' | 'axisLock';

/** The chart listens for `keydown` on `window` in the bubble phase, so a host capture listener (or any listener that calls `stopPropagation()`) runs first. */
export interface ChartKeyboardOptions {
  /** Default `true`. */
  enabled?: boolean;
  /** Only these shortcuts run; `null` = all. */
  keys?: ChartKeyAction[] | null;
  /** `'page'` (default): keys anywhere on the page except while a text field, select or editable element has focus. */
  scope?: 'page' | 'focus';
  /** Called before the chart acts on a key; return `false` to keep the chart out of it. */
  onKeyDown?: ((e: KeyboardEvent, action: ChartKeyAction) => boolean | void) | null;
}

/** License state as resolved on this device. */
export interface LicenseInfo {
  /** `'free'`, `'trial'`, `'standard'`, `'professional'` or `'enterprise'`. */
  plan: string;
  /** `false` when the signature, domain, platform or app id does not match. */
  valid: boolean;
  /** `true` when the key is past its expiry and the grace period; the chart runs the free tier. */
  expired?: boolean;
  /** `true` during the grace period after a paid key's expiry (7 days, 30 for an annual key); every plan feature still works. */
  grace?: boolean;
  /** End of the grace period, epoch seconds. */
  graceEndsAt?: number;
  /** `'web'`, `'desktop'`, `'mobile'` or `'any'`. */
  platform?: string;
  /** Why the key was refused or has expired. */
  error?: string;
  /** Renewal reminder during the grace period. */
  warning?: string;
  /** Set when the value passed is not a license key. */
  notice?: string;
  /** `true` when the chart shows the brand mark or the license badge. */
  watermark: boolean;
  /** Days until expiry; `Infinity` for the free tier and perpetual keys. */
  daysLeft?: number;
  /** Feature key → enabled for this plan. */
  features: Record<string, boolean>;
}

// ── Chart ───────────────────────────────────────────────────────────────────

/** 0 = Candles (every SeriesKind), 1 = Footprint, 2 = Renko built by the host from the tape, 3 = TPO profile chart. */
export type ChartType = 0 | 1 | 2 | 3;

/** How chart type 0 draws the main series. */
export type SeriesKind =
  | 'candles' | 'hollow' | 'bars' | 'line' | 'area' | 'baseline' | 'heikinAshi'
  | 'columns' | 'highLow' | 'stepLine' | 'lineWithMarkers'
  | 'renkoBars' | 'range' | 'lineBreak' | 'kagi' | 'pointFigure';

/** Chart type by name: a series kind (chart type 0) or `'footprint'` (1), `'renko'` (2), `'tpo'` (3). */
export type ChartTypeName = SeriesKind | 'footprint' | 'renko' | 'tpo';

/** Settings of the built types. */
export interface ChartTypeSettings {
  /** Price of one tick. */
  tickSize?: number;
  /** Bars of the ATR used for auto sizes. */
  atrLength?: number;
  renkoBoxSize?: number;
  renkoBoxTicks?: number;
  /** Show the counter-move reached while each brick formed. */
  renkoWicks?: boolean;
  /** `'close'` (default) or `'highLow'`. */
  renkoSource?: 'close' | 'highLow';
  rangeSize?: number;
  rangeTicks?: number;
  /** Lines a reversal must break. */
  lineBreakLines?: number;
  /** Reversal amount: a price, a percent, or ignored for `'atr'` (default). */
  kagiReversal?: number;
  kagiReversalType?: 'price' | 'percent' | 'atr';
  pnfBoxSize?: number;
  pnfBoxTicks?: number;
  /** Boxes a reversal needs. */
  pnfReversal?: number;
  pnfSource?: 'close' | 'highLow';
}

/** Colours and widths of the Line, Area, Baseline and Heikin Ashi kinds. */
export interface SeriesStyle {
  /** Line, Area and Baseline line colour. */
  lineColor?: string | null;
  /** 1–4 px. */
  lineWidth?: number;
  /** Area fill at the highest point of the line. */
  areaTopColor?: string | null;
  /** Area fill at the bottom of the pane. */
  areaBottomColor?: string | null;
  /** Baseline base price; `null` = close of the first visible bar. */
  baselinePrice?: number | null;
  /** Baseline line above / below the base. */
  baselineUpColor?: string | null;
  baselineDownColor?: string | null;
  /** Baseline fill at the far edge (fades toward the base). */
  baselineUpFillColor?: string | null;
  baselineDownFillColor?: string | null;
  /** Heikin Ashi bodies, borders and wicks. */
  haUpColor?: string | null;
  haDownColor?: string | null;
  haUpBorderColor?: string | null;
  haDownBorderColor?: string | null;
  haUpWickColor?: string | null;
  haDownWickColor?: string | null;
  /** Baseline base price line and its handle on the price axis. */
  baselineLineVisible?: boolean;
  baselineLineColor?: string | null;
  baselineLineStyle?: 'dashed' | 'solid' | 'dotted';
  baselineLineWidth?: number;
}

/** Result of a style setter: `rejected` lists keys that were unknown or had a bad value. */
export interface StyleResult {
  ok: boolean;
  rejected: string[];
}

/** `'off'`, the axis label only, the line only, or both (default). */
export type LastPriceMode = 'off' | 'label' | 'line' | 'both';

export interface LastPriceStyle {
  /** Default `'dashed'`. */
  lineStyle?: 'dashed' | 'solid' | 'dotted';
  /** 0.5–4 px. */
  lineWidth?: number;
  /** Line and label colour; `null` = up / down colour from the move against the previous close. */
  color?: string | null;
}

export interface BarCloseCountdownConfig {
  /** Show the time left in the bar under the last-price label. */
  enabled?: boolean;
  /** Your own wording, pushed about once a second. */
  text?: string;
}

export interface CandleStyle {
  kind?: SeriesKind;
  body?: boolean;
  border?: boolean;
  wick?: boolean;
  /** Color each bar by its close against the previous close. */
  prevClose?: boolean;
  /** Bars kind: draw high-low-close without the open tick. */
  barsHlc?: boolean;
  /** Bars kind: 1 px bars. */
  barsThin?: boolean;
}

export interface LastPriceLineConfig {
  enabled?: boolean;
  width?: number;
  dashLen?: number;
  gapLen?: number;
}

export interface HeatmapProfileStyle {
  /** Bar length cap as a fraction of the chart width (0.02–0.6). */
  width?: number;
  rowMode?: 'global' | 'custom';
  /** Rows per bar in `custom` mode. */
  ticks?: number;
  dataSource?: 'heatmap' | 'live' | 'both';
  gradeColors?: boolean;
  showValues?: boolean;
  /** `#RRGGBB` or `#RRGGBBAA`. */
  bidColor?: string;
  askColor?: string;
  textColor?: string;
}

/** A price-alert line drawn and dragged on the chart. */
export interface PriceAlertLevel {
  /** Positive integer you map back to your own alert id. */
  handle: number;
  price: number;
  /** Text drawn on the line at the left edge of the plot. */
  label?: string;
  /** CSS colour, alpha included (`#rrggbbaa`, `rgba()`). */
  color?: string;
  /** Default `'dashed'`. */
  lineStyle?: 'solid' | 'dashed' | 'dotted';
  /** CSS px, 1 to 4. */
  lineWidth?: number;
}

/** Pointer on a price-alert line: `onPriceAlertClick` / `onPriceAlertContextMenu`. */
export interface PriceAlertPointerEvent {
  handle: number;
  /** The line's price now (follows a drag in progress). */
  alertPrice: number;
  /** CSS px relative to the canvas. */
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  /** Price and time under the pointer. */
  price: number;
  time: number;
  pointerType: 'mouse' | 'touch';
  /** `null` for a touch tap. */
  originalEvent: MouseEvent | TouchEvent | null;
}

// ── Trading lines ──

export type TradeSide = 'buy' | 'sell';
export type OrderLineType = 'limit' | 'stop' | 'stop_limit' | 'take_profit' | 'stop_loss';
export type TradingLineStyle = 'solid' | 'dashed' | 'dotted';

/** Look shared by order and position lines. */
export interface TradingLineLook {
  /** Line and label accent. */
  color?: string;
  /** Default `'dashed'` for orders, `'solid'` for positions. */
  lineStyle?: TradingLineStyle;
  /** 0.5–4 px, default 1. */
  lineWidth?: number;
  /** `true` (default): the line spans the pane; `false`: it starts at the label. */
  extendLeft?: boolean;
  /** Price tag on the price axis, default `true`. */
  axisLabel?: boolean;
}

export interface OrderLineOptions extends TradingLineLook {
  /** Your order id. */
  id?: string | number;
  price: number;
  side: TradeSide;
  /** Default `'limit'`. */
  type?: OrderLineType;
  qty?: number;
  /** Shown in the label after the order type. */
  text?: string;
  /** Draggable, default `true`. */
  editable?: boolean;
  /** Shows the `×` cell, default `true`. */
  cancellable?: boolean;
  /** Shows the quantity cell, default `true`. */
  showQty?: boolean;
  onMove?: (price: number) => void;
  onMoveEnd?: (price: number) => void;
  onCancel?: () => void;
  onModify?: () => void;
  onClick?: (line: OrderLine) => void;
}

/** A working order on the chart. */
export interface OrderLine {
  readonly id: string;
  readonly kind: 'order';
  getPrice(): number;
  getQty(): number;
  getText(): string;
  isRemoved(): boolean;
  /** Also what to call when your broker refuses a move: put the line back at the old price. */
  setPrice(price: number): OrderLine;
  setQty(qty: number): OrderLine;
  setText(text: string): OrderLine;
  setSide(side: TradeSide): OrderLine;
  setType(type: OrderLineType): OrderLine;
  setStyle(style: TradingLineLook & { showQty?: boolean }): OrderLine;
  setEditable(editable: boolean): OrderLine;
  setCancellable(cancellable: boolean): OrderLine;
  /** Live while dragging, tick-snapped. */
  onMove(cb: ((price: number) => void) | null): OrderLine;
  /** Drag released at a new price. */
  onMoveEnd(cb: ((price: number) => void) | null): OrderLine;
  /** The `×` cell was clicked. */
  onCancel(cb: (() => void) | null): OrderLine;
  /** The label's text or quantity was clicked: open your modify ticket. */
  onModify(cb: (() => void) | null): OrderLine;
  /** Any click on the line or its label. */
  onClick(cb: ((line: OrderLine) => void) | null): OrderLine;
  /** Returns `false` when it was already removed. */
  remove(): boolean;
}

export interface PositionLineOptions extends TradingLineLook {
  id?: string | number;
  /** Average entry price. */
  price: number;
  side: TradeSide | 'long' | 'short';
  qty?: number;
  text?: string;
  /** Live P&L from the chart's last price, absolute and %, default `true`. */
  showPnl?: boolean;
  /** Drag the line out to place a TP / SL, and show the TP/SL button. */
  protect?: boolean;
  /** Shows the `×` (close) cell, default `true`. */
  closable?: boolean;
  /** Shows the reverse button, default `true`. */
  reversible?: boolean;
  /** Currency per 1.0 of price per unit of size (a futures multiplier), default 1. */
  valuePerPoint?: number;
  /** Your own P&L text; return a string. */
  formatPnl?: (pnl: number, percent: number) => string;
  onClose?: () => void;
  onReverse?: () => void;
  onTpSl?: () => void;
  onCreateBracket?: (e: { type: 'take_profit' | 'stop_loss'; price: number }) => void;
  onClick?: (line: PositionLine) => void;
}

export interface PositionLine {
  readonly id: string;
  readonly kind: 'position';
  getPrice(): number;
  getQty(): number;
  getSide(): TradeSide;
  /** P&L at the chart's last price; `null` before any candle. */
  getPnl(): { pnl: number; percent: number; lastPrice: number } | null;
  isRemoved(): boolean;
  setPrice(price: number): PositionLine;
  setQty(qty: number): PositionLine;
  setSide(side: TradeSide | 'long' | 'short'): PositionLine;
  setText(text: string): PositionLine;
  setShowPnl(show: boolean): PositionLine;
  setProtect(protect: boolean): PositionLine;
  setStyle(style: TradingLineLook & { closable?: boolean; reversible?: boolean; valuePerPoint?: number; formatPnl?: ((pnl: number, percent: number) => string) | null }): PositionLine;
  onClose(cb: (() => void) | null): PositionLine;
  onReverse(cb: (() => void) | null): PositionLine;
  onTpSl(cb: (() => void) | null): PositionLine;
  /** The line was dragged out and released: SL on the losing side of the last price, TP on the other. */
  onCreateBracket(cb: ((e: { type: 'take_profit' | 'stop_loss'; price: number }) => void) | null): PositionLine;
  onClick(cb: ((line: PositionLine) => void) | null): PositionLine;
  remove(): boolean;
}

export interface ExecutionOptions {
  id?: string | number;
  /** Unix seconds (milliseconds are accepted). */
  time: number;
  price: number;
  side: TradeSide;
  qty?: number;
  /** Short text next to the arrow. */
  text?: string;
  /** Hover text; `\n` breaks lines. */
  tooltip?: string;
  color?: string;
  onClick?: (e: Execution) => void;
}

export interface Execution {
  readonly id: string;
  readonly kind: 'execution';
  getPrice(): number;
  getTime(): number;
  isRemoved(): boolean;
  setText(text: string): Execution;
  setTooltip(text: string): Execution;
  setColor(color: string): Execution;
  onClick(cb: ((e: Execution) => void) | null): Execution;
  remove(): boolean;
}

export interface TradingLineInfo {
  id: string;
  kind: 'order' | 'position' | 'execution';
  price: number;
  side: TradeSide;
  qty: number;
  text: string;
  type?: OrderLineType;
  editable?: boolean;
  cancellable?: boolean;
  protect?: boolean;
  time?: number;
}

export interface TradingLinesOptions {
  /** Drag step. */
  tickSize?: number;
  /** Gap in px between a label and the price axis, default 12. */
  labelOffset?: number;
  /** Label text size in px, 8–20, default 10 (scaled by the chart's text size). */
  fontSize?: number;
  /** Button captions on position labels. */
  labels?: { tpsl?: string; reverse?: string };
}

export type DrawingTool =
  | 'trendline' | 'arrow' | 'arrowmarker' | 'hline' | 'verticalline' | 'channel'
  | 'measure' | 'pricerange' | 'dayrange' | 'circle' | 'pricelabel' | 'textnote'
  | 'arrowup' | 'arrowdown' | 'brush' | 'path' | 'elliott'
  // Professional and Enterprise:
  | 'fib' | 'fibext' | 'long' | 'short' | 'vwap' | 'frvp'
  | 'elliottauto' | 'elliottautorange' | 'elliottzigzag' | 'elliottzigzagrange'
  | 'xabcd' | 'cypher' | 'headshoulders' | 'abcd' | 'trianglepattern' | 'threedrives';

export type PriceScaleMode = 'linear' | 'log' | 'percent' | 'indexed';

/** `level` of a time-axis label: the calendar unit the tick starts. */
export type TimeLabelLevel = 'year' | 'month' | 'day' | 'time' | 'second';

export interface TimeFormatters {
  /** Time-axis label for UTC second `ts`. */
  axis?: (ts: number, level: TimeLabelLevel) => string;
  /** Crosshair time tag and tooltip time for UTC second `ts`. */
  crosshair?: (ts: number) => string;
}

export interface PriceFormat {
  /** Default `'price'`. */
  type?: 'price' | 'percent' | 'volume' | 'fraction';
  /** Decimals. */
  precision?: number | null;
  /** Smallest price step; labels and axis ticks snap to it (e.g. */
  minMove?: number | null;
  /** `'fraction'`: the denominator, e.g. */
  fraction?: number;
  /** `'fraction'`: parts of one 1/fraction unit, 1 | 2 | 4 | 8 (2 = halves: `101'165`). */
  fractionParts?: 1 | 2 | 4 | 8;
}

export interface PriceScaleMargins {
  /** Share of the price pane kept free above the data, 0–0.9. */
  top: number;
  /** Share kept free below the data, 0–0.9. */
  bottom: number;
}

export type PriceScaleSide = 'right' | 'left' | 'both';
/** `'right'` / `'left'`: that gutter's scale. */
export type SeriesPriceScaleId = 'right' | 'left' | `overlay-${string}`;
/** A compare series key, or a custom (overlay) indicator id from `addIndicator`. */
export type SeriesRef = string | number | { compare: string } | { indicator: number };

export interface SessionSpec {
  /** IANA zone, e.g. */
  timezone?: string;
  /** `'0930-1600'`, several ranges `'0930-1200,1300-1600'`, overnight `'1700-1600'`, per-range days `'0930-1600:23456'`, or `'24x7'`. */
  regular: string;
  /** Pre / post market, same format. */
  extended?: string | null;
  /** Trading days: `[1, 2, 3, 4, 5]` (0 = Sunday) or `'23456'` (1 = Sunday). */
  days?: number[] | string | null;
}

export interface SessionStyle {
  showBreaks?: boolean;
  /** CSS colour; `null` = the theme default. */
  breakColor?: string | null;
  /** CSS px, 0.5–4. */
  breakWidth?: number;
  breakStyle?: 'solid' | 'dashed' | 'dotted';
  shadeOutOfSession?: boolean;
  /** Shade of extended hours; `null` = the theme default. */
  extendedColor?: string | null;
  /** Shade outside every session; `null` = the theme default. */
  closedColor?: string | null;
  /** Multiplies both shades, 0–1. */
  opacity?: number;
}

export interface SessionInterval {
  /** UTC seconds. */
  open: number;
  close: number;
  kind: 'regular' | 'extended';
}

export type WatermarkPosition = 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';

export interface ChartWatermark {
  /** One or more lines (`\n`). */
  text?: string | null;
  /** URL or image element; `null` removes the image. */
  image?: string | CanvasImageSource | null;
  position?: WatermarkPosition;
  /** CSS px, 8–240. */
  fontSize?: number;
  /** Default `true`. */
  bold?: boolean;
  /** CSS colour; `null` = the theme text colour. */
  color?: string | null;
  /** 0–1. */
  opacity?: number;
  /** CSS px from the pane edge. */
  padding?: number;
  /** CSS px; default: the image's own size, at most 240 px wide. */
  imageWidth?: number;
  imageHeight?: number;
  /** Setting `text` or `image` makes it visible. */
  visible?: boolean;
}

export interface ChartLocale {
  /** 12 short month names, January first. */
  months?: string[] | null;
  /** 7 short weekday names, Sunday first; they lead the crosshair time label. */
  weekdays?: string[] | null;
  /** Default `'.'`. */
  decimalSeparator?: string;
  /** Thousands separator. */
  groupSeparator?: string;
}

export interface VisibleRange {
  /** Unix seconds. */
  from: number;
  to: number;
  priceLow: number;
  priceHigh: number;
}

export interface CrosshairSyncEvent {
  visible: boolean;
  /** Time under the cursor, Unix seconds (snapped by the magnet). */
  worldX: number;
  /** Price under the cursor. */
  worldY: number;
  /** Cursor height as a fraction of the pane, 0 at the top. */
  ratio: number;
}

/** One pane in `getPaneState()`. */
export interface PaneState {
  /** Pane key: `'main'` for the price pane, the same keys as getPaneOrder. */
  key: string;
  /** Its key in `paneRects()`; `null` when the pane names itself on the canvas. */
  legend: string | null;
  name: string;
  collapsed: boolean;
  maximized: boolean;
  /** `[x, y, w, h]` in canvas px: the pane body, or its header strip while collapsed. */
  rect: [number, number, number, number] | null;
  /** The pane's own scale; `null` for the price pane and for panes without one. */
  scale: (PaneScale & { /** The scale follows the data (no manual zoom / pan held). */ auto: boolean }) | null;
  /** What the pane allows now. */
  actions: PaneAction[];
  /** Indicator panes merged into this one, top to bottom. */
  members: PaneMember[];
}

export type PaneAction =
  | 'collapse' | 'expand' | 'maximize' | 'restore' | 'up' | 'down'
  | 'merge_up' | 'merge_down' | 'unmerge' | 'remove'
  | 'log' | 'linear' | 'invert' | 'upright' | 'auto';

/** An indicator pane merged into another pane: it draws in the host's body with its own scale. */
export interface PaneMember {
  key: string;
  /** Its key in `paneRects()` (its row sits under the host's). */
  legend: string | null;
  name: string;
  /** `['unmerge']`: back to a pane of its own, right under the host. */
  actions: PaneAction[];
}

/** A sub-pane's scale. */
export interface PaneScale {
  log: boolean;
  inverted: boolean;
}

export interface PaneHeights {
  /** Built-in panes by name (`rsi`, `oi`, `fr`, `cvd`, `vpin`, `aggLiq`, …): share of the chart height. */
  [pane: string]: number | Record<string, number> | undefined;
  /** Panes registered by id (Volume Heatmap, custom indicators, extra copies). */
  aux?: Record<string, number>;
}

/** A drawing type: a DrawingTool or any id from ChartEngine.listDrawingTools. */
export type DrawingType = DrawingTool | (string & {});
export type DrawingPropType = 'color' | 'number' | 'bool' | 'enum' | 'text' | 'levels' | 'colors';
export interface DrawingLevel {
  value: number;
  /** CSS colour. */
  color: string;
  visible: boolean;
}
/** Colours are CSS strings (`#rgb`, `#rrggbb`, `#rrggbbaa`, `rgb()`, `rgba()`); read back as `#rrggbb[aa]`. */
export type DrawingPropValue = string | number | boolean | DrawingLevel[] | string[];
export type DrawingProps = Record<string, DrawingPropValue>;
export interface DrawingPropSchema {
  key: string;
  type: DrawingPropType;
  /** What a new drawing of the type starts with (the type's factory look). */
  default: DrawingPropValue;
  /** `number`: values are clamped to [min, max] and snapped to `step` (0 = no snap). */
  min?: number;
  max?: number;
  step?: number;
  /** `enum` values. */
  options?: string[];
  /** Section for a properties dialog: `line`, `fill`, `text`, `labels`, `levels`, `extend`, … `points` = the drawing's own prices (not a style). */
  group: string;
}
/** `price` is NaN for a point that only has a time (vertical line, anchored VWAP). */
export interface DrawingPoint { time: number; price: number }
export interface ImageDrawingOptions {
  /** Top-left corner: Unix seconds and price. */
  time: number;
  price: number;
  /** Opposite corner; when both are set the image stretches between the two anchors. */
  time2?: number;
  price2?: number;
  /** CSS px at the current zoom, used without `time2` / `price2`. */
  width?: number;
  height?: number;
  /** Pane, as in `createDrawing`: 'main' (default), a built-in pane ('rsi', 'oi', 'cvd', …) or an indicator pane id. */
  pane?: string | number;
}
/** Host metadata on a drawing: a plain JSON object, at most 4 KB as JSON. */
export type DrawingMeta = Record<string, unknown>;
/** 5th argument of `createDrawing`. */
export interface CreateDrawingOptions {
  /** The caller's own id: non-empty, at most 128 bytes, no control characters, unique on the chart. */
  uid?: string;
  meta?: DrawingMeta | null;
}
export interface DrawingInfo {
  /** Numeric id on this chart only. */
  id: number;
  /** Stable id: same after export / import, save / load, undo / redo and on every chart a ChartSync shares it with. */
  uid: string;
  /** `null` when none. */
  meta: DrawingMeta | null;
  type: string;
  label: string;
  group: string | null;
  /** `'main'`, a built-in pane (`'rsi'`, …) or an indicator pane id. */
  pane: string;
  points: DrawingPoint[];
  /** Every declared prop with its value. */
  props: DrawingProps | null;
  locked: boolean;
  hidden: boolean;
  /** Paint order, 0 = bottom. */
  zIndex: number;
  selected: boolean;
  /** Stroke summary (older field). */
  style: { color: string | null; lineWidth: number; dashed: boolean; fill: string | null; text: string; fontSize: number | null };
  /** Points as a flat `[time, price, …]` list (older field). */
  anchors: Array<number | null>;
}
/** `drawingValueAt` result, in the drawing's pane units (price on the main pane). */
export interface DrawingValue {
  /** The drawing's main line: the line itself, a channel's middle, a pitchfork's median, a regression's fit. */
  value: number;
  /** Every line drawn at that time, highest first (channel: upper, middle, lower). */
  values: number[];
}
export interface DrawingToolInfo {
  /** Id for `startDrawing`, `createDrawing`, `getDrawingToolIcon`. */
  type: string;
  /** `trend` · `fib` · `gann` · `geometry` · `annotation` · `patterns`. */
  group: string;
  /** English name; translate by `type`. */
  label: string;
  /** Fixed point count, -1 when it takes `minPoints`..`maxPoints`. */
  points: number;
  minPoints: number;
  maxPoints: number;
  /** `detect`: hover finds the shape, a click commits it, press-drag frames the search range. */
  placement: 'click' | 'drag' | 'freehand' | 'detect' | 'detectrange';
  /** Needs a Professional license. */
  requiresFull: boolean;
  /** Drawing type this tool makes (differs for a placement mode such as `elliottauto`). */
  creates: string;
  /** Only the time of each point matters (vertical line, anchored VWAP). */
  timeOnly: boolean;
  /** Declared prop keys. */
  props: string[];
  /** Settings group this tool shares with every drawing of the group (`'fib'`, `'fibext'`, `'vwap'`, `'frvp'`, `'position'`, `'pattern'`, `'elliott'`), `null` when it has none. */
  settings: string | null;
  /** SVG markup coloured by `currentColor`. */
  icon: string;
}
export type DrawingEventType =
  | 'create' | 'remove' | 'move' | 'points' | 'props' | 'select' | 'deselect'
  | 'click' | 'dblclick' | 'contextmenu' | 'lock' | 'hide' | 'order' | 'meta';
export interface DrawingEvent {
  event: DrawingEventType;
  id: number;
  /** Stable id, see DrawingInfo.uid. */
  uid: string;
  type: string;
  label: string;
  /** Metadata at the time of the event; `meta` fires when it changes. */
  meta: DrawingMeta | null;
  /** `create` / `move` / `points`. */
  points?: DrawingPoint[];
  /** `props`. */
  props?: DrawingProps | null;
  /** `lock`. */
  locked?: boolean;
  /** `hide`. */
  hidden?: boolean;
  /** `order`. */
  zIndex?: number;
  /** Pointer events: canvas px, chart time / price, pane, page coordinates. */
  x?: number;
  y?: number;
  time?: number;
  price?: number;
  pane?: string | null;
  clientX?: number;
  clientY?: number;
  pointerType?: string;
  originalEvent?: MouseEvent | TouchEvent | null;
}
export interface DrawingPropsResult { ok: boolean; error: string | null }
export interface ChartPointerEvent {
  type: 'click' | 'dblclick' | 'contextmenu' | 'crosshair';
  /** `crosshair` only: false when the pointer left. */
  visible?: boolean;
  x: number;
  y: number;
  zone: number;
  pane: string | null;
  time: number;
  price: number;
  /** Value on the pane's own scale (sub-panes). */
  value: number;
  bar: { index: number; time: number; open: number; high: number; low: number; close: number; volume: number } | null;
  /** Drawing under the pointer, 0 when none (always 0 for `crosshair`). */
  drawingId: number;
  /** Price-alert line under the pointer, `null` when none. */
  alertHandle: number | null;
  /** Bar or timescale mark under the pointer, as ChartEngine.getMarkAt; `null` when none and for `crosshair`. */
  mark: { kind: 'bar' | 'timescale'; mark: BarMark | TimescaleMark } | null;
  /** Order, position or execution line under the pointer, as ChartEngine.tradingLineAt; `null` when none and for `crosshair`. */
  tradingLine: { id: string; kind: 'order' | 'position' | 'execution'; part: string } | null;
  clientX: number;
  clientY: number;
  /** `'touch'` for a long-press `contextmenu`. */
  pointerType: string;
  originalEvent: MouseEvent | TouchEvent | null;
}

export interface DrawingStyle {
  /** Stroke color, CSS hex. */
  hex?: string;
  r?: number;
  g?: number;
  b?: number;
  lineWidth?: number;
  dashed?: boolean;
  fontSize?: number;
}

/** OHLCV arrays handed to a custom indicator's `compute`: plain number arrays, oldest first. */
export interface CustomIndicatorOhlcv {
  length: number;
  /** Unix seconds. */
  timestamps: number[];
  open: number[];
  high: number[];
  low: number[];
  close: number[];
  volume: number[];
}

export interface CustomIndicatorContext {
  /** Reusable Float64Array of length `n` keyed by `key`. */
  f64(key: string, n: number): Float64Array;
}

/** Options of `box` / `auxPaneBox`. */
export interface CustomBoxOptions {
  bg?: string;
  border?: string;
  lineWidth?: number;
  dashed?: boolean;
}

/** Options of `label` / `auxPaneLabelXY`. */
export interface CustomLabelOptions {
  bg?: string;
  border?: string;
  /** Text color. */
  color?: string;
  fontSize?: number;
  lineWidth?: number;
  /** Used when `anchor` is `'none'`. */
  align?: 'left' | 'center' | 'right';
  /** `'below'`: the label sits above the point with a tail pointing down to it; `'above'` the reverse. */
  anchor?: 'none' | 'below' | 'above' | 'left' | 'right';
}

/** Draw calls available inside a custom indicator's `render`. */
export interface CustomIndicatorDraw {
  seriesLine(series: NumArray, color?: string, lineWidth?: number): void;
  seriesDashedLine(series: NumArray, color?: string, lineWidth?: number, dash?: number, gap?: number): void;
  /** Per-bar candles in price space; `NaN` skips a bar. */
  seriesCandles(open: NumArray, high: NumArray, low: NumArray, close: NumArray, bullColor?: string, bearColor?: string, wickColor?: string, width?: number): void;
  markerUp(index: number, price: number, color?: string, size?: number): void;
  markerDown(index: number, price: number, color?: string, size?: number): void;
  /** One shape per entry; `indices` and `prices` are parallel. */
  shape(indices: NumArray, prices: NumArray, opts?: { shape?: 'circle' | 'triangleUp' | 'triangleDown' | 'square' | 'diamond' | 'cross' | 'xcross' | 'arrowUp' | 'arrowDown'; color?: string; size?: number }): void;
  /** Connects time / price points; times in Unix seconds. */
  polylineWorld(times: NumArray, prices: NumArray, color?: string, lineWidth?: number, opts?: { dashed?: boolean; dash?: number; gap?: number }): void;
  /** `[startBar, endBar)` painted this frame; skip other bars in per-bar loops. */
  visibleBars(): [number, number];
  band(upper: NumArray, lower: NumArray, fillColor?: string): void;
  hline(price: number, color?: string, lineWidth?: number): void;
  marker(index: number, price: number, color?: string, radius?: number): void;
  text(index: number, price: number, text: string, color?: string, fontSize?: number, align?: 'left' | 'center' | 'right'): void;
  /** Time-anchored segment; times in Unix seconds. */
  line(t1: number, p1: number, t2: number, p2: number, color?: string, lineWidth?: number, dash?: number, gap?: number, extend?: number): void;
  vline(t: number, color?: string, lineWidth?: number, dash?: number, gap?: number): void;
  box(t1: number, p1: number, t2: number, p2: number, opts?: CustomBoxOptions): void;
  label(t: number, p: number, text: string, opts?: CustomLabelOptions): void;
  arrow(t1: number, p1: number, t2: number, p2: number, color?: string, lineWidth?: number, headSize?: number): void;
  /** Tints the bars from `startIndex` to `endIndex`; pass arrays to tint several ranges in one call. */
  bgColor(startIndex: number | NumArray, endIndex: number | NumArray, color?: string): void;

  // The indicator's own pane (`pane` option). `paneId` is `this.paneId` inside `render`.
  auxPaneSeriesLine(paneId: string, series: NumArray, color?: string, lineWidth?: number): void;
  auxPaneBand(paneId: string, upper: NumArray, lower: NumArray, fillColor?: string): void;
  auxPaneHline(paneId: string, value: number, color?: string, lineWidth?: number): void;
  /** Text at a value on the pane's right edge. */
  auxPaneLabel(paneId: string, value: number, text: string, color?: string, fontSize?: number, align?: 'left' | 'center' | 'right'): void;
  auxPaneLine(paneId: string, t1: number, v1: number, t2: number, v2: number, color?: string, lineWidth?: number, dash?: number, gap?: number, extend?: number): void;
  /** Also the way to draw histogram bars: one box per bar from 0 to the value. */
  auxPaneBox(paneId: string, t1: number, v1: number, t2: number, v2: number, opts?: CustomBoxOptions): void;
  auxPaneLabelXY(paneId: string, t: number, v: number, text: string, opts?: CustomLabelOptions): void;
  /** Value range of the pane. */
  setAuxPaneYRange(paneId: string, min: number, max: number): void;
  setAuxPaneName(paneId: string, name: string): void;
}

/** Classic pack type ids; any other registry id (`'rsi'`, `'vrvp'`, …) is accepted too. */
export type ClassicIndicatorTypeId =
  | 'sma' | 'ema' | 'wma' | 'hma' | 'vwma' | 'ma_ribbon' | 'ma_cross'
  | 'bollinger' | 'bb_percent_b' | 'bb_bandwidth' | 'keltner' | 'donchian'
  | 'ichimoku' | 'psar' | 'supertrend' | 'vwap'
  | 'macd' | 'stoch' | 'stoch_rsi' | 'cci' | 'williams_r' | 'mfi' | 'momentum' | 'roc'
  | 'atr' | 'adx' | 'obv';
export type BuiltinIndicatorTypeId = ClassicIndicatorTypeId | (string & {});

/** Params by camelCase key (`period`, `source`, `lineWidth`, `color`, …). */
export type BuiltinIndicatorParams = Record<string, number | boolean | string>;

export interface BuiltinIndicatorParam {
  key: string;
  type: 'bool' | 'int' | 'float' | 'color' | 'enum';
  group: string;
  min?: number;
  max?: number;
  step?: number;
  options?: Array<{ value: number | string; label: string }>;
  /** The row only applies while this expression of other keys holds (e.g. */
  enabledWhen?: string;
}

/** A ready-made look: pass `id` to the matching `set…Style`. */
export interface ChartStyle {
  id: string;
  /** Family used to group the list (`classic`, `heatmap`, `profile`, `signals`, …). */
  group: string;
  name: string;
  /** One line on what the look shows. */
  description: string;
}

export interface BuiltinIndicatorTemplate {
  id: string;
  name: string;
  /** One line on what the template shows (Volume / Delta Profile templates). */
  description?: string;
  params: BuiltinIndicatorParams;
}

export interface BuiltinIndicatorType {
  type: string;
  /** Draws in its own pane (otherwise on the price pane). */
  pane: boolean;
  /** Not included in this license. */
  locked: boolean;
  groups: string[];
  params: BuiltinIndicatorParam[];
  defaults: BuiltinIndicatorParams;
  templates: BuiltinIndicatorTemplate[];
  /** Data this type reads besides the candles; feed it with setBuiltinIndicatorData. */
  feeds: BuiltinIndicatorFeed[];
  /** ChartEngine.getBuiltinIndicatorReadout returns a result for it (`volume_profile`, `delta_profile`, `hvn_zones`, `absorption_prints`, `candle_projection`, `cme_delta`). */
  readout: boolean;
}

/** One data key of a built-in type: what the two arrays carry (`''` = not used). */
export interface BuiltinIndicatorFeed {
  key: string;
  a: string;
  b: string;
}

/** A single-copy overlay (orderbook heatmap, options GEX, MBO DOM, …) from ChartEngine.listChartOverlays. */
export interface ChartOverlay {
  id: 'volume' | 'orderbook_heatmap' | 'open_interest' | 'liq_heatmap' | 'dom_tape'
    | 'options_gex' | 'options_gamma_profile' | 'options_expected_move' | 'options_charm_heatmap' | 'options_gex_heatmap'
    | 'mbo_dom' | 'economic_events' | (string & {});
  /** Data you feed for it to draw: `''` (candles / the methods on its page), `'options'`, `'mbo'` or `'economic_events'`. */
  needs: '' | 'options' | 'mbo' | 'economic_events' | (string & {});
  /** Not included in this license. */
  locked: boolean;
  enabled: boolean;
  /** It has live numbers: ChartEngine.getChartOverlayReadout. */
  readout: boolean;
  groups: string[];
  params: BuiltinIndicatorParam[];
  defaults: BuiltinIndicatorParams;
}

/** One order block for ChartEngine.setMboDomOrders (9 numbers per block in the flat array). */
export type MboDomBlock = [side: 0 | 1, price: number, size: number, ageMs: number, orderCount: number, cancelVol: number, execVol: number, refills: number, peakVol: number];

export interface MboIceTrack { price: number; buy: boolean; firstMs: number; lastMs: number; absorbed: number; shown: number; refills: number; active: boolean }
export interface MboStopRun { t0: number; t1: number; lo: number; hi: number; buy: boolean; orders: number; qty: number }
export interface MboSweep { t: number; from: number; to: number; buy: boolean; levels: number; qty: number }

export interface CustomIndicatorConfig<P extends Record<string, unknown> = Record<string, unknown>, C = Record<string, NumArray>> {
  name: string;
  params?: P;
  /** `'overlay'` (default) draws on the price pane; any other string opens its own pane. */
  pane?: string;
  /** `false` (default): `compute` runs on load, on each new candle and on a param change. */
  calcOnEveryTick?: boolean;
  compute?(ohlcv: CustomIndicatorOhlcv, params: P, ctx: CustomIndicatorContext): C;
  /** Names and colours of the `compute` columns in the data window and legend. */
  outputs?: Record<string, { label?: string; color?: string; visible?: boolean }>;
  /** Called whenever the chart repaints; keep it to draw calls. */
  render(this: { params: P; readonly paneId: string | null }, draw: CustomIndicatorDraw, computed: C): void;
  /** Called when the indicator is removed. */
  dispose?(): void;
}

export type ObjectKind = 'series' | 'compare' | 'indicator' | 'customIndicator' | 'drawing';

/** Names one object in the tree. */
export interface ObjectRef {
  kind: ObjectKind;
  id: string | number;
}

export interface ObjectTreeNode extends ObjectRef {
  /** Readable default name; map `kind` + `id` to your own labels if you translate the panel. */
  title: string;
  /** Interval and chart type for the series, params for a custom indicator, text for a drawing. */
  subtitle: string;
  visible: boolean;
  /** Drawings only. */
  locked: boolean;
  removable: boolean;
  /** Paint order within the kind; higher paints on top. */
  zIndex: number;
  /** CSS color where the object has one (compare series, drawings), else `null`. */
  color: string | null;
  selected: boolean;
}

export interface ObjectTreePane {
  /** `'main'` for the price pane; pass the other ids to setPaneOrder / togglePaneMaximized. */
  id: string;
  title: string;
  /** Canvas CSS px; `null` while the pane takes no height (its only objects are hidden, or another pane is maximized). */
  rect: { x: number; y: number; w: number; h: number } | null;
  maximized: boolean;
  /** Series, compare series, built-in indicators, custom indicators, then drawings (front first). */
  objects: ObjectTreeNode[];
}

export interface ObjectTree {
  panes: ObjectTreePane[];
}

export interface ChartEngine extends SnapshotMethods<SnapshotOptions> {
  // Lifecycle
  /** Start the render loop. */
  start(): void;
  /** Stop the render loop; the last frame stays on the canvas. */
  stop(): void;
  /** Stop painting while data keeps loading, e.g. */
  pause(): void;
  /** Continue painting after pause(). */
  resume(): void;
  readonly isPaused: boolean;
  /** Re-read the canvas size. */
  resize(retries?: number): void;
  /** Release the engine, listeners and canvases. */
  destroy(): void;
  /** Draw one frame now instead of on the next animation frame. */
  renderFrameNow(): void;
  /** Render the current frame offscreen at `scale` × CSS size; `null` while paused or before the first layout. */
  captureFrame(scale?: number, options?: { hideLegend?: boolean }): HTMLCanvasElement | null;
  /** Show or hide the built-in loading indicator. */
  setLoading(on: boolean): void;

  // License
  /** Current license state. */
  readonly license: LicenseInfo;
  /** Swap the key without recreating the chart. */
  setLicenseKey(key: string | null): Promise<boolean>;

  // Candles
  /** Replace all candles. */
  setKlines(timestamps: NumArray, open: NumArray, high: NumArray, low: NumArray, close: NumArray, volume: NumArray): void;
  /** Same as setKlines but keeps the current pan and zoom. */
  setKlinesPreserveViewport(timestamps: NumArray, open: NumArray, high: NumArray, low: NumArray, close: NumArray, volume: NumArray): void;
  /** Add older candles in front of the loaded ones without moving the view. */
  prependKlines(timestamps: NumArray, open: NumArray, high: NumArray, low: NumArray, close: NumArray, volume: NumArray): void;
  appendKline(t: number, o: number, h: number, l: number, c: number, v: number): void;
  /** Bars whose X is not their time (range, volume and tick bars): after each appendKline, the bar's real Unix seconds, so the time axis and time-based studies read the true time. */
  appendRealTimestamp(realTs: number): void;
  /** prependKlines plus each prepended bar's real Unix seconds (range / volume / tick bars). */
  prependKlinesWithReal(timestamps: NumArray, open: NumArray, high: NumArray, low: NumArray, close: NumArray, volume: NumArray, realTs: NumArray): void;
  updateLastKline(t: number, o: number, h: number, l: number, c: number, v: number): void;
  /** Remove the last candle. */
  popLastKline(): boolean;
  getKlineCount(): number;
  /** Close of the last candle; `0` when no data is loaded. */
  getLastClose(): number;
  /** Bar length in seconds. */
  setCandleInterval(seconds: number): void;
  getCandleInterval(): number;
  /** Decimal places on the price axis, crosshair and tooltip. */
  setPrecision(decimals: number): void;
  /** Time-axis offset from UTC in seconds (e.g. */
  setTzOffsetSeconds(seconds: number): void;
  setKlineVisible(visible: boolean): void;
  getKlineVisible(): boolean;

  // Chart type and style
  /** Switch the chart type by number or by name. */
  setChartType(type: ChartType | ChartTypeName): void;
  /** Chart type number; use getChartTypeName for the series kind. */
  getChartType(): ChartType;
  getChartTypeName(): ChartTypeName;
  setCandleStyle(style: CandleStyle): void;
  /** Partial update; keys you leave out keep their value. */
  setSeriesStyle(style: SeriesStyle): StyleResult;
  /** Every key with the colour in use; `baselinePrice` is `null` on auto. */
  getSeriesStyle(): Required<{ [K in keyof SeriesStyle]: Exclude<SeriesStyle[K], undefined> }> | null;
  /** Settings of the built types; rebuilds the chart when one is on. */
  setChartTypeSettings(settings: ChartTypeSettings): StyleResult;
  /** Settings plus `resolved`: the sizes in price the loaded bars give. */
  getChartTypeSettings(): (Required<ChartTypeSettings> & { resolved: { renkoBoxSize: number; rangeSize: number; kagiReversal: number; pnfBoxSize: number } }) | null;
  /** Time bars loaded. */
  getSourceBarCount(): number;
  /** Base price the Baseline type is drawing (set, or the close of the first visible bar); NaN when it is not shown. */
  getBaselinePrice(): number;
  /** Called with the new price when the user drags the base-price handle on the price axis. */
  onBaselinePriceChange(cb: (price: number) => void): () => void;
  /** `'log'` stays linear while the visible prices are not all positive; `'percent'` labels the axis as % from the first visible close; `'indexed'` as 100 × price / base close (see setIndexedBaseTime). */
  setPriceScale(mode: PriceScaleMode): void;
  getPriceScale(): PriceScaleMode;
  /** Month / weekday names and number separators for the axes, the crosshair labels and the last-price tag. */
  setLocale(locale: ChartLocale): void;

  // Orderbook heatmap (Professional)
  /** Load a depth matrix, row-major `[rows × cols]`: `matrix[row * cols + col]`. */
  setHeatmap(matrix: NumArray, rows: number, cols: number, xStart: number, xStep: number, yStart: number, yStep: number): void;
  /** Append one snapshot column (`rows` values) at `timestamp`. */
  appendHeatmapColumn(values: NumArray, timestamp: number, yStart: number, yStep: number): void;
  /** Replace the newest column (the forming bar) instead of adding one. */
  updateLastHeatmapColumn(values: NumArray, yStart: number, yStep: number): void;
  /** The heatmap matrix as loaded, for replay or export; `null` when empty. */
  getHeatmapSnapshot(): { matrix: Float64Array; rows: number; cols: number; xStart: number; xStep: number; yStart: number; yStep: number } | null;
  /** Add older columns to the left; `matrix` is row-major `[rows × cols]`, oldest column first. */
  prependHeatmapColumns(matrix: NumArray, rows: number, cols: number, yStart: number, yStep: number): void;
  /** `prependHeatmapColumns` with one price origin per column: `yStarts.length === cols`, oldest first. */
  prependHeatmapColumnsAt(matrix: NumArray, rows: number, cols: number, yStarts: NumArray, yStep: number): void;
  /** Keep at most `max` live columns (oldest dropped). */
  setHeatmapMaxCols(max: number): void;
  /** Fixed intensity range; `(0, 0)` restores the adaptive range. */
  setHeatmapRange(min: number, max: number): void;
  clearHeatmapRange(): void;
  /** 0 Viridis, 1 Thermal, 2 Ocean, 3 Plasma, 4 Inferno, 5 Cyan Fire, 6 Green Glow, 7 Magma. */
  setHeatmapColorScheme(scheme: number): void;
  setHeatmapShowProfile(show: boolean): void;
  /** Side-profile bar length cap as a fraction of the chart width (0.02–0.6, default 0.15). */
  setHeatmapProfileWidth(fraction: number): void;
  /** Side-profile color intensity multiplier (about 0.5–2). */
  setHeatmapProfileBrightness(mul: number): void;
  setHeatmapProfileStyle(style: HeatmapProfileStyle): void;
  /** Current book for the side profile: flat `[price, size, isAsk(0|1)]` triplets. */
  setHeatmapProfileLiveDepth(flat: NumArray): void;
  clearHeatmapProfileLiveDepth(): void;
  /** Wall markers on the side profile, 10 numbers per wall: `[price, isResistance(0|1), status, strength(0–100), currentVol, peakVol, volumeUsd, volumeTrend, persistencePct(0–100), ageSec]`. */
  setHeatmapWalls(flat: NumArray, stride?: 10): void;
  clearHeatmapWalls(): void;
  /** Largest value of the full history you are about to load in chunks, so colors stay stable from the first chunk. */
  setHeatmapPrefetchRange(max: number): void;
  clearHeatmapPrefetchRange(): void;

  // Footprint (Professional) — switch with setChartType(1)
  /** Price width of one footprint row. */
  setFootprintTickSize(tick: number): void;
  /** Make room for `n` bars (call with the candle count after setKlines). */
  footprintEnsureLen(n: number): void;
  /** Add one trade to bar `barIndex`. */
  footprintAddTrade(barIndex: number, price: number, qty: number, isBuyerMaker: boolean, tsSec?: number): void;
  /** Flat trades, 5 numbers each: `[barIndex, price, qty, isBuyerMaker(0|1), tsSec]`. */
  footprintAddTradeBatch(flat: NumArray): void;
  /** Replace one bar with pre-aggregated rows (bid and ask volume per price). */
  footprintSetBar(barIndex: number, tickSize: number, prices: NumArray, bidVols: NumArray, askVols: NumArray, sideKnown?: boolean, trades?: NumArray | null, additive?: boolean): void;
  /** Shift the footprint rows right by `count` bars. */
  footprintPrependEmpty(count: number): void;
  footprintClear(): void;
  /** Cell content: 0 Bid×Ask, 1 Delta, 2 Volume, 3 Volume + Delta, 4 Centered Delta, 5 Centered Bid×Ask, 6 Bid/Ask, 7 None, 8 Trades, 9 Volume + Trades, 10 Time. */
  footprintSetDisplayMode(mode: number): void;
  footprintSetShowProfile(show: boolean): void;
  footprintSetShowSignals(show: boolean): void;
  /** Text size multiplier, 0.5–2. */
  footprintSetFontScale(scale: number): void;
  footprintSetStackedImbalanceEnabled(on: boolean): void;
  /** Imbalance ratio, 1.01–100 (2.3 = 230 %). */
  footprintSetStackedImbalanceRatio(ratio: number): void;
  /** Consecutive imbalanced rows that make a stack, ≥ 2. */
  footprintSetStackedImbalanceMinStack(rows: number): void;
  /** A cell facing no volume on the opposite side counts as imbalanced when its own volume is at least this percent of the bar's largest cell, 0–100 (default 10). */
  footprintSetStackedImbalanceZeroMinPct(pct: number): void;
  /** 0 = diagonal (bid vs the ask one row up), 1 = horizontal (same row). */
  footprintSetStackedImbalanceMode(mode: 0 | 1): void;
  /** Stop drawing stacks older than `bars`; 0 = all. */
  footprintSetStackedImbalanceMaxAge(bars: number): void;
  /** Statistics table under the footprint: one row per enabled statistic, one column per bar. */
  footprintSetClusterEnabled(on: boolean): void;
  footprintGetClusterEnabled(): boolean;
  /** Rows of the statistics table. */
  footprintSetClusterRows(volume: boolean, delta: boolean, deltaPct: boolean, sessionDelta: boolean): void;
  /** Total table height in CSS px; the user can also drag its top edge. */
  footprintSetClusterHeight(px: number): void;
  footprintGetClusterHeight(): number;
  /** Tint for negative delta in the table (`{ r, g, b }` 0–255); `null` uses the ask color. */
  footprintSetStatsNegColor(rgb: { r: number; g: number; b: number } | null): void;
  /** Ready-made footprint looks (Professional): Bid × Ask, Delta, Imbalance, Heatmap, Clusters, Profile Outline, … */
  listFootprintStyles(): ChartStyle[];
  /** Apply a footprint look by id. */
  setFootprintStyle(id: string): boolean;
  /** Last style applied with setFootprintStyle in this session, or `null`. */
  getFootprintStyle(): string | null;
  // Footprint settings — every row of the footprint settings panel
  /** Every footprint setting: groups, rows with their kind, range, choices and default. */
  getFootprintSettingsSchema(): SettingsSchema | null;
  /** Current value of every footprint setting, keyed as the schema's fields. */
  getFootprintSettings(): Record<string, boolean | number | string> | null;
  /** Apply some settings at once. */
  setFootprintSettings(partial: Record<string, unknown>): FootprintSettingsResult;
  /** Every footprint setting back to its default. */
  resetFootprintSettings(): FootprintSettingsResult;
  /** Ready-made footprint looks: group ids and presets; `tags` name what each turns on (`{ k, n }` id + count, or `{ t }` text). */
  getFootprintPresets(): { groups: string[]; presets: { id: string; group: string; content: number; menu: boolean; tags: ({ k: string; n?: number } | { t: string })[] }[] };
  /** Apply one preset by id; row size, bar type and text size stay. */
  applyFootprintPreset(id: string): boolean;

  // Chart settings — candles, themes, background, text, crosshair, zoom, price
  /** Every chart setting: groups, rows with their kind, range, choices, default, and the presets. */
  getChartSettingsSchema(): ChartSettingsSchema | null;
  /** Current value of every chart setting, keyed as the schema's fields (plus read-only keys the gates use). */
  getChartSettings(): Record<string, boolean | number | string> | null;
  /** Apply some settings at once; the chart repaints once. */
  setChartSettings(partial: Record<string, unknown> | string): ChartSettingsResult;
  /** Every chart setting back to its default. */
  resetChartSettings(): ChartSettingsResult;
  /** Apply one entry of `getChartSettingsSchema().presets` by id; `null` for an unknown id. */
  applyChartSettingsPreset(id: string): ChartSettingsResult | null;
  /** Lock view, per chart: ON = the wheel / a pinch on the plot zooms time only (price stays) and Ctrl + right-drag is off. */
  setLockView(on: boolean): void;
  getLockView(): boolean;
  /** Ctrl + right-drag on the price or volume pane zooms time (horizontal) and price (vertical). */
  setRightDragZoom(on: boolean): void;
  getRightDragZoom(): boolean;

  // Footprint data and state
  /** Bars the footprint holds; `-1` before the chart is ready. */
  footprintBarCount(): number;
  /** Empty one bar's cells; it draws as a candle until written again. */
  footprintClearBar(barIndex: number): void;
  /** Detect stacked imbalances again. */
  footprintRecomputeStackedImbalances(): void;
  /** Stacked-imbalance zones on the chart. */
  footprintStackedZoneCount(): number;
  /** Footprint signals on the chart (absorption, imbalance stack, delta divergence, exhaustion). */
  footprintSignalCount(): number;
  /** True when the last frame drew volume-only bars as candles because the cell content needs buy/sell sides. */
  footprintSideMissing(): boolean;
  /** Called when `footprintSideMissing` changes; `null` removes it. */
  onFootprintSideChange(cb: ((missing: boolean) => void) | null): void;
  /** Ready-made looks for the TPO chart (`setChartType('tpo')`, Professional). */
  listTpoChartStyles(): ChartStyle[];
  /** Apply a TPO chart look by id. */
  setTpoChartStyle(id: string): boolean;
  getTpoChartStyle(): string | null;

  // TPO chart — settings, bars, sessions and levels (with setChartType('tpo'))
  /** Every TPO chart setting. */
  getTpoChartSettingsSchema(): SettingsSchema | null;
  /** The current settings object. */
  getTpoChartSettings(): Record<string, unknown> | null;
  /** Apply a full or partial settings object (`{ levels: { poc: { show: true, extend: 'until_touched' } } }`). */
  setTpoChartSettings(partial: Record<string, unknown> | string): TpoSettingsResult;
  /** Every TPO setting back to its default. */
  resetTpoChartSettings(): TpoSettingsResult;
  /** Feed the profiles your own finer bars instead of the chart's candles. */
  setTpoChartBars(timestamps: NumArray, open: NumArray, high: NumArray, low: NumArray, close: NumArray, volume: NumArray, buy?: NumArray): void;
  /** Append a bar, or update it in place when `ts` equals the last bar's. */
  pushTpoChartBar(ts: number, open: number, high: number, low: number, close: number, volume: number, buy?: number): void;
  clearTpoChartBars(): void;
  getTpoChartBarCount(): number;
  /** Build the profiles from the chart's own candles again (the default source). */
  syncTpoChartFromKlines(): boolean;
  /** Instrument tick size; rows snap to a multiple of it. */
  setTpoChartTickSize(tick: number): void;
  /** Whether your bars carry buy/sell volume. */
  setTpoChartBidAskAvailable(available: boolean): void;
  /** Bar interval, in minutes, the current settings need for full detail. */
  getTpoChartRequiredBarMinutes(): number;
  /** Session length in minutes; `0` when sessions follow the bars. */
  getTpoChartSessionMinutes(): number;
  /** Session id under a canvas X (CSS px), or `-1`. */
  getTpoChartSessionAt(x: number): number;
  /** One session's POC, value area, range, volume, delta and auction marks, or `null`. */
  getTpoChartSession(id: number): TpoSessionInfo | null;
  /** Split one session into its time blocks (`true` / `false`), or `'clear'` to follow the settings. */
  setTpoChartSessionSplit(id: number, on: boolean | 'clear'): boolean;
  /** Merge a session with its neighbour: 0 left, 1 right, 2 both. */
  mergeTpoChartSession(id: number, side: 0 | 1 | 2): number;
  /** Undo every merge. */
  clearTpoChartMerges(): boolean;
  /** Your wording for the POC-shift reading in the tooltip, by key: `balanced`, `accept_up`, `unresolved_up`, `reject_up`, `accept_down`, `unresolved_down`, `reject_down`. */
  setTpoChartReadingLabels(byKey: Record<string, string>): void;

  // View and coordinates
  /** Show the latest bars and re-enable price auto-scale on every pane. */
  resetView(): void;
  resetPriceScale(): void;
  setYAutoScale(on: boolean): void;
  getYAutoScale(): boolean;
  /** Called after the frame in which price auto-scale turned off (the user dragged the price axis) or on (double-click on the axis, resetView, setYAutoScale). */
  onYAutoScaleChange(cb: ((on: boolean) => void) | null): () => void;
  /** Canvas CSS px → chart coordinates: `x` = time (Unix seconds), `y` = price. */
  screenToWorld(sx: number, sy: number): { x: number; y: number };
  /** Chart coordinates → canvas CSS px; `null` when the chart is not ready. */
  worldToScreen(x: number, y: number): { x: number; y: number } | null;
  getVisibleRange(): VisibleRange | null;
  /** Show `[from, to]` (Unix seconds); `priceLow` + `priceHigh` also fix the price range (auto-scale off). */
  setVisibleRange(from: number, to: number, range?: { priceLow?: number; priceHigh?: number }): boolean;
  /** Called after any frame in which the window moved (pan, zoom, price scale). */
  onVisibleRangeChange(cb: ((range: VisibleRange) => void) | null): void;

  // Label formats, price / time scale geometry, extra price scales, sessions, watermark
  /** Axis labels, crosshair tag, last price tag, legend and tooltip text. */
  setPriceFormatter(fn: ((price: number) => string) | null): void;
  /** Legend and tooltip volume. */
  setVolumeFormatter(fn: ((volume: number) => string) | null): void;
  /** `null` restores both. */
  setTimeFormatter(formatters: TimeFormatters | null): void;
  /** Ask the formatters again for every label, after their output changed for the same values. */
  refreshLabels(): void;
  /** Built-in price format without a callback. */
  setPriceFormat(format: PriceFormat | null): { rejected: string[] };
  getPriceFormat(): PriceFormat | null;
  /** The price / volume / time text the chart prints, for your own data window or tooltip. */
  formatPrice(price: number): string;
  formatVolume(volume: number): string;
  formatTime(ts: number): string;

  /** Free share above / below the auto-fitted data. */
  setPriceScaleMargins(margins: PriceScaleMargins | null): void;
  getPriceScaleMargins(): PriceScaleMargins | null;
  /** Fixed price range; turns auto-scale off. */
  setPriceRange(low: number, high: number): boolean;
  setPriceScaleInverted(on: boolean): void;
  getPriceScaleInverted(): boolean;
  invertPriceScale(on: boolean): void;
  isPriceScaleInverted(): boolean;
  /** Gutter of the main price scale (sub-panes follow it). */
  setPriceScaleSide(side: PriceScaleSide): void;
  getPriceScaleSide(): PriceScaleSide;
  /** Base bar of `setPriceScale('indexed')` (Unix seconds); `null` = the first visible bar. */
  setIndexedBaseTime(ts: number | null): void;
  getIndexedBaseTime(): number | null;

  /** Empty bar slots after the last bar, applied now and on every reset. */
  setRightOffset(bars: number | null): void;
  getRightOffset(): number | null;
  /** CSS px between bar centres; keeps the right edge. */
  setBarSpacing(px: number): boolean;
  getBarSpacing(): number;
  /** Zoom-out limit in px per bar; 0 = none. */
  setMinBarSpacing(px: number): void;
  getMinBarSpacing(): number;
  /** Locked: the time axis cannot be panned and zooming keeps the right edge. */
  setTimeScrollLocked(on: boolean): void;
  getTimeScrollLocked(): boolean;
  lockTimeScroll(on: boolean): void;
  /** Keep the first bar from leaving the left edge / the last bar (plus the right offset) from leaving the right edge. */
  setFixedEdges(edges: { left?: boolean; right?: boolean }): void;
  getFixedEdges(): { left: boolean; right: boolean };
  fixLeftEdge(on: boolean): void;
  fixRightEdge(on: boolean): void;

  /** Put a compare series or a custom overlay indicator on its own price scale. */
  setSeriesPriceScale(ref: SeriesRef, scale: SeriesPriceScaleId | null): boolean;
  getSeriesPriceScale(ref: SeriesRef): SeriesPriceScaleId | null;
  getSeriesPriceScales(): { compare: Record<string, SeriesPriceScaleId>; indicators: Record<string, SeriesPriceScaleId> };
  setSeriesPriceScales(map: { compare?: Record<string, SeriesPriceScaleId>; indicators?: Record<string, SeriesPriceScaleId> }): void;

  /** Trading sessions: break lines at each regular open and shading outside it. */
  setSessions(spec: SessionSpec | null): { ok: boolean; error?: string };
  getSessions(): SessionSpec | null;
  /** Datafeed helper: reads `session`, `session_extended`, `session_days` and `timezone` (also the label zone) of a symbol info. */
  setSymbolSession(info: { session?: string; session_extended?: string; session_days?: number[] | string; timezone?: string } | null): { ok: boolean; error?: string };
  setSessionStyle(style: SessionStyle): { rejected: string[] };
  getSessionStyle(): Required<SessionStyle> | null;
  setSessionBreaksVisible(on: boolean): void;
  getSessionBreaksVisible(): boolean;
  showSessionBreaks(on: boolean): void;
  /** Show only regular-session bars, without gaps; the time axis keeps their real times. */
  setHideOutOfSession(on: boolean): void;
  getHideOutOfSession(): boolean;
  /** `'regular'`, `'extended'` or `null` for UTC second `ts`. */
  isInSession(ts: number): 'regular' | 'extended' | null;
  /** Sessions touching `[from, to]` (UTC seconds); without a range, every interval the chart draws. */
  getSessionIntervals(from?: number, to?: number): SessionInterval[];
  /** Sessions computed elsewhere (a datafeed): flat `[open, close, kind, …]` UTC triples, kind 0 regular / 1 extended. */
  setSessionIntervals(flat: NumArray | null): void;
  /** IANA zone of the time-axis and crosshair labels; each bar uses its own offset, so labels stay right across a daylight saving change. */
  setTimezone(tz: string | null): void;
  getTimezone(): string | null;

  /** On-chart watermark behind the data; snapshots include it. */
  setWatermark(watermark: ChartWatermark | null): { rejected: string[]; ready: Promise<boolean> };
  /** `image` is the URL it was given, `null` for an element. */
  getWatermark(): Required<Omit<ChartWatermark, 'image'>> & { image: string | null };

  // Crosshair sync between charts
  /** Publisher side: called on every crosshair move and hide of this chart. */
  setCrosshairSyncHandler(cb: ((e: CrosshairSyncEvent) => void) | null): void;
  /** Receiver side: draw the crosshair at a peer's position. */
  setCrosshairAtWorldX(worldX: number, worldY: number, ratio: number): boolean;
  hideCrosshairExternal(): void;
  /** Pointer crosshair in canvas px. */
  addCrosshairListener(cb: (e: { visible: boolean; sx: number; sy: number; zone: number; pinned: boolean }) => void): () => void;

  // Sync by time (Unix seconds, wall clock)
  /** Chart x of a wall-clock time. */
  timeToChartX(time: number): number;
  chartXToTime(x: number): number;
  /** Bar index that contains `time` (bar open ≤ time < next open); -1 outside the loaded bars. */
  barIndexAtTime(time: number): number;
  /** Visible window by wall clock; `null` before data. */
  getVisibleTimeRange(): { from: number; to: number } | null;
  /** Show `[from, to]`. */
  setVisibleTimeRange(from: number, to: number): boolean;
  /** Show `[from, to]` exactly, past the loaded bars too (empty space shows there). */
  showTimeRange(from: number, to: number): { from: number; to: number; limited: 'minBars' | 'minBarSpacing' | null } | null;
  /** Called after a frame that moved the window. */
  addVisibleRangeListener(cb: (range: { from: number; to: number; source: 'user' | 'api' | 'data' }) => void): () => void;
  /** Pointer crosshair by wall clock. */
  addCrosshairTimeListener(cb: (e: CrosshairTimeEvent) => void): () => void;
  /** Crosshair on the bar that holds `time`; `price` sets the line when it is on this scale, else `ratio`. */
  setCrosshairTime(time: number, price?: number, ratio?: number): boolean;
  /** Called after a frame in which the user's drawings changed. */
  addDrawingsChangeListener(cb: () => void): () => void;

  // Panes — users drag a pane's top edge to resize it and double-click to fit its scale
  /** Top-to-bottom pane keys, hidden panes included. */
  getPaneOrder(): string[];
  /** Restore an order from getPaneOrder; unknown keys are dropped, missing ones appended. */
  setPaneOrder(keys: string[]): void;
  /** Maximize a pane, or restore the stack when it is already maximized. */
  togglePaneMaximized(key: string): boolean;
  /** Move a pane one step up (`-1`) or down (`1`) in the stack; false at an end or for an unknown key. */
  movePane(key: string, delta: -1 | 1): boolean;
  /** Key of the maximized pane, `''` when none. */
  maximizedPane(): string;
  /** Collapse a pane to its header strip (its height goes to the other panes) or expand it. */
  setPaneCollapsed(key: string, collapsed: boolean): boolean;
  /** Collapse an expanded pane, or expand a collapsed one. */
  togglePaneCollapsed(key: string): boolean;
  isPaneCollapsed(key: string): boolean;
  /** Collapsed pane keys, to save with the layout. */
  getCollapsedPanes(): string[];
  /** Restore saved collapsed panes; an empty list expands every pane. */
  setCollapsedPanes(keys: string[]): void;
  /** Every pane on screen, top to bottom, with what it allows now. */
  getPaneState(): PaneState[];
  /** Run one action `getPaneState()` lists for the pane; false when it is not offered now. */
  paneAction(key: string, action: PaneAction): boolean;
  /** Set a pane's log / inverted scale; false where the pane has no scale of its own. */
  setPaneScale(key: string, scale: Partial<PaneScale>): boolean;
  /** Scales of the panes that are not linear and upright, to save with the layout. */
  getPaneScales(): Record<string, PaneScale>;
  /** Restore saved scales; panes left out go back to linear and upright. */
  setPaneScales(scales: Record<string, PaneScale>): void;
  /** Merged panes as `{ [memberKey]: hostKey }`, to save with the layout. */
  getPaneHosts(): Record<string, string>;
  /** Restore saved merges after enabling the indicators; an empty map gives every pane its own again. */
  setPaneHosts(hosts: Record<string, string>): void;
  /** Double-click / double-tap on a pane body maximizes it, or restores the stack (on by default). */
  setPaneDoubleClick(on: boolean): void;
  /** Called after a canvas gesture changed a pane (`'maximize'` / `'restore'`), e.g. */
  onPaneAction(cb: ((action: 'maximize' | 'restore') => void) | null): void;
  /** Pane heights to save; `null` when no sub-pane is open. */
  getPaneHeights(): PaneHeights | null;
  /** Apply saved heights. */
  applyPaneHeights(heights: PaneHeights): void;
  /** Visible sub-panes in canvas px. */
  paneRects(): Record<string, { x: number; y: number; w: number; h: number }>;
  /** Called (at most once per frame) when the pane stack geometry changes. */
  onPaneLayoutChange(cb: (() => void) | null): void;

  // Compare series
  /** Add or replace a symbol drawn as a line over the main series, normalized at the anchor bar. */
  setCompareSeries(key: string, label: string, color: string, ts: NumArray, high: NumArray, low: NumArray, close: NumArray): void;
  removeCompareSeries(key: string): boolean;
  clearCompareSeries(): void;
  compareSeriesCount(): number;
  /** `lineWidth <= 0` keeps the current width. */
  setCompareSeriesStyle(key: string, color: string, lineWidth: number, visible: boolean): void;
  /** `anchorMode`: 0 first visible bar, 1 first loaded bar, 2 session start. */
  setCompareOverlay(anchorMode: 0 | 1 | 2, scaleMode: 0, percentAxis: boolean, showTags: boolean): void;
  /** Draw the main symbol as a close line like the compare series, instead of candles. */
  setCompareMainStyle(asLine: boolean, color: string): void;

  // Theme and colors
  setTheme(name: 'dark' | 'light'): void;
  getTheme(): 'dark' | 'light';
  setBackgroundColor(hex: string): void;
  /** Vertical gradient from the background color to `endHex`. */
  setBgGradient(enabled: boolean, endHex: string): void;
  setCandleBullColor(hex: string): void;
  setCandleBearColor(hex: string): void;
  setCandleBullBorderColor(hex: string): void;
  setCandleBearBorderColor(hex: string): void;
  setCandleBullWickColor(hex: string): void;
  setCandleBearWickColor(hex: string): void;
  setGridColor(hex: string, alpha?: number): void;
  setGridHVisible(visible: boolean): void;
  setGridVVisible(visible: boolean): void;
  setCrosshairColor(hex: string, alpha?: number): void;
  /** `'dashed'` (0), `'solid'` (1) or `'dotted'` (2). */
  setCrosshairStyle(style: 'dashed' | 'solid' | 'dotted' | 0 | 1 | 2): void;
  /** Line width in px, 0.5–4. */
  setCrosshairWidth(width: number): void;
  /** Snap the crosshair to OHLC: `'off'`, `'weak'` or `'strong'`. */
  setCrosshairMagnet(mode: 'off' | 'weak' | 'strong' | 0 | 1 | 2): void;
  /** Hide or show the crosshair lines, axis tags and quick-trade button. */
  setCrosshairVisible(on: boolean): void;
  isCrosshairVisible(): boolean;
  /** Mouse cursor over the plot. */
  setCursorType(type: CursorType | 0 | 1 | 2 | 3): void;
  getCursorType(): CursorType;
  setLastPriceLine(config: LastPriceLineConfig): void;
  /** Last price on the price axis. */
  setLastPriceMode(mode: LastPriceMode): void;
  getLastPriceMode(): LastPriceMode;
  setLastPriceStyle(style: LastPriceStyle): StyleResult;
  getLastPriceStyle(): Required<{ [K in keyof LastPriceStyle]: Exclude<LastPriceStyle[K], undefined> }> | null;
  /** Glide the last-price line, its axis tag and the live candle body toward each new price. */
  setLastPriceSmooth(enabled: boolean): void;
  /** Glide responsiveness: per-frame fraction toward the target (0.05 slow … 1.0 instant). */
  setLastPriceSmoothResponse(factor: number): void;
  /** Countdown under the last-price label (needs mode `'label'` or `'both'`). */
  setBarCloseCountdown(config: BarCloseCountdownConfig): void;
  /** Base font size in px for axis and label text. */
  setFontSize(size: number): void;
  setIndicatorsVisible(visible: boolean): void;
  setDrawingsVisible(visible: boolean): void;

  // Events
  /** Hover payload as a JSON string (`null` when the pointer leaves), plus the pointer position. */
  onTooltip(cb: ((json: string | null, sx: number, sy: number) => void) | null): void;
  /** Called after every painted frame. */
  onPostRender(cb: (() => void) | null): void;
  /** `true` while the user pans or zooms. */
  onGestureChange(cb: (busy: boolean) => void): () => void;
  readonly isChartBusy: boolean;

  // Drawings — every tool from listDrawingTools() answers the same calls
  /** Every tool a toolbar can offer, in toolbar order, with its SVG icon. */
  listDrawingTools(): DrawingToolInfo[];
  /** Declared props of a type, defaults included. */
  getDrawingPropsSchema(type: DrawingType): DrawingPropSchema[] | null;
  /** New drawing at `points`, styled by the type's defaults and `props`. */
  createDrawing(type: DrawingType, points: DrawingPoint[], props?: DrawingProps | null, pane?: string | number, opts?: CreateDrawingOptions): number;
  /** The drawing with this uid, `null` when none. */
  getDrawingByUid(uid: string): DrawingInfo | null;
  /** Replace the metadata; `null` clears it. */
  setDrawingMeta(id: number, meta: DrawingMeta | null): boolean;
  /** Image anchored to time and price on its pane (`pane`, default the main pane), its top-left corner at (`time`, `price`). */
  createImageDrawing(source: string | Blob | CanvasImageSource, options: ImageDrawingOptions): Promise<number>;
  /** The URL an image drawing was created from; `null` for a Blob / element source or another drawing. */
  getImageDrawingSource(id: number): string | null;
  /** `null` when the drawing does not exist. */
  getDrawing(id: number): DrawingInfo | null;
  /** Price of a line, ray, channel edge or pitchfork line at `time` (same time axis as the drawing's points), matching the drawn pixels on every price scale. */
  drawingValueAt(id: number, time: number): DrawingValue | null;
  /** Every drawing, back to front, in one engine call. */
  listDrawings(opts?: { props?: boolean }): DrawingInfo[];
  /** Change declared props (and `locked` / `hidden`) in one undo step; the whole patch is validated first. */
  setDrawingProps(id: number, patch: DrawingProps & { locked?: boolean; hidden?: boolean }): DrawingPropsResult;
  /** Move every point at once; the count must fit the type. */
  setDrawingPoints(id: number, points: DrawingPoint[]): boolean;
  getDrawingPoints(id: number): DrawingPoint[];
  /** Type id of a drawing, `''` when unknown. */
  getDrawingType(id: number): string;
  /** False when the drawing does not exist or is locked. */
  removeDrawing(id: number): boolean;
  /** One undo step. */
  removeAllDrawings(): void;
  /** Copy offset by `dx` / `dy` canvas px (default 30). */
  cloneDrawing(id: number, dx?: number, dy?: number): number;
  /** Paint order. */
  bringDrawingToFront(id: number): boolean;
  sendDrawingToBack(id: number): boolean;
  bringDrawingForward(id: number): boolean;
  sendDrawingBackward(id: number): boolean;
  /** A locked drawing cannot be moved, edited by the pointer or removed. */
  setDrawingLocked(id: number, locked: boolean): void;
  getDrawingLocked(id: number): boolean;
  lockAllDrawings(locked?: boolean): void;
  setDrawingHidden(id: number, hidden: boolean): void;
  getDrawingHidden(id: number): boolean;
  hideAllDrawings(hidden?: boolean): void;
  /** False when the drawing does not exist. */
  selectDrawing(id: number): boolean;
  deselectDrawing(): void;
  /** 0 when none. */
  getSelectedDrawing(): number;
  /** Arm a tool; the user places it with the pointer. */
  startDrawing(tool: DrawingType, props?: DrawingProps | DrawingStyle, opts?: { manualPlacement?: boolean }): void;
  cancelDrawing(): void;
  /** Tool armed for placement, or null. */
  getActiveDrawingTool(): string | null;
  /** Keep the tool armed after each placement until Esc / cancelDrawing. */
  setStayInDrawingMode(on: boolean): void;
  getStayInDrawingMode(): boolean;
  /** Snap placed and dragged points to the bar's open / high / low / close. */
  setDrawingMagnet(mode: 'off' | 'weak' | 'strong'): void;
  getDrawingMagnet(): 'off' | 'weak' | 'strong';
  /** Props every new drawing of `type` starts with (API and pointer); `null` clears them. */
  setDefaultDrawingProps(type: DrawingType, props: DrawingProps | null): boolean;
  /** Factory look plus the saved defaults; `null` for an unknown type. */
  getDefaultDrawingProps(type: DrawingType): DrawingProps | null;
  /** Every default set with `setDefaultDrawingProps`, by drawing type. */
  getAllDefaultDrawingProps(): Partial<Record<DrawingType, DrawingProps>>;
  /** Replace every default at once (`{}` clears them); the types refused are listed in `rejected`. */
  setAllDefaultDrawingProps(defaults: Partial<Record<DrawingType, DrawingProps>>): { ok: boolean; rejected: string[] };
  /** Settings a tool shares with every drawing of its group (levels and labels of every Fib, the profile of every FRVP, the box of every long / short): rows in the same shape as `getDrawingPropsSchema`. */
  getDrawingToolSettingsSchema(type: DrawingType): DrawingPropSchema[] | null;
  /** Current values of those settings, `null` when the tool has none. */
  getDrawingToolSettings(type: DrawingType): DrawingProps | null;
  /** Change some of them; every drawing of the group repaints. */
  setDrawingToolSettings(type: DrawingType, patch: DrawingProps): DrawingPropsResult;
  /** Back to the factory settings of the tool's group. */
  resetDrawingToolSettings(type: DrawingType): boolean;
  /** All drawings as a JSON string. */
  exportDrawingsJson(): string;
  /** Replace all drawings with a JSON string from exportDrawingsJson. */
  importDrawingsJson(json: string): void;
  /** One drawing as a JSON object string, `''` when unknown. */
  exportDrawingById(id: number): string;
  clearDrawings(): void;
  /** Drawing undo / redo: every create, edit, move, delete, lock, hide or order change is one step. */
  undo(): boolean;
  redo(): boolean;
  canUndo(): boolean;
  canRedo(): boolean;
  /** `cb(e)` for one drawing event, from API calls, the pointer and undo / redo alike; at most once per drawing and event per frame. */
  addDrawingListener(event: DrawingEventType, cb: (e: DrawingEvent) => void): () => void;
  /** Pointer events on the chart. */
  addChartListener(type: 'click' | 'dblclick' | 'contextmenu' | 'crosshair', cb: (e: ChartPointerEvent) => void | boolean): () => void;
  /** The "+" button beside the crosshair price on the price axis. */
  setQuickTradeBtnEnabled(on: boolean): void;
  /** `cb(price, clientX, clientY)` on a click of the "+": open your own menu there (order, alert, line). */
  setOnQuickTrade(cb: ((price: number, clientX: number, clientY: number) => void) | null): void;
  /** Touch: a long press (held 500 ms without moving, then lifted) raises `contextmenu` on the chart and on the drawing under it. */
  setLongPressContextMenu(on: boolean): void;
  /** Turn every chart keyboard shortcut on or off. */
  setKeyboardEnabled(on: boolean): void;
  isKeyboardEnabled(): boolean;
  /** Change the keyboard options at runtime; omitted fields keep their value. */
  setKeyboardOptions(opts: boolean | ChartKeyboardOptions): void;
  getKeyboardOptions(): { enabled: boolean; keys: ChartKeyAction[] | null; scope: 'page' | 'focus' };
  /** Older names of the calls above. */
  listShapeTools(): DrawingToolInfo[];
  /** Older name of `createDrawing`. */
  addShape(type: DrawingType, points: DrawingPoint[], props?: DrawingProps | null, pane?: number): number;
  getDrawingPropValues(id: number): DrawingProps | null;
  setDrawingPropValues(id: number, patch: DrawingProps): boolean;
  onDrawingComplete(cb: (() => void) | null): void;
  onDrawingCancel(cb: (() => void) | null): void;
  onDrawingEdited(cb: (() => void) | null): void;
  /** `id` is 0 when the selection is cleared. */
  onDrawingSelected(cb: ((id: number) => void) | null): void;
  /** Double-click on a drawing: canvas offset and page client coordinates. */
  onDrawingDblClick(cb: ((id: number, offsetX: number, offsetY: number, clientX: number, clientY: number) => void) | null): void;
  /** Add a trend line in chart coordinates. */
  addTrendline(t1: number, p1: number, t2: number, p2: number, r: number, g: number, b: number, lineWidth: number, dashed: boolean, pane?: number): number;
  addHorizontalLine(t: number, price: number, r: number, g: number, b: number, lineWidth: number, dashed: boolean, pane?: number): number;
  addVerticalLine(t: number, r: number, g: number, b: number, lineWidth: number, dashed: boolean, pane?: number): number;

  // Markers
  /** Triangle marker at `(timestamp, price)`. */
  addMarker(timestamp: number, price: number, isBid: boolean): number;
  removeMarker(id: number): void;
  clearMarkers(): void;
  selectMarker(id: number): void;
  deselectMarker(): void;
  /** Selected marker id; 0 when none. */
  getSelectedMarker(): number;
  onMarkerSelected(cb: ((id: number) => void) | null): void;

  // Bar marks and timescale marks
  /** Replace every bar mark. */
  setBarMarks(marks: BarMark[]): number;
  /** Add a bar mark, or replace the one with the same `id`. */
  addBarMark(mark: BarMark): string | number | null;
  removeBarMark(id: string | number): boolean;
  clearBarMarks(): void;
  /** Copies, sorted by time. */
  getBarMarks(): BarMark[];
  /** Replace every timescale mark. */
  setTimescaleMarks(marks: TimescaleMark[]): number;
  addTimescaleMark(mark: TimescaleMark): string | number | null;
  removeTimescaleMark(id: string | number): boolean;
  clearTimescaleMarks(): void;
  getTimescaleMarks(): TimescaleMark[];
  /** Keys left out keep their value. */
  setMarksOptions(options: MarksOptions): void;
  getMarksOptions(): Required<MarksOptions>;
  /** The mark drawn at canvas `(x, y)`, or `null`. */
  getMarkAt(x: number, y: number): { kind: 'bar' | 'timescale'; mark: BarMark | TimescaleMark } | null;
  /** Where a mark is drawn, in canvas px; `null` while it is off-screen. */
  getMarkPosition(kind: 'bar' | 'timescale', id: string | number): { x: number; top: number; bottom: number; bar: number | null } | null;
  /** Click or tap on a bar mark. */
  onBarMarkClick(cb: (mark: BarMark, e: MarkEvent) => void): () => void;
  onTimescaleMarkClick(cb: (mark: TimescaleMark, e: MarkEvent) => void): () => void;
  /** The pointer entered a mark (`null` when it left). */
  onMarkHover(cb: (hover: { kind: 'bar' | 'timescale'; mark: BarMark | TimescaleMark } | null) => void): () => void;

  // Data window
  /** Values of one bar: OHLCV, the change from the previous close and every indicator. */
  getDataWindow(barOrTime?: number | { time: number } | { bar: number }): DataWindow | null;
  /** Follows the crosshair and the live bar, at most once per frame. */
  onDataWindowChange(cb: (data: DataWindow) => void): () => void;

  // Legend
  /** Symbol, interval and exchange at the start of the legend row; `''` leaves a part out. */
  setOhlcLegendMeta(symbol: string, timeframe: string, exchange: string): void;
  /** Keys left out keep their value. */
  setLegendOptions(options: LegendOptions): void;
  getLegendOptions(): LegendOptions;
  /** What the legend shows now (hovered bar, else the last), for a legend of your own. */
  getLegendData(): LegendData | null;
  /** Follows the hovered bar and the live bar, at most once per frame. */
  onLegendDataChange(cb: (data: LegendData) => void): () => void;

  // Price alert lines
  /** Replace every alert line. */
  setPriceAlerts(levels: PriceAlertLevel[]): void;
  clearPriceAlerts(): void;
  /** The user dragged a line to a new price. */
  onPriceAlertMoved(cb: ((handle: number, price: number) => void) | null): void;
  /** The user clicked a line's remove button. */
  onPriceAlertRemove(cb: ((handle: number) => void) | null): void;
  /** Click on a line (not its remove button), or a tap on touch. */
  onPriceAlertClick(cb: ((handle: number, e: PriceAlertPointerEvent) => void) | null): void;
  /** Right-click on a line, or a long press on touch. */
  onPriceAlertContextMenu(cb: ((handle: number, e: PriceAlertPointerEvent) => void) | null): void;
  /** True while the user drags a line; hold back `setPriceAlerts` until it ends. */
  isPriceAlertDragging(): boolean;

  // Trading lines — drawn above drawings and custom indicators; the chart reports what the user asked for, your broker acts.
  /** `null` on bad input (the reason goes to console.warn). */
  createOrderLine(options: OrderLineOptions): OrderLine | null;
  /** Entry price with live P&L, close / reverse / TP-SL buttons, drag out to protect. */
  createPositionLine(options: PositionLineOptions): PositionLine | null;
  /** Fill arrow on the bar that contains `time`, with a hover tooltip. */
  createExecution(options: ExecutionOptions): Execution | null;
  /** Replace every order line: same `id` → updated in place (events kept), new → created, others → removed. */
  setOrderLines(orders: OrderLineOptions[]): OrderLine[];
  /** The order, position or execution with this id. */
  getTradingLine(id: string | number): OrderLine | PositionLine | Execution | null;
  /** What is under canvas px `(x, y)` in the last frame — e.g. */
  tradingLineAt(x: number, y: number): { id: string; kind: 'order' | 'position' | 'execution'; part: 'line' | 'label' | 'qty' | 'cancel' | 'close' | 'tpsl' | 'reverse' | 'execution' } | null;
  listTradingLines(): TradingLineInfo[];
  /** Remove every order, position and execution. */
  clearTradingLines(): void;
  /** Drag step, label offset, label text size and button captions. */
  setTradingLinesOptions(options: TradingLinesOptions): void;
  /** Hide or show every trading line; hidden lines take no input. */
  setTradingLinesVisible(visible: boolean): void;
  isTradingLinesVisible(): boolean;

  // Built-in indicators — data you supply is aligned to the candles by index
  // unless the method takes timestamps.

  enableVolume(): void;
  disableVolume(): void;
  isVolumeEnabled(): boolean;

  /** Open Interest (Professional). */
  enableOi(): void;
  disableOi(): void;
  isOiEnabled(): boolean;
  /** OI points at their own timestamps (Unix seconds). */
  setOiDataTs(timestamps: NumArray, values: NumArray): void;

  /** Funding Rate (Professional). */
  enableFundingRate(): void;
  disableFundingRate(): void;
  isFundingRateEnabled(): boolean;
  /** Primary funding series at its own timestamps (Unix seconds). */
  setFrBinanceData(timestamps: NumArray, rates: NumArray): void;
  /** Optional cross-venue average series. */
  setFrAggData(timestamps: NumArray, rates: NumArray): void;
  setFrShowAgg(show: boolean): void;

  /** Cumulative Volume Delta (Professional). */
  enableCvd(): void;
  disableCvd(): void;
  isCvdEnabled(): boolean;
  /** Taker-buy volume and total volume per candle. */
  setCvdData(takerBuyVolume: NumArray, totalVolume: NumArray): void;

  /** Volume profile on the right edge of the chart (Professional): the bars on screen, or the last days / weeks / sessions merged into one profile. */
  enableVrvp(): void;
  disableVrvp(): void;
  isVrvpEnabled(): boolean;
  setVrvpData(takerBuyVolume: NumArray, totalVolume: NumArray): void;
  /** Profile width as a percent of the chart width (4–45). */
  setVrvpWidthPct(pct: number): void;

  /** TPO / Market Profile overlay (Professional). */
  enableTpo(): void;
  disableTpo(): void;
  isTpoEnabled(): boolean;
  setTpoData(takerBuyVolume: NumArray, totalVolume: NumArray): void;
  /** Session length in minutes (1440 = daily). */
  setTpoPeriod(minutes: number): void;
  /** 0 TPO letters, 1 Volume profile, 2 both. */
  setTpoMode(mode: 0 | 1 | 2): void;
  /** Ready-made looks for the TPO profile overlay (Professional). */
  listTpoProfileStyles(): ChartStyle[];
  /** Apply a TPO profile look by id. */
  setTpoProfileStyle(id: string): boolean;
  getTpoProfileStyle(): string | null;

  // TPO profile overlay — settings
  /** Session length: 0 custom (`setTpoPeriod` minutes), 1 daily, 2 weekly, 3 monthly, 4 London, 5 New York, 6 Asia, 7 intraday. */
  setTpoPeriodKind(kind: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7): void;
  getTpoPeriodKind(): number;
  getTpoPeriod(): number;
  getTpoMode(): number;
  /** Minutes per letter (time block). */
  setTpoLetterMinutes(minutes: number): void;
  /** Initial balance length in minutes. */
  setTpoIbMinutes(minutes: number): void;
  /** Value area share in percent, 50–90 (default 70). */
  setTpoVaPct(pct: number): void;
  getTpoVaPct(): number;
  /** 0 blocks, 1 letters. */
  setTpoCellStyle(style: 0 | 1): void;
  getTpoCellStyle(): number;
  /** Block tint: 0 brightness bands, 1 one solid colour, 2 by row delta. */
  setTpoBlockColorMode(mode: 0 | 1 | 2): void;
  getTpoBlockColorMode(): number;
  /** Give every time block its own column instead of a packed profile. */
  setTpoSplitColumns(on: boolean): void;
  /** Profile fill brightness in percent, 20–200 (default 100). */
  setTpoProfileBrightness(pct: number): void;
  getTpoProfileBrightness(): number;
  /** Hide rows below this percent of the POC row; 0 = off. */
  setTpoThresholdPct(pct: number): void;
  getTpoThresholdPct(): number;
  setTpoPocLine(show: boolean): void;
  setTpoVaLines(show: boolean): void;
  /** Shade the value area across the session. */
  setTpoVaFill(on: boolean): void;
  setTpoIb(show: boolean): void;
  setTpoSinglePrints(show: boolean): void;
  /** Extend unfilled single-print runs to the right until price trades back in. */
  setTpoExtendSingles(show: boolean): void;
  /** Naked (untested) POC lines of earlier sessions. */
  setTpoNakedPoc(show: boolean): void;
  /** Tail marks at the profile extremes. */
  setTpoTails(show: boolean): void;
  /** Poor high / poor low marks. */
  setTpoPoorHl(show: boolean): void;
  /** Prior session high / low lines with PH / PL tags. */
  setTpoPhPl(show: boolean): void;
  /** Outline of the profile shape. */
  setTpoProfileShape(show: boolean): void;
  /** Vertical lines between sessions. */
  setTpoSessionLines(show: boolean): void;
  isTpoSessionLines(): boolean;
  /** Values (count, volume or delta) inside each row. */
  setTpoShowValues(show: boolean): void;
  isTpoShowValues(): boolean;
  /** Statistics box (range, IB, TPO count, volume, POC). */
  setTpoShowStats(show: boolean): void;
  isTpoShowStats(): boolean;
  /** Price level tags: high, IB high, open, IB low, mid, close, low. */
  setTpoShowLevels(show: boolean): void;
  isTpoShowLevels(): boolean;
  /** Profile signals and their labels. */
  setTpoSignals(show: boolean): void;
  isTpoSignals(): boolean;
  /** Size of labels, stats and tags: 0 small, 1 normal, 2 large, 3 extra large. */
  setTpoTextSize(size: 0 | 1 | 2 | 3): void;
  getTpoTextSize(): number;
  /** Size of letters and numbers inside the profile: 0 tiny, 1 small, 2 normal, 3 large, 4 extra large. */
  setTpoProfileTextSize(size: 0 | 1 | 2 | 3 | 4): void;
  getTpoProfileTextSize(): number;
  /** Volume profile shape (modes 1 and 2): 0 volume, 1 bid × ask, 2 delta. */
  setTpoVpType(type: 0 | 1 | 2): void;
  getTpoVpType(): number;
  /** Volume unit: 0 base units as traded, 1 notional (price × volume). */
  setTpoVolUnit(unit: 0 | 1): void;
  getTpoVolUnit(): number;
  /** Volume profile placement in mode 2: 0 right, 1 left, 2 behind. */
  setTpoVpPosition(pos: 0 | 1 | 2): void;
  getTpoVpPosition(): number;
  /** Volume profile width in mode 2, percent of the session column, 20–90. */
  setTpoVpWidth(pct: number): void;
  getTpoVpWidth(): number;
  /** Cool-to-hot colour ramp on the volume profile. */
  setTpoVpColorGrade(on: boolean): void;
  getTpoVpColorGrade(): boolean;
  /** Volume profile body: 0 solid, 1 bars, 2 border, 3 outline, 4 hollow, 5 blank. */
  setTpoVizMode(mode: 0 | 1 | 2 | 3 | 4 | 5): void;
  getTpoVizMode(): number;
  /** Colours, `#RRGGBB` or `#RRGGBBAA` per element: `profile`, `poc`, `va`, `vaFill`, `singlePrint`, `tailBuy`, `tailSell`, `poorHL`, `ib`, `vpBull`, `vpBear`, `volumeLabel`. */
  applyTpoColors(colors: Partial<Record<'profile' | 'poc' | 'va' | 'vaFill' | 'singlePrint' | 'tailBuy' | 'tailSell' | 'poorHL' | 'ib' | 'vpBull' | 'vpBear' | 'volumeLabel', string>>): void;
  /** Every colour back to the theme's. */
  resetTpoColors(): void;
  /** The level, grid, session and imbalance options as one object. */
  getTpoConfig(): Record<string, unknown> | null;
  /** Apply any part of the `getTpoConfig()` object; `{ ok, error? */
  setTpoConfig(patch: Record<string, unknown> | string): { ok: boolean; error?: string };

  // TPO profile overlay — sessions
  /** Session under a canvas X (CSS px), or `null`. */
  tpoSessionAt(x: number): number | null;
  /** Split one session into its time blocks: `true` / `false`, `'clear'` to follow the setting, `'toggle'` to flip. */
  setTpoSessionSplit(session: number, on: boolean | 'clear' | 'toggle'): boolean;
  isTpoSessionSplit(session: number): boolean;
  hasTpoSessionSplits(): boolean;
  clearTpoSessionSplits(): void;

  /** Large trade bubbles (Professional). */
  enableLargeTrades(): void;
  disableLargeTrades(): void;
  isLargeTradesEnabled(): boolean;
  /** Flat trades, 4 numbers each: `[tsSec, price, notionalUsd, isBuy(0|1)]`. */
  setLargeTradesData(flat: NumArray): void;
  pushLargeTrade(tsSec: number, price: number, notionalUsd: number, isBuy: 0 | 1): void;
  clearLargeTrades(): void;

  /** Aggregated liquidations histogram (Professional). */
  enableAggLiq(): void;
  disableAggLiq(): void;
  isAggLiqEnabled(): boolean;
  setAggLiqData(bars: Array<{ time: number; longUsd: number; shortUsd: number; longQty?: number; shortQty?: number; count?: number }>): void;
  pushAggLiqBar(tsSec: number, longUsd: number, shortUsd: number, longQty: number, shortQty: number, count: number): void;
  clearAggLiq(): void;

  /** VPIN (Professional). */
  enableVpin(): void;
  disableVpin(): void;
  isVpinEnabled(): boolean;
  setVpinData(takerBuyVolume: NumArray, totalVolume: NumArray): void;
  /** 5–500. */
  setVpinBucketSize(size: number): void;
  /** 5–200. */
  setVpinNumBuckets(n: number): void;
  /** 0.1–0.99. */
  setVpinThreshold(value: number): void;

  /** Smart Ranges, computed from the candles (Professional). */
  enableSmartRanges(): void;
  disableSmartRanges(): void;
  isSmartRangesEnabled(): boolean;

  /** EMA Structure, computed from the candles (Standard). */
  enableEmaStructure(): void;
  disableEmaStructure(): void;
  isEmaStructureEnabled(): boolean;

  /** Gaussian VWAP Cloud, computed from the candles (Standard). */
  enableGaussianVwapCloud(): void;
  disableGaussianVwapCloud(): void;
  isGaussianVwapCloudEnabled(): boolean;

  /** Volume Heatmap (Professional): one row per statistic under the chart, one cell per bar, colored by its rank. */
  enableVolumeHeatmap(): void;
  disableVolumeHeatmap(): void;
  isVolumeHeatmapEnabled(): boolean;
  /** Taker-buy volume and total volume per candle. */
  setVolumeHeatmapData(takerBuyVolume: NumArray, totalVolume: NumArray): void;
  /** Visible rows as bits: 1 CVD, 2 total volume, 4 relative volume, 8 delta, 16 delta %, 32 buy volume, 64 sell volume, 128 ΔOI, 256 liquidations, 512 long liquidations, 1024 short liquidations. */
  setVolumeHeatmapRows(mask: number): void;
  /** Pane height as a share of the chart, 0.05–0.5. */
  setVolumeHeatmapRatio(ratio: number): void;
  /** What a cell is ranked against: 0 day, 1 week, 2 visible bars, 3 all bars. */
  setVolumeHeatmapGrading(grading: 0 | 1 | 2 | 3): void;
  /** `mode` 0 diverging buy/sell pair, 1 single ramp; `scheme` 0–5. */
  setVolumeHeatmapPalette(mode: 0 | 1, scheme: number): void;
  /** Below 1 lifts small cells. */
  setVolumeHeatmapContrast(contrast: number): void;
  /** Numbers in the cells; `valueInQuote` shows volume × price. */
  setVolumeHeatmapDisplay(showValues: boolean, valueInQuote: boolean): void;
  /** Readout table in the pane corner. */
  setVolumeHeatmapShowTable(show: boolean): void;
  /** Hover tooltip; `style` 0 details, 1 mini chart. */
  setVolumeHeatmapTooltip(show: boolean, style: 0 | 1): void;
  /** CVD row: 0 restarts each UTC day, 1 runs over the whole history. */
  setVolumeHeatmapCvdAnchor(anchor: 0 | 1): void;
  /** Text size multiplier, 0.6–2. */
  setVolumeHeatmapTextSize(size: number): void;

  /** Liquidation heatmap (Professional): estimated liquidation levels from open interest, drawn behind the candles. */
  enableLiqHeatmap(): void;
  disableLiqHeatmap(): void;
  isLiqHeatmapEnabled(): boolean;
  setLiqHeatmapKlinesReady(ready: boolean): void;
  setLiqHeatmapHistoryReady(ready: boolean): void;
  /** Open interest for the heatmap at its own timestamps (Unix seconds). */
  setLiqHeatmapOiDataTs(timestamps: NumArray, values: NumArray): void;
  /** Drop the heatmap's own open interest; it falls back to setOiDataTs. */
  clearLiqHeatmapOiData(): void;
  /** Draw only levels from the last `bars` candles, 50–5000 (default 2500). */
  setLiqHeatmapLookbackBars(bars: number): void;
  /** Color strength multiplier. */
  setLiqHeatmapIntensity(mult: number): void;
  setLiqHeatmapPalette(index: number): void;
  /** Table of the nearest levels on the right. */
  setLiqHeatmapTable(on: boolean): void;

  /** Options GEX overlay (Enterprise): dealer-positioning levels and a per-strike profile on the price pane. */
  enableOptionsGex(): void;
  disableOptionsGex(): void;
  isOptionsGexEnabled(): boolean;
  clearOptionsGex(): void;
  /** Per-strike profile: flat `[strike, netGex, callOI, putOI, …]`. */
  setOptionsGexProfile(flat: NumArray): void;
  setOptionsGexAggregates(spot: number, gammaFlip: number, maxPain: number, netGex: number, atmIv: number, putCallOi: number, putCallVolume: number): void;
  /** `expectedMove` is a distance from spot. */
  setOptionsGexLevels(callWall: number, putWall: number, expectedMove: number, vannaFlip: number, charmFlip: number): void;
  /** Net gamma curve: flat `[price, value, …]`, ascending price. */
  setOptionsGexGammaCurve(flat: NumArray): void;
  /** Expiry markers: flat `[expiryUnixSec, openInterest, …]`. */
  setOptionsGexExpiries(flat: NumArray): void;
  /** Click on an expiry marker: `(index into the last setOptionsGexExpiries, clientX, clientY)`. */
  onOptionsGexExpiryClick(cb: ((index: number, clientX: number, clientY: number) => void) | null): void;
  /** Anchor the expected-move cone on the last candle when it has no anchor yet; `[time, price]` or `null`. */
  pinOptionsExpectedMoveAnchor(): [number, number] | null;
  setOptionsGexToggles(showGammaFlip: boolean, showMaxPain: boolean, showGexWalls: boolean, showOiWalls: boolean, showProfile: boolean, showTable: boolean): void;
  setOptionsGexShowLevels2(showCallPutWall: boolean, showExpectedMove: boolean, showVannaFlip: boolean, showCharmFlip: boolean, showRegimeRibbon: boolean): void;
  setOptionsGexShowGammaCurve(show: boolean): void;
  setOptionsGexShowExpiries(show: boolean): void;
  /** Largest GEX walls to label, 1–20. */
  setOptionsGexWallCount(count: number): void;
  /** Split the profile bars into call and put. */
  setOptionsGexProfileSplit(split: boolean): void;
  setOptionsGexProfileWidth(mult: number): void;
  setOptionsGexTextSize(size: number): void;
  /** When the options trade on another instrument than the chart (ETF options on a futures chart), pass that instrument's spot: levels are scaled by chart price / spot. */
  setOptionsGexScaleSpot(spot: number): void;

  /** Options GEX heatmap behind the candles (Enterprise): one column per snapshot. */
  enableOptionsGexHeatmap(): void;
  disableOptionsGexHeatmap(): void;
  isOptionsGexHeatmapEnabled(): boolean;
  /** One column at `tsMs` (milliseconds): flat `[strike, value, …]`. */
  pushOptionsGexHeatmapColumn(tsMs: number, flat: NumArray): void;
  clearOptionsGexHeatmap(): void;
  /** `signed` = diverging colors (net GEX); `label` names the value in the tooltip. */
  setOptionsGexHeatmapMetric(signed: boolean, label: string): void;
  setOptionsGexHeatmapScheme(scheme: number): void;
  setOptionsGexHeatmapOpacity(alpha: number): void;
  setOptionsGexHeatmapColorRange(lo: number, hi: number): void;
  /** Interpolate between strikes instead of flat blocks. */
  setOptionsGexHeatmapSmooth(smooth: boolean): void;
  setOptionsGexHeatmapShowValues(show: boolean): void;
  setOptionsGexHeatmapTextSize(size: number): void;
  /** Same as setOptionsGexScaleSpot, for the heatmap. */
  setOptionsGexHeatmapScaleSpot(spot: number): void;

  /** Recent GEX bursts as markers: flat `[strike, tsSecs, kind, action, z, …]` (up to 200). */
  setOptionsGexBursts(flat: NumArray): void;
  setOptionsGexBurstsScaleSpot(spot: number): void;
  clearOptionsGexBursts(): void;

  /** Gamma profile: per-expiry bars drawn at each expiry date. */
  enableOptionsGammaProfile(): void;
  disableOptionsGammaProfile(): void;
  isOptionsGammaProfileEnabled(): boolean;
  /** Every expiry in one push, flat: `[spot, nExpiries, (expirySecs, daysTo, netGex, gammaFlip, nStrikes, (strike, gex, dex, vex, cex, callOi, putOi, callPrem, putPrem) × nStrikes) × nExpiries]`. */
  setOptionsGammaProfileData(flat: NumArray): void;
  setOptionsGammaProfileScaleSpot(spot: number): void;
  clearOptionsGammaProfile(): void;

  /** Expected-move cone from the term structure. */
  enableOptionsExpectedMove(): void;
  disableOptionsExpectedMove(): void;
  isOptionsExpectedMoveEnabled(): boolean;
  /** `[spot, n, (expirySecs, daysTo, atmIvPct, expectedMove) × n]`; `atmIvPct` may be NaN, then IV is read from `expectedMove`. */
  setOptionsExpectedMoveData(flat: NumArray): void;
  /** `false` = the symbol has no options chain (a status line says so). */
  setOptionsExpectedMoveAvailable(on: boolean): void;
  /** Anchor for `anchorMode: 1` (attach): bar time + price; `0, 0` clears it. */
  setOptionsExpectedMoveAttach(ts: number, price: number): void;
  clearOptionsExpectedMove(): void;

  /** Charm heatmap (dealer hedge flow per hour, strike × time). */
  enableOptionsCharmHeatmap(): void;
  disableOptionsCharmHeatmap(): void;
  isOptionsCharmHeatmapEnabled(): boolean;
  /** One observed column at `tsSecs`: `[strike, usdPerHour, …]`. */
  pushOptionsCharmHeatmapColumn(tsSecs: number, flat: NumArray): void;
  /** The projected grid, replaced on each call. */
  setOptionsCharmHeatmapForecast(meta: NumArray, cells: NumArray): void;
  clearOptionsCharmHeatmapForecast(): void;
  setOptionsCharmHeatmapScaleSpot(spot: number): void;
  clearOptionsCharmHeatmap(): void;

  /** RSI (Standard): Wilder's RSI of the closes; overbought / oversold zones at 80–90 and 10–20. */
  enableRsi(): void;
  disableRsi(): void;
  isRsiEnabled(): boolean;
  /** Lookback in bars. */
  setRsiPeriod(period: number): void;
  /** EMA 9 of the RSI. */
  setRsiShowEma(show: boolean): void;
  /** WMA 45 of the RSI, with the fill between it and the RSI. */
  setRsiShowWma(show: boolean): void;
  setRsiLineColor(hex: string): void;
  setRsiLineWidth(width: number): void;

  // Custom indicators (Professional, Enterprise)
  /** Register a JavaScript indicator. */
  addIndicator<P extends Record<string, unknown>, C>(config: CustomIndicatorConfig<P, C>): number | null;
  removeIndicator(id: number): void;
  /** Merge params and recompute. */
  updateIndicatorParams(id: number, params: Record<string, unknown>): void;
  setIndicatorEnabled(id: number, enabled: boolean): void;
  /** Switch `calcOnEveryTick` on or off for a running indicator. */
  setIndicatorCalcOnEveryTick(id: number, on: boolean): void;
  /** `paneId`: the indicator's own pane, absent when it draws on the price pane. */
  listIndicators(): Array<{ id: number; name: string; params: Record<string, unknown>; enabled: boolean; paneId?: string }>;

  // Built-in indicators by type (classic pack: SMA, EMA, Bollinger, MACD, Stochastic, … and every registry indicator)
  /** Every type you can add, with its params schema, defaults and preset templates. */
  listBuiltinIndicatorTypes(): BuiltinIndicatorType[];
  /** Add one copy (add the same type as often as you like). */
  addBuiltinIndicator(type: BuiltinIndicatorTypeId, params?: BuiltinIndicatorParams): string | null;
  /** Merge params into a copy; it recomputes once. */
  setBuiltinIndicatorParams(id: string, patch: BuiltinIndicatorParams): { ok: boolean; rejected: string[] };
  /** Feed one of a type's `feeds` keys. */
  setBuiltinIndicatorData(target: string, key: string, a: NumArray, b?: NumArray): boolean;
  /** Taker-buy and total volume per bar, aligned with the candles (`NaN` taker-buy where the venue has no aggressor split). */
  setTakerBuyVolume(takerBuy: NumArray, total: NumArray): void;

  // Data for the indicators that read more than candles
  /** Trade signals for `live_signals`, replaced on each call. */
  setLiveSignalsData(flat: NumArray): void;
  clearLiveSignals(): void;
  /** Show the loading state until the first setLiveSignalsData. */
  setLiveSignalsLoading(loading: boolean): void;
  /** A correlated instrument for QSC's SMT divergence, slot 0 or 1: its own bar times (Unix s) and OHLC. */
  setQscSmtSeries(slot: 0 | 1, label: string, ts: NumArray, open: NumArray, high: NumArray, low: NumArray, close: NumArray): void;
  clearQscSmtSeries(slot: 0 | 1): void;
  /** RSI windows of other timeframes beside the chart. */
  setRsiMtfConfig(cfg: {
    on?: boolean; pos?: string; bars?: number; width?: number; bg?: number; offset?: number;
    slots?: Array<{ on?: boolean; tf: string; ema?: boolean; wma?: boolean; levels?: boolean; signals?: boolean; traps?: boolean; div?: boolean }>;
  } | string): void;
  /** Candles of slot `slot`'s timeframe (times in Unix s). */
  setRsiMtfSlotData(slot: number, ts: NumArray, open: NumArray, high: NumArray, low: NumArray, close: NumArray): void;
  /** Higher-timeframe RSI series that colour the RSI signal markers by agreement: `[{ ts: [Unix s…], rsi: [...] }, …]`. */
  setRsiMtfSeries(series: string): void;
  /** Aggregated-liquidation signals, replaced on each call: objects `{ type, side, time (ms), volumeUsd, ratio, confidence (0–1) }` with `type` 'spike' | 'capitulation' | 'cascade_start' | 'cascade_exhaustion' | 'imbalance' | 'silent_zone' and `side` 'long' | 'short' | 'neutral', or flat `[timeSec, kind 0–5, side 0–2, volumeUsd, ratio, confidence, …]`. */
  setAggLiqSignals(signals: Array<{ type: string; side?: string; time: number; volumeUsd?: number; ratio?: number; confidence?: number }> | NumArray): void;
  /** One more signal, same object shape; a repeat is ignored. */
  pushAggLiqSignal(signal: { type: string; side?: string; time: number; volumeUsd?: number; ratio?: number; confidence?: number }): void;
  getBuiltinIndicatorParams(id: string): BuiltinIndicatorParams | null;
  removeBuiltinIndicator(id: string): boolean;
  /** Hide or show a copy without removing it: it stops drawing and its pane folds away; settings, data and read-out stay. */
  setBuiltinIndicatorVisible(id: string, visible: boolean): boolean;
  isBuiltinIndicatorVisible(id: string): boolean;
  /** Every copy on the chart. */
  listBuiltinIndicators(): Array<{ id: string; type: string; params: BuiltinIndicatorParams }>;
  /** Computed outputs of a copy (keys per type, see the docs). */
  getBuiltinIndicatorValues(id: string, barIndex: number): Record<string, number | null> | null;
  getBuiltinIndicatorValues(id: string): Record<string, Array<number | null>> | null;
  /** Structured result of a copy whose type has `readout: true`: `{ profiles: ProfileReadout[] }` for `volume_profile` / `delta_profile`, HvnZonesReadout for `hvn_zones`, AbsorptionPrintsReadout for `absorption_prints`, CandleProjectionReadout for `candle_projection`, CmeDeltaReadout for `cme_delta`. */
  getBuiltinIndicatorReadout(id: string, options?: { developing?: boolean }): { profiles: ProfileReadout[] } | HvnZonesReadout | AbsorptionPrintsReadout | CandleProjectionReadout | CmeDeltaReadout | null;
  /** Results of chart gestures kept on a copy and saved with the chart state. */
  getBuiltinIndicatorState(id: string): Record<string, unknown> | null;
  /** Set them back, e.g. */
  setBuiltinIndicatorState(id: string, state: Record<string, unknown>): { ok: boolean; rejected: string[] };
  /** The Volume Profile session under chart x (CSS px), with what can be merged or split there; `null` off every profile. */
  getVolumeProfileAt(x: number): { id: string; start: number; canMergePrev: boolean; canMergeNext: boolean; canSplitPrev: boolean; canSplitNext: boolean; hasMerges: boolean } | null;
  /** Merge or split the session under chart x of copy `id`; `'reset'` drops every merge. */
  mergeVolumeProfile(id: string, x: number, action: 'mergePrev' | 'mergeNext' | 'splitPrev' | 'splitNext' | 'reset'): boolean;
  /** Your wording for the CME Volume Delta pane, tooltip and read: an object keyed by CME_DELTA_LABEL_KEYS, or `(key) => text`. */
  setCmeDeltaLabels(labels: Record<string, string> | ((key: string) => string)): void;
  getBuiltinIndicatorTemplates(type: BuiltinIndicatorTypeId): BuiltinIndicatorTemplate[];
  /** Inputs back to defaults (colours and text size kept), then the template on top. */
  applyBuiltinIndicatorTemplate(id: string, templateId: string): boolean;
  /** Height of a copy's own pane, as a share of the chart (0.05–0.8). */
  setBuiltinIndicatorPaneHeight(id: string, ratio: number): void;
  /** Engine pane key of a copy (as in `paneRects()`), `''` for a price-pane copy. */
  builtinIndicatorPaneKey(id: string): string;
  /** Language of the on-chart read and tooltips: `'en' | 'vi' | 'ja' | 'zh'`, or your own `{ key: text }`. */
  setBuiltinIndicatorLocale(locale: 'en' | 'vi' | 'ja' | 'zh' | Record<string, string>): boolean;
  /** Every translatable string of the read, `{ key: english }`. */
  getBuiltinIndicatorLabelKeys(): Record<string, string>;

  // Single-copy overlays: orderbook heatmap, liquidation heatmap, DOM Tape, options family, MBO DOM, …
  /** Every overlay with its settings schema, defaults and the data it `needs`. */
  listChartOverlays(): ChartOverlay[];
  /** Returns the resulting state: `false` when the overlay is locked or unknown. */
  setChartOverlayEnabled(id: ChartOverlay['id'], on: boolean): boolean;
  isChartOverlayEnabled(id: ChartOverlay['id']): boolean;
  getChartOverlaySettings(id: ChartOverlay['id']): BuiltinIndicatorParams | null;
  /** Merge settings; the chart repaints once. */
  setChartOverlaySettings(id: ChartOverlay['id'], patch: BuiltinIndicatorParams): { ok: boolean; rejected: string[] };
  /** Live numbers of an overlay whose `readout` is true, `null` otherwise. */
  getChartOverlayReadout(id: ChartOverlay['id']): Record<string, number> | null;

  // Economic calendar (overlay `economic_events`). Settings: `setChartOverlaySettings('economic_events', …)`.
  /** Load the calendar, replacing the previous one. */
  setEconomicEventsData(flat: NumArray, labels: string): void;
  clearEconomicEvents(): void;
  /** A free image id, for ChartEngine.registerImage (economic-event flags). */
  nextImageId(): number;
  /** Store an image under `id`; resolves `false` when it fails to decode. */
  registerImage(id: number, source: Blob | CanvasImageSource): Promise<boolean>;
  unregisterImage(id: number): boolean;

  // DOM Tape strip (book + tape at the right edge). Settings: `setChartOverlaySettings('dom_tape', …)`.
  enableDomTape(): void;
  disableDomTape(): void;
  isDomTapeEnabled(): boolean;
  /** One depth snapshot: flat `[price, qty, …]`, bids descending, asks ascending. */
  pushBookDomTape(tMs: number, bids: NumArray, asks: NumArray, mid: number): void;
  /** One print. */
  pushTradeDomTape(tMs: number, price: number, qty: number, side: 0 | 1): void;
  /** Batch of prints: `[tMs, price, qty, side, …]`. */
  pushTradesFlatDomTape(flat: NumArray): void;
  /** A liquidation print; `long` = a liquidated long. */
  pushLiqDomTape(tMs: number, price: number, usd: number, long: boolean): void;
  setDomTapeTickSize(tick: number): void;
  /** Your clock, once per frame while the strip is on, so the live edge moves on a quiet book. */
  setDomTapeNow(nowMs: number): void;
  /** Symbol / venue switch: drops the book, the tape and the live edge. */
  clearDomTape(): void;
  clearLiqDomTape(): void;
  /** Your microstructure read for the strip: spoof score and VPIN, each 0–1; `nowMs` stamps freshness (a stale feed reads `—`). */
  setDomTapeMicro(spoof: number, vpin: number, nowMs: number): void;
  /** Wall levels you detected, flat `[price, qty, …]` per side. */
  setDomTapeWalls(bids: NumArray, asks: NumArray): void;
  /** Liquidity gaps, flat `[fromPrice, toPrice, …]` per side. */
  setDomTapeGaps(bids: NumArray, asks: NumArray): void;
  /** Size-weighted centre of the book. */
  setDomTapeCom(price: number): void;
  /** The trader dragged the strip's width: `cb(widthPct)`. */
  onDomTapeWidthResized(cb: ((widthPct: number) => void) | null): void;

  // MBO DOM (one block per resting order). Settings: `setChartOverlaySettings('mbo_dom', …)`.
  enableMboDom(): void;
  disableMboDom(): void;
  isMboDomEnabled(): boolean;
  /** Price band `[lo, hi]` to publish orders for (follows zoom); `null` before the first frame. */
  mboDomPriceWindow(): NumArray | null;
  /** Order blocks to ship per price level (the `max_blocks` setting). */
  mboDomMaxBlocks(): number;
  /** Flat MboDomBlock × N: side (0 bid, 1 ask), price, size, age in ms, order count, then the level's cancelled / executed volume, refill count and peak volume (set on the level's first block, 0 on the others). */
  setMboDomOrders(flat: NumArray): void;
  /** `nativeL3`: the venue sends real order ids; `live`: the feed is streaming. */
  setMboDomStatus(nativeL3: boolean, live: boolean): void;
  clearMboDom(): void;

  // Iceberg (built-in `iceberg` type) and MBO trackers (`mbo_ice`, `mbo_stops`, `mbo_sweeps`): settings through
  // setBuiltinIndicatorParams, data here. Each call replaces the previous set.
  setIcebergLevels(levels: TickIcebergLevel[]): void;
  setIcebergFilter(minMultiple: number, minNotionalUsd: number, showExhausted: boolean): void;
  setMboIceTracks(tracks: MboIceTrack[]): void;
  setMboStopRuns(runs: MboStopRun[]): void;
  setMboSweeps(sweeps: MboSweep[]): void;
  clearMboEvents(): void;

  // Save and load
  /** The whole chart as plain JSON: style, indicators, drawings, panes, view. */
  saveChartState(options?: ChartStateSaveOptions): ChartState;
  /** Apply a saved state to the loaded data in one pass, without undo steps. */
  loadChartState(state: ChartState | string, options?: ChartStateLoadOptions): ChartStateLoadResult;
  /** `cb(state)` once the chart has been still for `delay` ms (default 500) after a change that alters the saved state. */
  onChartStateChange(cb: (state: ChartState) => void, options?: ChartStateSaveOptions & { delay?: number }): () => void;
  /** Params of one indicator (`'rsi'`, a copy id or a custom indicator id), without instrument-sized values. */
  saveIndicatorTemplate(ref: string | number): IndicatorTemplate | null;
  /** Apply a template to an indicator of the same type; a built-in that is off is turned on. */
  applyIndicatorTemplate(ref: string | number, template: IndicatorTemplate): TemplateApplyResult;
  /** Style of one drawing (no text, no points). */
  saveDrawingTemplate(id: number): DrawingTemplate | null;
  /** A drawing id restyles that drawing; a tool type makes it that tool's default style. */
  applyDrawingTemplate(target: number | string, template: DrawingTemplate): TemplateApplyResult;
  /** The look and the indicators, without symbol, drawings, view or display settings, and without values sized to one instrument (tick and row sizes, price distances, size thresholds). */
  saveChartTemplate(options?: Pick<ChartStateSaveOptions, 'style' | 'indicators'>): ChartTemplate | null;
  /** Apply a chart template; drawings, view and data stay as they are. */
  applyChartTemplate(template: ChartTemplate, options?: Pick<ChartStateLoadOptions, 'merge' | 'style' | 'indicators' | 'resolveIndicator'>): ChartStateLoadResult;

  // Object tree
  /** Panes top to bottom (price pane first), each with its series, indicators and drawings. */
  getObjectTree(): ObjectTree;
  /** Show or hide an object. */
  setObjectVisible(ref: ObjectRef, visible: boolean): boolean;
  /** Lock or unlock a drawing; a locked drawing cannot be moved or removed. */
  setObjectLocked(ref: ObjectRef, locked: boolean): boolean;
  /** Remove an object. */
  removeObject(ref: ObjectRef): boolean;
  /** Select an object; `null` clears. */
  selectObject(ref: ObjectRef | null): boolean;
  /** Paint order of a drawing, or of a custom indicator on the price pane. */
  moveObjectZ(ref: ObjectRef, where: 'front' | 'back' | 'forward' | 'backward'): boolean;
  /** `cb(tree)` after a frame in which the tree changed, at most once per frame. */
  addObjectTreeListener(cb: (tree: ObjectTree) => void): () => void;

  // Order flow: trades, Session Volume Profile, CVD Profile, statistics table
  /** Trades for the order-flow studies: flat `[timeSec, price, qty, isBuyerMaker(0|1), …]` or objects. */
  pushTrades(trades: NumArray | OrderflowTrade[]): void;
  /** Exact per-price volume for the bar opening at `time` (history), instead of trades. */
  setOrderflowBar(time: number, prices: NumArray, buyVolumes: NumArray, sellVolumes: NumArray, trades?: NumArray): void;
  /** Price step of one row. */
  setOrderflowTickSize(tick: number): void;
  getOrderflowTickSize(): number;
  /** Drop every trade and cell (symbol switch). */
  clearOrderflowTrades(): void;

  /** Session Volume Profile (Professional). */
  enableSessionVolumeProfile(options?: SessionVolumeProfileOptions): boolean;
  /** Partial update; keys you leave out keep their value. */
  setSessionVolumeProfileOptions(options: SessionVolumeProfileOptions): boolean;
  /** Options plus `enabled`; pass the same object to setSessionVolumeProfileOptions to restore it. */
  getSessionVolumeProfileOptions(): (Required<SessionVolumeProfileOptions> & { enabled: boolean }) | null;
  disableSessionVolumeProfile(): void;
  isSessionVolumeProfileEnabled(): boolean;
  /** Every session's profile and levels, oldest first. */
  getSessionVolumeProfiles(options?: { developing?: boolean }): SessionProfile[];
  /** Now / next / trend read of the latest session against the last price. */
  readSessionVolumeProfile(): ProfileRead;

  /** CVD Profile (Professional): one signed volume profile per session, built from pushTrades or setCvdProfileSessions. */
  enableCvdProfile(): void;
  disableCvdProfile(): void;
  isCvdProfileEnabled(): boolean;
  setCvdProfileOptions(options: CvdProfileOptions): void;
  /** Every setting and picked colour (`#rrggbbaa`); pass it to setCvdProfileOptions to restore it. */
  getCvdProfileOptions(): CvdProfileOptions & { enabled: boolean; colors: CvdProfileColors };
  /** Supply the sessions yourself (flat `[start, end, closed, tick, n, p, buy, sell, …]` or objects); pushTrades then stops feeding the profile until clearCvdProfile. */
  setCvdProfileSessions(sessions: NumArray | CvdProfileSession[]): void;
  clearCvdProfile(): void;
  /** Sessions built from pushTrades, oldest first. */
  getCvdProfileSessions(): CvdProfileSessionInfo[];
  readCvdProfile(): ProfileRead;

  /** Statistics table under the chart on candles (Professional), one column per bar. */
  setStatsTable(options: StatsTableOptions): boolean;
  getStatsTable(): { enabled: boolean; onCandles: boolean; rows: StatsRow[]; height: number; sessionReset: boolean; textSize: number; colors: { positive?: string; negative?: string; volume?: string } };
  /** Table values for bars `[from, to)` (indices); `null` where the buy/sell split is unknown. */
  getStatsValues(from?: number, to?: number): StatsValues[];
  /** Templates of a study, at least three; the first is the default look. */
  getOrderflowTemplates(study: OrderflowStudy): OrderflowTemplate[];
  /** Apply a template and turn the study on. */
  applyOrderflowTemplate(study: OrderflowStudy, id: string): boolean;
  /** Language of the reads and template names: `'en' | 'vi' | 'ja' | 'zh'`, or your own `{ key: text }`. */
  setOrderflowLocale(locale: 'en' | 'vi' | 'ja' | 'zh' | Record<string, string>): boolean;
  getOrderflowLocale(): 'en' | 'vi' | 'ja' | 'zh' | Record<string, string>;
  /** Every text of the reads and template names, `{ key: english }`. */
  getOrderflowMessages(): Record<string, string>;

  // Bar replay
  /** Hide every bar after `from` (time in seconds, or `{ index }`; default: the last 100 bars hidden). */
  startReplay(options?: { from?: number | { index: number } }): boolean;
  /** Reveal `n` bars (negative steps back). */
  replayStep(n?: number): number;
  /** Reveal one bar every `1 / speed` s, speed in bars per second (default 1, max 60). */
  replayPlay(options?: { speed?: number }): boolean;
  replayPause(): void;
  /** Back to live: every bar, including those your feed sent while replaying. */
  replayStop(): void;
  getReplayState(): ReplayState;
  /** Called on every cursor, play or stop change. */
  onReplayChange(cb: (state: ReplayState) => void): () => void;
}

export type MrdChart = ChartEngine;

// ── Order flow ──────────────────────────────────────────────────────────────

export interface OrderflowTrade {
  /** Unix seconds (fractions allowed). */
  time: number;
  price: number;
  qty: number;
  /** Aggressor side. */
  side: 'buy' | 'sell';
}

/** Trading day in a time zone; `start` / `end` bound the regular session used by `sessionFilter`. */
export interface SessionProfileSpec {
  /** IANA zone, e.g. */
  timezone?: string;
  /** Local time the trading day opens, `'HH:MM'` or minutes. */
  dayStart?: string | number;
  start?: string | number;
  end?: string | number;
}

export type SessionProfileMode = 'volume' | 'trades' | 'bidAsk' | 'bidAskSplit' | 'delta' | 'deltaColored' | 'deltaOverVolume';

export interface SessionVolumeProfileOptions {
  /** setSessionVolumeProfileOptions only: turn the profile on or off in the same call. */
  enabled?: boolean;
  /** `'utc'` (default): UTC days. */
  session?: 'utc' | 'chart' | SessionProfileSpec;
  /** Profile length. */
  sessionLength?: { unit: 'minutes' | 'hours' | 'days' | 'weeks' | 'months'; value: number };
  /** `'session'` keeps only the regular session, `'split'` makes one profile per part of the day. */
  sessionFilter?: 'all' | 'session' | 'split';
  /** Newest sessions drawn; 0 = all. */
  count?: number;
  mode?: SessionProfileMode;
  /** Ticks per row, or `'auto'` (rows follow the zoom; levels from getSessionVolumeProfiles use one tick). */
  rows?: 'auto' | number;
  /** 10–100, default 70. */
  valueAreaPct?: number;
  showPoc?: boolean;
  /** POC line drawn bar by bar as the session developed. */
  developingPoc?: boolean;
  showValueArea?: boolean;
  /** VAH / VAL lines; with `valueAreaFill` on they are the value area's border. */
  valueAreaLines?: boolean;
  /** Shade between VAL and VAH, no outline unless `valueAreaLines` is on. */
  valueAreaFill?: boolean;
  developingValueArea?: boolean;
  /** POC / VA lines: within the session, until price trades them, or to the chart edge. */
  extend?: 'none' | 'touch' | 'end';
  /** Rows grow from the session's first bar (`'left'`) or last bar. */
  placement?: 'left' | 'right';
  /** Longest row as a share of the session width, 1–100. */
  widthPct?: number;
  aboveBars?: boolean;
  labels?: boolean;
  values?: boolean;
  summary?: boolean;
  /** Hover readout: value table, mini profile, or off. */
  tooltip?: 'table' | 'profile' | false;
  /** 0.6–2. */
  textSize?: number;
  /** CSS colours. */
  /** CSS colours with alpha. */
  colors?: { volume?: string; outside?: string; buy?: string; sell?: string; poc?: string; valueAreaLines?: string; valueAreaFill?: string; label?: string };
}

export interface SessionProfile {
  start: number;
  end: number;
  firstBar: number;
  lastBar: number;
  rowSize: number;
  poc: number;
  vah: number;
  val: number;
  vwap: number | null;
  volume: number;
  buy: number;
  sell: number;
  delta: number;
  trades: number;
  /** Share of the volume estimated from candles (bars without trades or per-price data), 0–1. */
  estimated: number;
  /** Ascending price; `price` is the row's low edge. */
  rows: Array<{ price: number; buy: number; sell: number; unknown: number; trades: number }>;
  developingPoc?: Array<number | null>;
  developingVah?: Array<number | null>;
  developingVal?: Array<number | null>;
}

export interface ProfileRead {
  /** false with no data: `now` says so and the other texts are empty. */
  ok: boolean;
  /** Machine-readable state, e.g. */
  state: string;
  now: string;
  next: string;
  trend: string;
  /** Level the read points at, and the level that confirms or invalidates it. */
  target?: number | null;
  trigger?: number;
  bias?: 'up' | 'down' | 'flat';
  [key: string]: unknown;
}

export interface CvdProfileOptions {
  /** `'1h'`, `'4h'`, `'day'` (default), `'week'`, seconds, `'chart'` (the chart's sessions), or a trading day. */
  session?: '1h' | '4h' | 'day' | 'week' | 'chart' | number | SessionProfileSpec;
  /** Turn the profile on or off in the same call. */
  enabled?: boolean;
  /** CSS colours per role; `null` restores the default. */
  colors?: Partial<Record<keyof CvdProfileColors, string | null>>;
  view?: 'cvd' | 'volume' | 'split';
  showPoc?: boolean;
  showSessionPocLine?: boolean;
  showDeltaPoc?: boolean;
  showAnchors?: boolean;
  tooltip?: boolean;
  /** Longest row as a share of the session column, 0.2–0.95. */
  widthRatio?: number;
  /** 0 = auto. */
  rowHeightPx?: number;
  /** 0 = auto. */
  maxWidthPx?: number;
  valueInQuote?: boolean;
  /** 0.5–2. */
  textSize?: number;
}

/** Colours the CVD Profile paints. */
export interface CvdProfileColors {
  buy?: string;
  /** Rows at the session's largest volume. */
  buyPeak?: string;
  sell?: string;
  sellPeak?: string;
  /** Row value labels: largest rows, other rows. */
  label?: string;
  labelOuter?: string;
  /** Dashed line at each session start. */
  anchor?: string;
  /** POC row outline and the session POC line; `pocFill` is the session POC box. */
  poc?: string;
  pocFill?: string;
  deltaPoc?: string;
}

export type OrderflowStudy = 'sessionVolumeProfile' | 'cvdProfile' | 'statsTable';

export interface OrderflowTemplate {
  id: string;
  name: string;
  /** The options the template sets (kept keys are not in it). */
  options: Record<string, unknown>;
}

export interface CvdProfileSession {
  start: number;
  end: number;
  closed?: boolean;
  tick: number;
  buckets: Array<[number, number, number] | { price: number; buy: number; sell: number }>;
}

export interface CvdProfileSessionInfo {
  start: number;
  end: number;
  closed: boolean;
  tick: number;
  buy: number;
  sell: number;
  delta: number;
  buckets: Array<{ price: number; buy: number; sell: number }>;
}

export type StatsRow = 'volume' | 'delta' | 'deltaPct' | 'sessionDelta' | 'buy' | 'sell';

export interface StatsTableOptions {
  /** Default true. */
  enabled?: boolean;
  /** Show on candle charts as well as footprint. */
  onCandles?: boolean;
  rows?: StatsRow[] | Partial<Record<StatsRow, boolean>>;
  /** Total height in CSS px. */
  height?: number;
  /** Session delta restarts each trading day: the session profile's clock, or the chart's sessions when the profile is off. */
  sessionReset?: boolean;
  /** 0.6–2. */
  textSize?: number;
  /** CSS colours; `null` restores the default. */
  colors?: { positive?: string | null; negative?: string | null; volume?: string | null };
}

export interface StatsValues {
  time: number;
  volume: number;
  buy: number | null;
  sell: number | null;
  delta: number | null;
  deltaPct: number | null;
  sessionDelta: number | null;
}

export interface ReplayState {
  active: boolean;
  playing: boolean;
  /** Bars shown. */
  index: number;
  total: number;
  /** Open time of the last shown bar; 0 when not replaying. */
  time: number;
  speed: number;
}

// ── Save and load ───────────────────────────────────────────────────────────

/** Version written by ChartEngine.saveChartState. */
export declare const CHART_STATE_VERSION: number;

/** Parts of the state. */
export interface ChartStateParts {
  /** Chart type, theme, Chart Settings, series and last-price style, footprint settings, display. */
  style?: boolean;
  /** Built-in indicators, copies, overlays, custom indicators and the pane layout. */
  indicators?: boolean;
  drawings?: boolean;
  /** Price scale mode, visible time range, auto-scale or the manual price range. */
  view?: boolean;
  /** Compare overlay settings and the compare series list. */
  compare?: boolean;
  /** Use only these parts; overrides the flags above. */
  only?: Array<'style' | 'indicators' | 'drawings' | 'view' | 'compare'>;
}

export interface ChartStateSaveOptions extends ChartStateParts {
  /** Stored as is so you know what data to load back. */
  symbol?: string | null;
  interval?: string | number | null;
  /** Price precision and time-zone offset. */
  display?: boolean;
  /** Your own data, stored under `meta`. */
  meta?: Record<string, unknown>;
}

/** Saved custom indicator. */
export interface CustomIndicatorState {
  key: string;
  name: string;
  params: Record<string, unknown>;
  enabled: boolean;
  calcOnEveryTick: boolean;
  /** The `pane` the config asked for. */
  pane?: string;
}

export interface ChartStateLoadOptions extends ChartStateParts {
  /** `true`: add to what is on the chart. */
  merge?: boolean;
  /** Return the config (with `render` / `compute`) for a saved custom indicator, or `null` to skip it. */
  resolveIndicator?: (entry: CustomIndicatorState) => CustomIndicatorConfig | null;
  /** Return the data of a saved compare series, or `null` to skip it. */
  resolveCompare?: (entry: { key: string; label: string; color: string; visible: boolean }) =>
    { ts: NumArray; high: NumArray; low: NumArray; close: NumArray } | null;
}

/** An indicator on the chart. */
export interface IndicatorState {
  kind: 'builtin' | 'copy';
  type: string;
  id: string;
  enabled: boolean;
  /** Settings by key; colors `#RRGGBBAA`, choices as their option string. */
  params?: Record<string, unknown>;
  /** Pane key of a copy that draws in its own pane. */
  pane?: string;
  /** Results of chart gestures on a copy (merged Volume Profile sessions, a custom range): ChartEngine.getBuiltinIndicatorState. */
  state?: Record<string, unknown>;
}

export interface ChartState {
  version: number;
  /** ISO time of the save. */
  savedAt?: string;
  symbol?: string;
  interval?: string | number;
  chartType?: ChartTypeName | ChartType;
  theme?: 'dark' | 'light';
  /** Chart Settings: candle colors, background, grid, text, crosshair, last price line. */
  style?: Record<string, unknown>;
  /** Every getter / setter pair of the chart, by name (`seriesStyle`, `lastPriceMode`, …). */
  settings?: Record<string, unknown>;
  /** Engine settings by key: indicator display options, pane ratios, footprint and heatmap options, visibility flags. */
  engine?: Record<string, unknown>;
  footprint?: Record<string, unknown>;
  display?: { precision?: number; tzOffset?: number; locale?: ChartLocale };
  /** Orderbook heatmap, volume, open interest and the other host-fed overlays. */
  overlays?: Array<{ id: string; on: boolean; config: Record<string, unknown>; params?: Record<string, unknown> }>;
  indicators?: IndicatorState[];
  customIndicators?: CustomIndicatorState[];
  panes?: { order: string[]; heights: PaneHeights | null; maximized: string; collapsed?: string[]; scales?: Record<string, PaneScale>; hosts?: Record<string, string> };
  compare?: {
    overlay: { anchorMode: number; scaleMode: number; percentAxis: boolean; showTags: boolean };
    series: Array<{ key: string; label: string; color: string; visible: boolean; lineWidth?: number }>;
  };
  /** The same items as ChartEngine.exportDrawingsJson, parsed. */
  drawings?: unknown[];
  /** URL sources of image drawings, loaded again on `loadChartState`. */
  images?: { imageId: number; src: string }[];
  /** ChartEngine.getDrawingToolSettings of every settings group, by `DrawingToolInfo.settings`. */
  drawingToolSettings?: Record<string, DrawingProps>;
  view?: {
    priceScale: PriceScaleMode;
    autoScale: boolean;
    visibleRange: { from: number; to: number } | null;
    priceRange: { low: number; high: number } | null;
  };
  meta?: Record<string, unknown>;
}

export interface ChartStateLoadResult {
  /** Paths applied, e.g. */
  applied: string[];
  /** What was not applied and why, e.g. */
  skipped: Array<{ path: string; reason: string }>;
  /** The symbol and interval saved with the state; loading that data is yours. */
  data?: { symbol: string | null; interval: string | number | null };
  ms?: number;
}

export interface TemplateApplyResult {
  applied: string[];
  skipped: Array<{ path: string; reason: string }>;
}

export interface IndicatorTemplate {
  kind: 'indicatorTemplate';
  version: number;
  type: string;
  /** `true` for a custom indicator (its `type` is the indicator name). */
  custom?: boolean;
  params: Record<string, unknown>;
}

export interface DrawingTemplate {
  kind: 'drawingTemplate';
  version: number;
  type: string;
  props: Record<string, unknown>;
}

export interface ChartTemplate {
  kind: 'chartTemplate';
  version: number;
  state: ChartState;
}

/** Storage for states and templates. */
export interface ChartStateStore<T = unknown> {
  list(): Promise<string[]>;
  get(name: string): Promise<T | null>;
  put(name: string, value: T): Promise<void>;
  remove(name: string): Promise<void>;
}

/** A ChartStateStore over `localStorage`, keys prefixed with `prefix` (default `'chart:'`). */
export declare function createLocalStorageStore<T = unknown>(prefix?: string): ChartStateStore<T>;

// ── Orderbook · Depth Profile (Enterprise) ─────────────────────────────────

/** Create an Orderbook · Depth Profile panel (Enterprise). */
export declare function createOrderbookBridge(
  canvas: HTMLCanvasElement,
  options?: OrderbookBridgeOptions,
): Promise<OrderbookEngine>;

/** Options shared by the panel engines. */
export interface PanelRenderOptions {
  /** URL of the shipped worker file. */
  workerUrl?: string;
  /** Orderbook and DOM Ladder paint in a worker by default (`'canvas2d'` opts out); Tick Stream paints on the main thread unless `'worker'`. */
  renderer?: 'canvas2d' | 'worker';
  /** Worker mode only: an `@font-face` stylesheet for IBM Plex Mono on your own host (relative font URLs resolve against it). */
  fontUrl?: string;
}

export interface OrderbookBridgeOptions extends PanelRenderOptions {
  licenseKey?: string | null;
  key?: string | null;
  symbol?: string;
  tickSize?: number;
  visibleTicks?: number;
  heatmapCols?: number;
  exchangeCount?: number;
  pricePrecision?: number;
  theme?: 'dark' | 'light';
  ringCols?: number;
  ringRows?: number;
}

export interface OrderbookEngine extends SnapshotMethods<PanelSnapshotOptions> {
  start(): void;
  stop(): void;
  resize(): void;
  destroy(): void;
  clear(): void;
  /** Book as `[price, qty]` pairs, best price first. */
  pushSnapshot(bids: Array<[number, number]>, asks: Array<[number, number]>, midPrice: number): void;
  /** Book as flat `[price, qty, …]` arrays. */
  pushSnapshotFlat(bidFlat: NumArray, askFlat: NumArray, midPrice: number): void;
  /** Multi-venue depth profile input. */
  setDepthBook(bids: Array<[number, number]>, asks: Array<[number, number]>, midPrice: number): void;
  setDepthBookFlat(bidFlat: NumArray, askFlat: NumArray, midPrice: number): void;
  pushHeatmapCol(bids: Array<[number, number]>, asks: Array<[number, number]>, midPrice: number): void;
  pushHeatmapColFlat(bidFlat: NumArray, askFlat: NumArray, midPrice: number): void;
  resetRing(): void;
  setSymbol(symbol: string): void;
  setTickSize(tick: number): void;
  setVisibleTicks(n: number): void;
  setHeatmapCols(n: number): void;
  setHeatmapAlphaMul(mul: number): void;
  setExchangeCount(n: number): void;
  setExchangeLabels(labels: string[]): void;
  setPrecision(decimals: number): void;
  setAutoCenter(on: boolean): void;
  centerOnMid(): void;
  setShowCumulative(on: boolean): void;
  setShowSignalOverlays(on: boolean): void;
  /** Signal overlays you compute: imbalance (−1..1) with the best bid/ask it used. */
  setSignalObi(obi: number, bidPrice: number, askPrice: number): void;
  setSignalSpoof(score: number): void;
  setSignalAbsorption(bidAbsorption: number, askAbsorption: number): void;
  setSignalFlow(netFlow: number, cumDelta: number): void;
  setSignalWalls(bidWalls: Array<[number, number]>, askWalls: Array<[number, number]>): void;
  setSignalGaps(bidGaps: Array<[number, number]>, askGaps: Array<[number, number]>): void;
  setTheme(name: 'dark' | 'light'): void;
  getHoverPrice(): number;
  getHoverQty(): number;
  /** 0 none, 1 bid, 2 ask. */
  getHoverSide(): number;
  /** Where the levels and the read strip sit (CSS px), to place your own overlays; `null` before the first paint. */
  bookLayout(): OrderbookLayout | null | Promise<OrderbookLayout | null>;

  /** Hovered price row; `null` when the pointer leaves. */
  onHoverPrice(cb: ((row: OrderbookRow | null) => void) | null): void;
  /** Click on a price row (not fired after a drag). */
  onClickPrice(cb: ((row: OrderbookRow) => void) | null): void;
  /** Price-range readout. */
  onRangeUpdate(cb: ((range: OrderbookRange | null) => void) | null): void;
  /** End the current range measure. */
  clearRange(): void;

  /** Δ column: flat `[price, delta, …]`, delta = buy − sell volume at that price. */
  setDeltaFlat(flat: NumArray): void;
  setShowDelta(show: boolean): void;
  /** Hiding the heatmap gives its width to the depth bars. */
  setShowHeatmap(show: boolean): void;
  /** Depth-bar color gain, 0.4–2.2 (1 = default). */
  setBarIntensity(gain: number): void;
  /** Text scale for every label, 0.6–2.0. */
  setTextSize(size: number): void;
  /** Background and bid / ask colors as CSS hex. */
  setThemePalette(p: { bg: string; bull: string; bear: string; themed?: boolean }): void;
  /** Panel image with the heatmap and labels combined: a canvas on the main thread, an ImageBitmap in worker mode. */
  captureFrame(): Promise<HTMLCanvasElement | ImageBitmap | null>;

  // Order-flow tools
  /** Book delta in the Δ column: change in resting size per price, added (bull color) or pulled (bear color), since the previous snapshot (`windowMs: 0`) or over a rolling window (default 5000 ms). */
  setBookDelta(options?: BookDeltaOptions & { enabled?: boolean }): boolean;
  /** The last book-delta result, or `null` while delta mode is off. */
  getBookDelta(): BookDeltaResult | null;
  /** Restart the book delta: clears the window and the Δ column; the next snapshot is the new baseline. */
  resetBookDelta(): boolean;
  /** Imbalance rows, the top-N meter and the book read. */
  setImbalance(options?: ImbalanceOptions): boolean;
  /** The last imbalance result with its read, or `null`. */
  getImbalance(): (BookImbalance & { read: BookRead | null }) | null;
  /** Called when the read changes. */
  onRead(cb: ((read: BookRead) => void) | null): void;
  /** Show sizes in other units. */
  setQtyUnits(config: QtyUnitsConfig | null): boolean;
  getQtyUnits(): Required<Omit<QtyUnitsConfig, 'pointValue'>> & { pointValue?: number } | null;
}

export interface OrderbookRow {
  price: number;
  qty: number;
  side: 'bid' | 'ask';
}

export interface OrderbookRange {
  low: number;
  high: number;
  delta: number;
  deltaPct: number;
  /** Resting bid and ask size inside the range. */
  bidQty: number;
  askQty: number;
  ticks: number;
  mode: 'hover' | 'measure';
}

export type MrdOrderbook = OrderbookEngine;

// ── DOM Ladder (Enterprise) ─────────────────────────────────────────────────

/** Create a DOM Ladder panel (Enterprise). */
export declare function createDomLadderBridge(
  canvas: HTMLCanvasElement,
  options?: PanelRenderOptions & {
    licenseKey?: string | null; key?: string | null; theme?: 'dark' | 'light';
    tickSize?: number; pricePrecision?: number; visibleRows?: number;
    textScale?: number; fillIntensity?: number; qtyDisplayUsd?: boolean;
  },
): Promise<DomLadderEngine>;

export interface DomLadderEngine extends SnapshotMethods<PanelSnapshotOptions> {
  start(): void;
  stop(): void;
  resize(): void;
  destroy(): void;
  /** Full book snapshot: flat `[price, qty, …]` or `[price, qty]` pairs. */
  pushBook(bids: NumArray | Array<[number, number]>, asks: NumArray | Array<[number, number]>, midPrice: number): void;
  /** One aggressive trade; `tsMs` defaults to now. */
  appendTrade(price: number, qty: number, isBuy: boolean, tsMs?: number): void;
  /** Per-price buy/sell volume: `{ p, b, s }` (or `{ price, buy, sell }`). */
  pushDomVol(buckets: Array<{ p?: number; b?: number; s?: number; price?: number; buy?: number; sell?: number }>): void;
  clearDomVol(): void;
  setWalls(bidWallPrices: number[], askWallPrices: number[]): void;
  /** Clear the book, trades and volume before loading another symbol. */
  resetSymbol(): void;
  setTickSize(tick: number): void;
  setVisibleRows(n: number): void;
  setPricePrecision(decimals: number): void;
  setQtyDisplayUsd(on: boolean): void;
  setFillIntensity(value: number): void;
  setTextScale(scale: number): void;
  centerOnMid(): void;
  setTheme(name: 'dark' | 'light'): void;

  // Columns
  /** Visible columns in display order, by id: 0 markers (POC/VAH/VAL/VWAP), 1 volume, 2 session volume, 3 time at price, 4 sell, 5 buy, 6 delta, 7 cumulative depth, 8 max bid, 9 bid, 10 price, 11 ask, 12 max ask, 13 orders, 14 last trade size, 15 imbalance, 16 pull / stack. */
  setColumns(ids: number[]): void;
  /** `0` default, `1` scalp, `2` order flow, `3` depth. */
  setColumnPreset(id: 0 | 1 | 2 | 3): void;
  /** The columns in use after validation (a Promise in worker mode). */
  getColumns(): number[] | Promise<number[]>;
  /** Traded-volume window for the volume / buy / sell / delta columns: 0 current bar, 1 1 h, 2 4 h, 3 since start. */
  setVolProfileMode(mode: 0 | 1 | 2 | 3): void;
  /** Flash rows where resting size was pulled or added. */
  setShowFlash(on: boolean): void;
  /** Time × price strip beside the ladder. */
  setTape(p: { enabled?: boolean; side?: 'left' | 'right'; width?: number; windowMs?: number; cellMs?: number; layers?: number; alpha?: number }): void;
  /** Scroll by `dy` CSS px (positive = lower prices); stops auto-centering until centerOnMid(). */
  scrollBy(dy: number): void;
  /** Drop the resting book (switching venue) but keep the traded-volume profile. */
  resetBook(): void;

  // Pointer
  /** Row price at canvas y; 0 outside the ladder. */
  priceAt(y: number): number;
  /** Hovered row; `null` when the pointer leaves. */
  onHover(cb: ((row: { price: number; side: 'bid' | 'ask' } | null) => void) | null): void;
  /** A click on a row that did not place an order. */
  onClick(cb: ((row: { price: number; side: 'bid' | 'ask' }) => void) | null): void;

  // Trading — the ladder reports intents; you send the orders.
  /** Tick used to match orders to rows. */
  setTradeTick(tick: number): void;
  /** While armed, a click in the bid / ask lane places, dragging an order moves it, right-click cancels. */
  setTradeArmed(on: boolean): void;
  isTradeArmed(): boolean;
  /** `place`: a click in a lane; `move`: an order dragged to a new row; `cancel`: right-click on an order. */
  onTrade(cb: ((e: DomTradeIntent) => void) | null): void;
  /** Your working orders, drawn in the orders column. */
  setWorkingOrders(orders: DomWorkingOrder[]): void;
  /** Your position marker; `null` clears it. */
  setTradePosition(pos: { side: 'long' | 'short'; size: number; avgPrice: number } | null): void;

  // Order-flow tools
  /** Resting-book imbalance rows, the top-N meter and the book read on the ladder. */
  setImbalance(options?: ImbalanceOptions): boolean;
  getImbalance(): (BookImbalance & { read: BookRead | null }) | null;
  onRead(cb: ((read: BookRead) => void) | null): void;
  /** Show sizes in other units: book, trades and volume pushed from now on are converted; working orders and the position keep your units. */
  setQtyUnits(config: QtyUnitsConfig | null): boolean;
  getQtyUnits(): Required<Omit<QtyUnitsConfig, 'pointValue'>> & { pointValue?: number } | null;

  // Market by order — one block per resting order inside the BID / ASK bars
  /** The whole queue, replaced on each call: 9 numbers per order — side (0 bid, 1 ask), price, size, age ms, order count, then for the level cancelled volume, executed volume, refills and peak volume (on the level's first order only, 0 on the rest). */
  setMboBlocks(flat: NumArray): void;
  /** `false` while the source is stalled: the queue dims instead of vanishing. */
  setMboLive(live: boolean): void;
  /** Split the BID / ASK bars into their orders. */
  setShowMboQueue(on: boolean): void;
  clearMbo(): void;
  /** Where your own working orders stand: 4 numbers each — price, isBid (1/0), volume ahead of you, your size. */
  setOwnQueue(flat: NumArray): void;

  // Icebergs — same level shape as the chart and the tick heatmap
  setIcebergLevels(levels: TickIcebergLevel[]): void;
  setIcebergFilter(minMultiple: number, minNotionalUsd: number, showExhausted: boolean): void;
  setShowIceberg(on: boolean): void;

  // Reading the ladder
  /** The hovered row's values, indexed by ROW_INFO; `null` off the rows. */
  rowInfo(): NumArray | null;
  /** The same for the cell at canvas `(x, y)` without moving the hover (touch). */
  rowInfoAt(x: number, y: number): Promise<NumArray | null>;
  /** `cb(info)` whenever the hovered row's values change (right away with the current one), `null` when the pointer leaves. */
  onRowInfo(cb: ((info: NumArray | null) => void) | null): void;
  /** Column id (the `setColumns` ids) under canvas `x`, or -1. */
  columnAt(x: number): number | Promise<number>;
  /** Working order id under canvas `(x, y)` (in a trade lane the lane picks the side), or `null`. */
  orderAt(x: number, y: number): string | number | null;
  /** `[lowest, highest]` price on screen — size your data windows off this, not off mid. */
  viewRange(): NumArray | null;
  /** `true` once the user scrolled away from the last price; `centerOnMid()` clears it. */
  isViewLocked(): boolean;
  /** One-minute momentum (−1…+1) and the buy / sell volume behind it. */
  getMomentum(): { m1: number; buy1m: number; sell1m: number };
  /** Horizontal column scroll in CSS px; `max === 0` when every column fits. */
  getColumnScroll(): { scroll: number; max: number };
  scrollColumnsBy(dx: number): void;
  resetColumnScroll(): void;
  /** Finest price step the volume profile keys its buckets at (the smallest grouping you offer). */
  setProfileBaseTick(tick: number): void;
  /** Background and bid / ask fills from your theme (CSS hex); `themed: false` returns to the default pair. */
  setThemePalette(p: { bg?: string; bull?: string; bear?: string; themed?: boolean }): void;
  /** The ladder as an image (both layers composited). */
  captureFrame(): Promise<HTMLCanvasElement | ImageBitmap | null>;
}

/** Field order of DomLadderEngine.rowInfo: `info[ROW_INFO.BID]`. */
export declare const ROW_INFO: Readonly<{
  COL: 0; PRICE: 1; BID: 2; ASK: 3; BUY: 4; SELL: 5; SESS_BUY: 6; SESS_SELL: 7; TIME_MS: 8; CUM: 9;
  PEAK_BID: 10; PEAK_ASK: 11; LTQ: 12; LTQ_AGE: 13; LTQ_BUY: 14; IMB: 15; IMB_BUY: 16; PULL: 17;
  PULL_AGE: 18; PULL_BID: 19; ABSORB: 20; MARKER: 21; WALL: 22; LEN: 23;
}>;

/** One profile of a Volume Profile or Delta Profile copy (`getBuiltinIndicatorReadout(id).profiles`). */
export interface ProfileReadout {
  /** First and last bar time, and their indexes. */
  start: number;
  end: number;
  firstBar: number;
  lastBar: number;
  rowSize: number;
  poc: number;
  vah: number;
  val: number;
  vwap: number | null;
  volume: number;
  buy: number;
  sell: number;
  delta: number;
  trades: number;
  /** Share of the volume estimated from candles (0 = all from trades or per-price history). */
  estimated: number;
  /** One row per price level, ascending. */
  rows: [price: number, buy: number, sell: number, unknown: number, trades: number][];
  /** With `{ developing: true }`: POC / VAH / VAL at every bar of the profile. */
  developingPoc?: (number | null)[];
  developingVah?: (number | null)[];
  developingVal?: (number | null)[];
}

/** One line of the CME Volume Delta read. */
export interface CmeDeltaReadLine { id: string; text: string; side: -1 | 0 | 1 }

/** `getBuiltinIndicatorReadout(id)` of a `cme_delta` copy. */
export interface CmeDeltaReadout {
  /** True when most recent bars carry a delta estimated from the candle body rather than a real buy / sell split. */
  proxy: boolean;
  read: null | {
    now: CmeDeltaReadLine & { sessionDelta: number | null };
    next: CmeDeltaReadLine & { level: number | null; levelTime: number };
    trend: CmeDeltaReadLine & { delta: number | null };
  };
  noData?: string;
}

/** One HVN zone: its period, price band, POC, volume and whether price has come back to it. */
export interface HvnZone {
  start: number;
  end: number;
  lo: number;
  hi: number;
  poc: number;
  volume: number;
  /** Share of its period's volume, 0–1. */
  share: number;
  /** Bar time of the first bar back inside, `null` while untested. */
  touched: number | null;
  /** Formed in the period still trading. */
  live: boolean;
}

export interface HvnZonesReadout {
  zones: HvnZone[];
  read: {
    price: number;
    now: { state: 'no_data' | 'between' | 'above_all' | 'below_all' } | { state: 'inside'; lo: number; hi: number };
    /** The nearer untested zone, `null` when there is none. */
    next: { dir: 'up' | 'down'; lo: number; hi: number; poc: number; distPct: number } | null;
    /** How the newest two finished periods' POCs moved. */
    trend: { dir: 'up' | 'down'; from: number; to: number } | { dir: 'flat'; at: number } | null;
    /** A close beyond this price voids the read. */
    flip: number | null;
    openAbove: number;
    openBelow: number;
  };
}

export type AbsorptionOutcome =
  | { state: 'held' }
  | { state: 'pending'; bars: number }
  | { state: 'failed'; at: number };

export interface AbsorptionPrint {
  ts: number;
  side: 'buy' | 'sell';
  price: number;
  largest: number;
  total: number;
  count: number;
  sigmas: number;
  threshold: number;
  outcome: AbsorptionOutcome;
}

export interface AbsorptionPrintsReadout {
  /** Newest first, up to 200. */
  prints: AbsorptionPrint[];
  read: {
    /** No bar in range carries per-price trades. */
    noData: boolean;
    latest: { ts: number; side: 'buy' | 'sell'; price: number; total: number; outcome: AbsorptionOutcome; lean: -1 | 1 } | null;
    bidsHeld: number;
    offersHeld: number;
    windowBars: number;
    flip: number | null;
  };
}

/** One projected higher-timeframe candle. */
export interface ProjectedCandle {
  start: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
  buy: number | null;
  sell: number | null;
  poc: number | null;
  live: boolean;
  /** Starts before the first loaded bar. */
  partial: boolean;
}

export interface CandleProjectionReadout {
  /** `5m` … `M`, the timeframe in use. */
  timeframe: string;
  state: 'ok' | 'no_data' | 'timeframe_too_low';
  /** Oldest first; the forming candle last. */
  candles: ProjectedCandle[];
  imbalances: Array<{ kind: 'fvg' | 'volume_imbalance'; dir: 'up' | 'down'; lo: number; hi: number; start: number }>;
  levels: { open: number | null; priorHigh: number | null; priorLow: number | null; ce: number | null; sweptHigh: number | null; sweptLow: number | null };
  /** Seconds left in the forming candle, from the last bar's close. */
  closesIn: number | null;
  read: {
    price: number | null;
    aboveOpen: boolean;
    position: 'inside' | 'above_prior' | 'below_prior';
    next: { kind: 'draw' | 'sweep_reversal' | 'expansion'; dir: 'up' | 'down'; level: number } | { kind: 'wait' };
    distPct: number | null;
    trend: { candles: number; up: number; down: number };
    /** A close beyond this price voids the read. */
    flip: number | null;
  };
}

/** Label ids of CME Volume Delta, for ChartEngine.setCmeDeltaLabels. */
export declare const CME_DELTA_LABEL_KEYS: readonly string[];

export type DomTradeIntent =
  | { type: 'place'; lane: 'bid' | 'ask'; price: number }
  | { type: 'move'; id: string | number; price: number }
  | { type: 'cancel'; id: string | number };

export interface DomWorkingOrder {
  id: string | number;
  side: 'buy' | 'sell';
  price?: number;
  /** Used when `price` is absent (stop orders). */
  stopPrice?: number;
  size: number;
  /** `entry` (default), `stop` or `target`. */
  role?: 'entry' | 'stop' | 'target';
  /** Partly filled size; an unfilled entry is drawn as pending. */
  filledSize?: number;
  /** Sent but not yet acknowledged. */
  optimistic?: boolean;
}

// ── Tick heatmap (Enterprise) ───────────────────────────────────────────────

/** Create a tick heatmap: the order book as a heatmap over time, trades as bubbles (Enterprise). */
export declare function createTickBridge(
  canvas: HTMLCanvasElement,
  options?: PanelRenderOptions & {
    licenseKey?: string | null; key?: string | null; theme?: 'dark' | 'light';
    tickSize?: number; pricePrecision?: number; lookbackMs?: number; cellMs?: number;
    /** Where TickEngine.setDefaultDrawingProps defaults live: `'local'` (default) or `'none'`. */
    drawingDefaultsStorage?: 'local' | 'none';
  },
): Promise<TickEngine>;

/** Area of the Tick Stream panel under the pointer. */
export type TickZone = 'plot' | 'timeAxis' | 'priceAxis' | 'pane' | 'paneAxis' | 'paneSeparator' | 'side' | 'none';

/** A right-click on the Tick Stream panel, from TickEngine.addChartListener. */
export interface TickPointerEvent {
  type: 'contextmenu';
  /** Canvas px. */
  x: number;
  y: number;
  zone: TickZone;
  /** Unix seconds under the pointer — the time unit of drawing points. */
  time: number;
  /** Price under the pointer, 0 off the price scale. */
  price: number;
  /** Drawing under the pointer, 0 when none. */
  drawingId: number;
  clientX: number;
  clientY: number;
}

/** One entry of TickEngine.listTickIndicators. */
export interface TickIndicatorInfo {
  /** Id for the other `TickIndicator` calls. */
  id: string;
  /** Pane it draws in, or `null` on the heatmap. */
  pane: string | null;
  /** Its pane is on screen now. */
  paneOnScreen: boolean;
  /** On now (a locked indicator reads false). */
  on: boolean;
  /** It has settings (TickEngine.getTickIndicatorSchema). */
  hasSettings: boolean;
  /** Data you feed for it to paint, `null` when the book and trades are enough: `'liquidations'` (TickEngine.pushLiquidations), `'options'` (`setOptionsGex*`), `'anchors'` (TickEngine.setAvwapLines), `'quote2'` (TickEngine.pushCrossBbo), `'orders'` (TickEngine.setTradeOverlay), `'fills'` (TickEngine.setBreakevenScopes). */
  needs: 'liquidations' | 'options' | 'anchors' | 'quote2' | 'orders' | 'fills' | null;
}

/** One suspected iceberg level for TickEngine.setTickIcebergLevels. */
export interface TickIcebergLevel {
  price: number;
  side: 'bid' | 'ask';
  displayedSize: number;
  hiddenVolume: number;
  hiddenMultiple: number;
  notionalUSD: number;
  refills: number;
  firstSeenMs: number;
  lastSeenMs: number;
  tier?: 'observed' | 'inferred';
  active?: boolean;
}

/** One iceberg lifecycle event for TickEngine.pushTickIcebergTracks. */
export interface TickIcebergTrackEvent {
  id?: string;
  event: 'detected' | 'refilled' | 'exhausted';
  price: number;
  side: 'bid' | 'ask';
  firstSeenMs: number;
  lastSeenMs: number;
  /** Size traded against it so far. */
  hiddenVolume?: number;
  displayedSize?: number;
  refills?: number;
  tier?: 'observed' | 'inferred';
  /** `exhausted` with `tier: 'observed'`: fully traded rather than pulled. */
  filledOut?: boolean;
  masked?: boolean;
}

/** One Anchored VWAP line for TickEngine.setAvwapLines. */
export interface TickAvwapLine {
  /** Unique per line. */
  id: number;
  name?: string;
  /** Unix ms of a fixed anchor, `{ every: ms }` to restart on a period (≥ 60 000), absent = each session. */
  anchor?: number | { every: number };
  /** Unix ms where the line restarts. */
  resets?: number[];
  /** Standard-deviation bands, e.g. */
  bands?: number[];
  /** `#rrggbb[aa]`. */
  color?: string;
  /** 1–4 px. */
  width?: number;
  show?: boolean;
}

/** One scope of TickEngine.setBreakevenScopes: sums over the trader's fills. */
export interface TickBreakevenScope {
  /** Net position (positive long). */
  aPosition: number;
  /** Σ price × qty of buys / sells. */
  bPrice: number;
  sPrice: number;
  /** Bought / sold quantity. */
  bPosition: number;
  sPosition: number;
  /** Order count (per-order commission). */
  orders: number;
  /** Maker / taker notional (percent commission). */
  mmNotional: number;
  mtNotional: number;
}

/** One row of TickSettingsSchema. */
export interface TickSettingsField {
  /** Key to pass to TickEngine.setTickSettings. */
  key: string;
  /** The same setting's name in the web app's saved settings, when it has one. */
  web?: string;
  kind: 'bool' | 'int' | 'float' | 'color' | 'enum';
  /** One of TickSettingsSchema.groups. */
  group: string;
  /** Stable id of the row's label; map it to your own wording. */
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** For an `enum` row: the `name` of its entry in TickSettingsSchema.enums. */
  enum_ref?: string;
  /** An expression over other keys; while it reads false the row has no effect. */
  enabled_when?: string;
}

/** Every tick heatmap setting, as TickEngine.getTickSettingsSchema returns it. */
export interface TickSettingsSchema {
  id: string;
  version: number;
  groups: string[];
  fields: TickSettingsField[];
  /** Choices of the `enum` rows: set `value`; `label` is a stable id. */
  enums: { name: string; options: { value: string; label: string }[] }[];
  /** Shipped default of every field, by key. */
  defaults: Record<string, boolean | number | string>;
}

/** One row of a settings manifest (ChartEngine.getFootprintSettingsSchema, ChartEngine.getTpoChartSettingsSchema). */
export interface SettingsField {
  /** Key to set. */
  key: string;
  kind: 'bool' | 'int' | 'float' | 'percent' | 'color' | 'enum';
  group: string;
  /** Stable id of the row's label; map it to your own wording. */
  label: string;
  min?: number;
  max?: number;
  step?: number;
  /** For an `enum` row: the `name` of its entry in `enums`. */
  enum_ref?: string;
  /** An expression over other keys; while it reads false the row has no effect. */
  enabled_when?: string;
}

/** Every setting of a chart type: groups, rows, choices and the shipped defaults. */
export interface SettingsSchema {
  id?: string;
  version?: number;
  groups: unknown[];
  fields: SettingsField[];
  enums: { name: string; options: { value: string | number; label: string }[] }[];
  /** Shipped default of every field (the TPO manifest nests them like its settings object). */
  defaults: Record<string, unknown>;
  /** True when the current license does not include this chart type. */
  locked?: boolean;
}

export interface OrderbookLayout {
  levels: { x: number; y: number; w: number; h: number };
  strip: { x: number; y: number; w: number; h: number };
  stripMode: 'none' | 'headline' | 'full';
}

/** One preset of ChartEngine.getChartSettingsSchema: apply `values` with setChartSettings or applyChartSettingsPreset. */
export interface ChartSettingsPreset {
  group: 'candles' | 'themes' | 'background';
  id: string;
  label: string;
  /** Colours for a preview card. */
  swatch: string[];
  values: Record<string, boolean | number | string>;
  /** Themes only: light or dark, and an app palette you can re-skin your own UI with. */
  mode?: 'dark' | 'light';
  chrome?: Record<string, string>;
}

export interface ChartSettingsSchema extends SettingsSchema {
  presets: ChartSettingsPreset[];
  /** Keys that are a device preference rather than chart look: keep them once per device; Reset leaves them. */
  device_keys: string[];
}

/** Result of ChartEngine.setChartSettings. */
export interface ChartSettingsResult {
  ok: boolean;
  rejected: string[];
}

/** Result of ChartEngine.setFootprintSettings. */
export interface FootprintSettingsResult {
  ok: boolean;
  rejected: string[];
  rebuild: boolean;
}

/** Result of ChartEngine.setTpoChartSettings. */
export interface TpoSettingsResult {
  ok: boolean;
  /** Values that were clamped, so a settings form can show what was applied. */
  adjustments: unknown[];
  impact: number;
  /** The change needs finer bars: load them at `requiredLtfMinutes` and call `setTpoChartBars`. */
  needsRefetch: boolean;
  requiredLtfMinutes: number;
}

/** One TPO session's levels and statistics (ChartEngine.getTpoChartSession). */
export interface TpoSessionInfo {
  id: number;
  label: string;
  startTs: number;
  endTs: number;
  high: number;
  low: number;
  /** Point of control. */
  poc: number;
  /** Value area high / low. */
  vah: number;
  val: number;
  /** TPO count. */
  tpo: number;
  /** Session volume and delta; `null` without volume. */
  volume: number | null;
  delta: number | null;
  /** True when the venue has no buy/sell split and the delta is estimated. */
  deltaApprox: boolean;
  singlePrints: number;
  poorHigh: boolean;
  poorLow: boolean;
  /** False while the session is still trading. */
  complete: boolean;
  /** Letters (time blocks) in the session. */
  nLetters: number;
  splitAllowed: boolean;
  splitByBlocks: boolean;
  canMergeLeft: boolean;
  canMergeRight: boolean;
  canMergeBoth: boolean;
}

export interface TickEngine extends SnapshotMethods<PanelSnapshotOptions> {
  /** Every setting the panel has: groups, rows with their kind, range, choices and default. */
  getTickSettingsSchema(): TickSettingsSchema | null;
  /** Current value of every setting, keyed as the schema's fields. */
  getTickSettings(): Record<string, boolean | number | string> | null;
  /** Apply some settings at once. */
  setTickSettings(partial: Record<string, unknown>): { ok: boolean; rejected: string[] };
  /** Every setting back to its default. */
  resetTickSettings(): void;
  /** How price rows are grouped. */
  setHeatmapPriceScale(opts: { auto?: boolean; ticks?: number; byPrice?: boolean }): void;
  start(): void;
  stop(): void;
  resize(): void;
  destroy(): void;
  clearData(): void;
  /** One aggressive trade. */
  pushTrade(tsMs: number, price: number, qty: number, side: 0 | 1): void;
  /** Flat trades: `[tsMs, price, qty, side, …]`, side 0 = buy, 1 = sell. */
  pushTradesFlat(flat: NumArray): void;
  /** Book snapshot; bids and asks as flat `[price, qty, …]`. */
  pushBook(tsMs: number, bidsFlat: NumArray, asksFlat: NumArray, midPrice: number): void;
  /** Load data OLDER than what the chart holds, in front of it, while live keeps streaming: `beginOlderData()`, then that slice's `olderBook` / `olderTrade` oldest first, then `endOlderData()`. */
  beginOlderData(): boolean;
  /** One past book snapshot of the open slice. */
  olderBook(tsMs: number, bidsFlat: NumArray, asksFlat: NumArray, midPrice: number): void;
  /** One past trade of the open slice; `side` 0 = buy, 1 = sell. */
  olderTrade(tsMs: number, price: number, qty: number, side: 0 | 1): void;
  /** Merge the slice in front of the chart; true when anything landed. */
  endOlderData(): boolean;
  /** Drop the open slice. */
  cancelOlderData(): void;
  getLastMid(): number;
  setLookback(lookbackMs: number, cellMs: number): void;
  setTickSize(tick: number): void;
  setPricePrecision(decimals: number): void;
  setTzOffsetSeconds(seconds: number): void;
  setFollowLive(on: boolean): void;
  setAutoScaleY(on: boolean): void;
  setShowBookHeatmap(on: boolean): void;
  setHeatmapIntensity(lo: number, hi: number): void;
  setHeatmapPalette(id: number): void;
  setShowTradeTape(on: boolean): void;
  setShowVolume(on: boolean): void;
  setShowVwap(on: boolean): void;
  setShowGrid(on: boolean): void;
  setShowPriceLine(on: boolean): void;
  setShowLatestProfile(on: boolean): void;
  setLargeTradeScale(scale: number): void;
  setLargeTrade3d(on: boolean): void;
  setTheme(name: 'dark' | 'light'): void;
  /** Convert trade and book sizes before they reach the panel (the labels keep their own format). */
  setQtyUnits(config: QtyUnitsConfig | null): boolean;
  getQtyUnits(): Required<Omit<QtyUnitsConfig, 'pointValue'>> & { pointValue?: number } | null;
  /** Live edge + price auto-fit, as a double-click on the heatmap. */
  resetView(): void;

  // Right-click
  /** Right-click on the panel. */
  addChartListener(type: 'contextmenu', cb: (e: TickPointerEvent) => void): () => void;

  // Indicators
  /** Every indicator the panel has, with its on/off state. */
  listTickIndicators(): TickIndicatorInfo[];
  /** Settings of one indicator in the TickSettingsSchema shape; `null` for an unknown id. */
  getTickIndicatorSchema(id: string): TickSettingsSchema | null;
  /** Current value of every setting of one indicator; `null` for an unknown id. */
  getTickIndicatorSettings(id: string): Record<string, boolean | number | string> | null;
  /** Apply some settings of one indicator; values are clamped, unknown keys come back in `rejected`. */
  setTickIndicatorSettings(id: string, partial: Record<string, unknown>): { ok: boolean; rejected: string[] };
  /** One indicator's settings back to their defaults (its on/off state is kept). */
  resetTickIndicator(id: string): void;
  /** Turn an indicator on or off. */
  setTickIndicatorEnabled(id: string, on: boolean): boolean;
  /** Lock view, per chart: ON = a pinch on the body scales the one axis the fingers picked. */
  setLockView(on: boolean): void;
  getLockView(): boolean;

  // View
  /** The camera `[rightEdgeMs, spanMs, priceLow, priceHigh, autoY(1/0)]`; open another tick chart on it with setViewWindow. */
  getViewWindow(): number[] | null;
  setViewWindow(v: ArrayLike<number>): void;
  /** Right edge of the view at absolute time `tMs`, kept inside the data; away from the newest data it stops following live. */
  anchorViewRight(tMs: number): void;
  /** Still following the live edge (a pan or zoom turns it off). */
  isFollowLive(): boolean;
  isAutoScaleY(): boolean;
  /** Unix ms under canvas `x`, or 0. */
  timeAtX(x: number): Promise<number>;

  // Panes (CVD and indicator panes under the heatmap)
  /** `{ paneId: { x, y, w, h } }` in CSS px, plus `__body` (where overlay rows stack) — for your own pane legend. */
  paneRects(): Record<string, { x: number; y: number; w: number; h: number }>;
  /** Changes when the pane layout changes: poll it, re-read paneRects() only then. */
  paneLayoutSig(): string;
  /** Height of pane `id` as a share of the chart (0–1). */
  paneHeightFrac(id: string): number;
  setPaneHeightFrac(id: string, frac: number): void;
  setCvdHeightFrac(frac: number): void;
  /** Draw pane names in your own DOM legend instead of on the canvas; `reservePx` keeps room for it. */
  setDomPaneTitles(on: boolean, reservePx?: number, overlayRows?: number): void;

  // Crosshair and cursor
  /** Line colour with its opacity (0–255, default 160); `'auto'` follows the background. */
  setCrosshairColor(hex: string, alpha?: number): void;
  /** `'dashed'` (0), `'solid'` (1) or `'dotted'` (2). */
  setCrosshairStyle(style: 'dashed' | 'solid' | 'dotted' | 0 | 1 | 2): void;
  /** Line width in px, 1–3. */
  setCrosshairWidth(width: number): void;
  /** Hide or show the crosshair lines and axis tags. */
  setCrosshairVisible(on: boolean): void;
  isCrosshairVisible(): boolean;
  /** Mouse cursor over the plot. */
  setCursorType(type: CursorType | 0 | 1 | 2 | 3): void;
  getCursorType(): CursorType;

  // Linking charts
  /** `cb(e)` as the crosshair moves: time in Unix seconds and price, so a candle chart or another tick chart can follow. */
  setCrosshairSyncHandler(cb: ((e: CrosshairSyncEvent) => void) | null): void;
  /** Show a peer's crosshair at `worldX` (Unix s) / `worldY` (price). */
  setCrosshairAtWorldX(worldX: number, worldY: number, ratio: number): boolean;
  hideCrosshairExternal(): void;

  // Callbacks
  /** Quick-trade "+" button on the crosshair. */
  setQuickTradeBtnEnabled(on: boolean): void;
  setOnQuickTrade(cb: ((price: number, clientX: number, clientY: number) => void) | null): void;
  /** Order-flow alerts, once per event: `kind` 1/2 sweep buy/sell, 3/4 absorption at bid/ask, 5/6 large print buy/sell, 7/8 signal long/short, 9/10 GEX long/short, 11/12 liquidation long/short, 13/14 estimated liquidation long/short. */
  setOnOrderflowEvent(cb: ((e: { kind: number; t: number; price: number; qty: number; levels: number }) => void) | null): void;
  /** `cb(latencyMs, paintMs)` after every painted frame, for an FPS / frame-time readout. */
  setPostRenderCallback(cb: ((latencyMs: number, paintMs: number) => void) | null): void;

  // Data
  /** The venue's best bid / ask (exchange ms; ≤ 0 = side empty): the bid / ask tracks follow it. */
  pushBbo(tMs: number, bid: number, ask: number): void;
  /** The feed reconnected or resynced: the next book starts new runs instead of bridging the gap. */
  markBookGap(): void;
  /** CVD restarts from zero at the newest data. */
  resetCvdNow(): void;

  // Panels on the heatmap
  /** Gauges in a corner: `metrics` from 'cvd' | 'imbalance' | 'aggr' | 'speed' | 'delta1m' | 'liq'. */
  setGauges(c: {
    show?: boolean; metrics?: Array<'cvd' | 'imbalance' | 'aggr' | 'speed' | 'delta1m' | 'liq'>;
    style?: 'arc' | 'bar'; corner?: 'tl' | 'tr' | 'bl' | 'br'; imbalanceTicks?: number;
    tips?: boolean; tipLabels?: Record<string, string> | null; colors?: Record<string, string> | null;
  }): void;
  /** Current gauge readings: `{ show, style, corner, readings: [{ id, value, norm, speedX? */
  gaugeStatus(): { show: boolean; style: string; corner: string; readings: Array<{ id: string; value: number; norm: number; speedX?: number }> };
  /** The side volume profile. */
  setVolumeProfile(c: {
    show?: boolean; columns?: string[]; money?: number; moneyMissing?: boolean; width?: number; poc?: boolean; values?: boolean;
    accumMs?: number; cobAggregate?: boolean; lots?: { on?: boolean; levelPct?: number; bookPct?: number };
    tips?: boolean; tipLabels?: Record<string, string> | null; tipStyle?: 'meters' | 'profile';
    read?: boolean; readLabels?: Record<string, string> | null;
    tape?: { time?: boolean; ms?: boolean; combine?: boolean; highlight?: boolean; hidePct?: number; largePct?: number; hugePct?: number };
    weights?: Record<string, number> | null; colors?: Record<string, string> | null;
    onWidth?: ((px: number) => void) | null; onColumnWeights?: ((weights: Record<string, number>) => void) | null;
  }): void;
  /** The profile's current read: columns, rows and the largest levels. */
  volumeProfileStatus(): Record<string, unknown>;

  // Look and input
  /** Short-lived-order filter in force, ms (auto: what it measured last; 0 = none). */
  heatmapMinLifeEffective(): number;
  /** Where the colour band ends and the hot tail begins, 0.10–0.95 of the ramp. */
  setHeatmapBreakpoint(bp: number): void;
  /** How fast the colour window follows the book (deadbands 0–1, times in seconds). */
  setScaleDamp(o: { cutoffDeadband?: number; cutoffSnap?: number; riseTime?: number; fallTime?: number; lookupDeadband?: number; lookupSnap?: number; lookupTime?: number }): void;
  /** Read-outs that follow the pointer (a clicked bubble always shows). */
  setShowHoverTooltip(on: boolean): void;
  /** Large-print alerts above `mult` × the tape's average size. */
  setLargePrint(enabled: boolean, mult: number): void;
  /** Background colour (CSS hex); push it again after setTheme. */
  setBackgroundColor(hex: string): void;
  /** Plain wheel on the heatmap: zoom time, zoom both, or scroll. */
  setWheelMode(mode: 'x' | 'xy' | 'scroll'): void;
  setZoomStep(step: 'fine' | 'coarse'): void;

  // Reading
  /** Anchored VWAP line id under canvas `(x, y)`, or -1. */
  avwapLineAt(x: number, y: number, tolerancePx?: number): Promise<number>;
  /** Iceberg tracks the indicator is holding. */
  tickIcebergTrackCount(): number;
  /** Iceberg levels shown: at least `minMultiple` × the displayed size and `minNotionalUsd`; `showExhausted` keeps finished levels. */
  setTickIcebergFilter(minMultiple: number, minNotionalUsd: number, showExhausted: boolean): void;
  /** The heatmap as an image. */
  captureFrame(scale?: number, options?: { hideLegend?: boolean }): HTMLCanvasElement | null | Promise<HTMLCanvasElement | ImageBitmap | null>;

  // Indicator data — what the indicators with `needs` (and the MBO ones) paint
  /** Liquidations as flat `[tsMs, price, usd, long(1|0), …]`; `history: true` = backfill (no alerts). */
  pushLiquidations(flat: NumArray, history?: boolean): void;
  /** Your venue publishes no liquidations: estimate them from the trades. */
  setLiquidationsEstimated(on: boolean): void;
  /** Text the empty liquidation pane shows (`''` = none). */
  setLiquidationsStatus(text: string): void;
  clearLiquidations(): void;
  /** Per strike, flat `[strike, gex, callOI, putOI, …]`, replaced whole. */
  setOptionsGexProfile(flat: NumArray): void;
  /** Spot of the chain when its strikes are on another instrument (an ETF), so levels scale to this price; 0 = same instrument. */
  setOptionsGexScaleSpot(spot: number): void;
  setOptionsGexAggregates(spot: number, gammaFlip: number, maxPain: number, netGex: number, atmIv: number, putCallOi: number, putCallVolume: number): void;
  /** Walls and derived levels; 0 = not available. */
  setOptionsGexLevels(callWall: number, putWall: number, expectedMove: number, vannaFlip: number, charmFlip: number): void;
  clearOptionsGex(): void;
  /** Suspected iceberg levels (indicators `ice`, `lv`), replaced whole. */
  setTickIcebergLevels(levels: TickIcebergLevel[]): void;
  /** Iceberg lifecycle events (indicator `itr`), oldest first. */
  pushTickIcebergTracks(events: TickIcebergTrackEvent[]): void;
  clearTickIcebergTracks(): void;
  /** Sweeps read from market-by-order data (indicator `sw`), flat `[run, tsMs, price, fromPrice, qty, levels, buy(1|0), orders, …]`. */
  pushSwMbo(flat: NumArray): void;
  /** `sinceMs > 0`: sweeps come from TickEngine.pushSwMbo from that time; `0`: back to the trades. */
  setSwMboLive(sinceMs: number): void;
  /** Anchored VWAP lines (indicator `vwap`), replaced whole; at most 8. */
  setAvwapLines(lines: TickAvwapLine[]): void;
  /** A second instrument's quote (indicator `xbbo`): slot 0 or 1. */
  setCrossBboSlot(slot: number, cfg: { on: boolean; showBbo?: boolean; showLast?: boolean; label?: string; bidColor?: string; askColor?: string; lastColor?: string }): void;
  /** That slot's quotes as rows `[tsMs, bid, ask, last]`; NaN = side absent. */
  pushCrossBbo(slot: number, rows: Array<[number, number, number, number]>): void;
  clearCrossBbo(slot: number): void;
  /** The trader's fills (indicator `be`): `flat` resets at each flat position, `session` never does. */
  setBreakevenScopes(flat: TickBreakevenScope | null, session?: TickBreakevenScope | null): void;
  /** Cash per 1.0 of price per contract (`tickValue / tickSize`); 1 for linear crypto. */
  setBreakevenValuePerPoint(value: number): void;
  clearBreakeven(): void;
  /** Positions, working orders and fill pins (indicator `to`), replaced whole: `{ positions, orders, pins, market, value_per_point, tick_size }`, the candle chart's overlay model. */
  setTradeOverlay(model: Record<string, unknown> | string): boolean;
  /** Partial `{ show_open_orders, show_live_orders, show_pnl_amount, show_pnl_zone, show_axis_tag, font_size, extent }`. */
  setTradeOverlayStyle(style: Record<string, unknown> | string): boolean;
  clearTradeOverlay(): void;

  // Drawings — the same calls as the candle chart; tools that read candles are not offered here
  /** Tools this panel can draw. */
  listDrawingTools(): DrawingToolInfo[];
  getDrawingPropsSchema(type: DrawingType): DrawingPropSchema[] | null;
  /** Points are `{ time, price }` with `time` in unix seconds. */
  createDrawing(type: DrawingType, points: DrawingPoint[], props?: DrawingProps | null, pane?: string | number, opts?: CreateDrawingOptions): number;
  getDrawing(id: number): DrawingInfo | null;
  getDrawingByUid(uid: string): DrawingInfo | null;
  setDrawingMeta(id: number, meta: DrawingMeta | null): boolean;
  listDrawings(opts?: { props?: boolean }): DrawingInfo[];
  setDrawingProps(id: number, patch: DrawingProps & { locked?: boolean; hidden?: boolean }): DrawingPropsResult;
  setDrawingPoints(id: number, points: DrawingPoint[]): boolean;
  getDrawingPoints(id: number): DrawingPoint[];
  /** False when it does not exist or is locked. */
  removeDrawing(id: number): boolean;
  removeAllDrawings(): void;
  selectDrawing(id: number): boolean;
  deselectDrawing(): void;
  /** 0 when none. */
  getSelectedDrawing(): number;
  setDrawingLocked(id: number, locked: boolean): void;
  setDrawingHidden(id: number, hidden: boolean): void;
  lockAllDrawings(locked?: boolean): void;
  hideAllDrawings(hidden?: boolean): void;
  /** Arm a tool; the user places it with the mouse. */
  startDrawing(type: DrawingType, props?: DrawingProps | DrawingStyle): void;
  cancelDrawing(): void;
  getActiveDrawingTool(): string | null;
  /** Keep the tool armed after each placement until Esc / cancelDrawing. */
  setStayInDrawingMode(on: boolean): void;
  getStayInDrawingMode(): boolean;
  setDefaultDrawingProps(type: DrawingType, props: DrawingProps | null): boolean;
  getDefaultDrawingProps(type: DrawingType): DrawingProps | null;
  getAllDefaultDrawingProps(): Partial<Record<DrawingType, DrawingProps>>;
  setAllDefaultDrawingProps(defaults: Partial<Record<DrawingType, DrawingProps>>): { ok: boolean; rejected: string[] };
  /** Type id of a drawing, `''` when unknown. */
  getDrawingType(id: number): string;
  getDrawingLocked(id: number): boolean;
  getDrawingHidden(id: number): boolean;
  /** Copy of a drawing shifted by `dx` / `dy` CSS px (default 30); returns the new id, 0 when refused. */
  cloneDrawing(id: number, dx?: number, dy?: number): number;
  bringDrawingToFront(id: number): boolean;
  sendDrawingToBack(id: number): boolean;
  bringDrawingForward(id: number): boolean;
  sendDrawingBackward(id: number): boolean;
  /** One drawing as a JSON object string, `''` when unknown. */
  exportDrawingById(id: number): string;
  /** As ChartEngine.getDrawingToolSettingsSchema, for the tools this chart offers. */
  getDrawingToolSettingsSchema(type: DrawingType): DrawingPropSchema[] | null;
  getDrawingToolSettings(type: DrawingType): DrawingProps | null;
  setDrawingToolSettings(type: DrawingType, patch: DrawingProps): DrawingPropsResult;
  resetDrawingToolSettings(type: DrawingType): boolean;
  /** As ChartEngine.addDrawingListener; pointer events here are `contextmenu` only. */
  addDrawingListener(event: DrawingEventType, cb: (e: DrawingEvent) => void): () => void;
  /** Same JSON as ChartEngine.exportDrawingsJson. */
  exportDrawingsJson(): string;
  importDrawingsJson(json: string): void;
  /** Hide or show the drawing layer (drawings are kept). */
  setDrawingsVisible(visible: boolean): void;
  /** Called after any drawing is added, removed, moved, restyled, locked, hidden or (de)selected. */
  addDrawingsChangeListener(cb: () => void): () => void;
}

// ── Time & Sales tape (Enterprise) ──────────────────────────────────────────

/** Create a Time & Sales tape (Enterprise). */
export declare function createTapeBridge(
  canvas: HTMLCanvasElement,
  options?: TapeBridgeOptions,
): Promise<TapeEngine>;

/** Floats per print in the TapeEngine.append payload. */
export declare const TAPE_APPEND_STRIDE: 13;

export interface TapeBridgeOptions {
  licenseKey?: string | null;
  key?: string | null;
  theme?: 'dark' | 'light';
  /** Retained prints (50..20000). */
  capacity?: number;
  /** Font / row multiplier (0.6..2). */
  textScale?: number;
  showMs?: boolean;
  highlightBig?: boolean;
  /** Placeholder shown while the tape is empty. */
  emptyText?: string;
  /** Badge shown while scrolled away from the live print. */
  pausedText?: string;
}

export type TapeField =
  | 'time' | 'price' | 'size' | 'value' | 'venue' | 'filled' | 'signal'
  | 'bid' | 'ask' | 'bidSize' | 'askSize' | 'count' | 'avgSize' | 'side';

export type TapeCellKind =
  | 'number' | 'clock' | 'logo' | 'sideChip' | 'signalChip' | 'label';

export interface TapeColumn {
  field: TapeField;
  kind?: TapeCellKind;
  /** Minimum width in CSS px. */
  minWidth?: number;
  /** Share of the leftover width this column takes. */
  grow?: number;
  align?: 'left' | 'center' | 'right';
  /** `'units'` uses the format of `setQtyUnits` (`'autoSize'` until set). */
  decimals?: number | 'compact' | 'autoPrice' | 'autoSize' | 'units';
  label?: string;
}

export interface TapePrint {
  ts: number;
  price: number;
  size: number;
  value: number;
  venue?: number;
  /** Taker side — true = buy. */
  buy?: boolean;
  /** 0 unknown, 1 bid, 2 ask, 3 mid. */
  filled?: number;
  big?: boolean;
  bid?: number;
  ask?: number;
  bidSize?: number;
  askSize?: number;
  count?: number;
  /** Aggressor order id, for `setMerge({ byOrder: true })`. */
  orderId?: string | number;
}

export interface TapePalette {
  bg?: string; text?: string; dim?: string; mute?: string; line?: string;
  hover?: string; bull?: string; bear?: string; accent?: string;
}

export interface TapeEngine {
  /** true when the license does not cover this engine. */
  readonly blocked: boolean;
  start(): void;
  stop(): void;
  resize(): void;
  destroy(): void;
  setColumns(cols: TapeColumn[], labels?: string[]): void;
  setVenue(slot: number, label: string, logo?: CanvasImageSource | null): void;
  /** Flat batch, oldest first, TAPE_APPEND_STRIDE floats per print. */
  append(rows: Float64Array, orderIds?: ArrayLike<string | number | null>): number;
  appendTrades(trades: TapePrint[]): number;
  setSignal(seq: number, sig: 'absorption' | 'exhaustion' | 'sweep' | 'none'): void;
  reset(): void;
  setCapacity(cap: number): void;
  setFilter(f: { minValue?: number; side?: 'buy' | 'sell' | null; venues?: number[] | null }): void;
  scrollBy(dx: number, dy: number): void;
  scrollToLive(): void;
  isLive(): boolean;
  rowCount(): number;
  contentWidth(): number;
  rowHeight(): number;
  setRateWindowMs(ms: number): void;
  getRates(nowMs?: number): { tps: number; vps: number; dps: number };
  setTheme(name: 'dark' | 'light'): void;
  setPalette(p: TapePalette): void;
  setTextScale(s: number): void;
  setShowMs(v: boolean): void;
  setHighlightBig(v: boolean): void;
  /** Ascending quote-value bands for the size tiers, e.g. */
  setBigTiers(tiers: ArrayLike<number>): void;
  setLabels(l: { empty?: string; paused?: string }): void;
  setTzOffsetMin(m: number): void;
  onHover(cb: (seq: number, event?: PointerEvent) => void): void;
  onClick(cb: (seq: number, event?: PointerEvent) => void): void;
  onLiveChange(cb: (isLive: boolean) => void): void;

  // Order-flow tools
  /** Merge prints into one row while they arrive within `windowMs` of the row's first print and match on every enabled key (venue always). */
  setMerge(options?: TapeMergeOptions & { enabled?: boolean }): boolean;
  getMerge(): Required<TapeMergeOptions> & { enabled: boolean };
  /** Totals since the last `reset()`: input prints and rows, summed size / value / buy / sell size. */
  getMergeStats(): TapeMergeStats;
  /** Large prints: a row (after merging) at or above `minSize` or `minValue` is flagged and highlighted; `filter: true` shows only those rows. */
  setLargePrint(options: { minSize?: number; minValue?: number; filter?: boolean; highlight?: boolean }): boolean;
  /** Convert print sizes (the quote value stays as sent). */
  setQtyUnits(config: QtyUnitsConfig | null): boolean;
  getQtyUnits(): Required<Omit<QtyUnitsConfig, 'pointValue'>> & { pointValue?: number } | null;
  /** Row `i` of the filtered view, 0 = newest; `null` past the end. */
  getRow(i: number): TapeRow | null;
}

export interface TapeRow {
  seq: number;
  ts: number;
  price: number;
  size: number;
  value: number;
  buy: boolean;
  /** Prints in the row. */
  count: number;
  big: boolean;
}

export interface TapeMergeOptions {
  /** Prints within this many ms of the row's first print may join it (0–60000). */
  windowMs?: number;
  /** Only prints at the same price join. */
  byPrice?: boolean;
  /** Only prints on the same side join. */
  bySide?: boolean;
  /** Only prints with the same `orderId` join. */
  byOrder?: boolean;
  /** Price shown for a merged row. */
  price?: 'last' | 'first' | 'vwap';
}

export interface TapeMergeStats {
  prints: number;
  rows: number;
  size: number;
  value: number;
  buySize: number;
  sellSize: number;
}

// ── Options GEX (Enterprise) ────────────────────────────────────────────────
// Standalone engines. You compute the options data; each engine draws it on its own canvas.

export interface GexViewOptions {
  licenseKey?: string | null;
  key?: string | null;
  theme?: 'dark' | 'light';
  /** Color scheme (heatmap and surface views). */
  scheme?: number;
  /** Text size multiplier (gamma curve). */
  textSize?: number;
  /** Values printed in the cells (surface). */
  showValues?: boolean;
}

export interface GexGrid {
  /** Time columns. */
  cols: number;
  /** Strike rows. */
  rows: number;
  /** First column time and the step between columns, in milliseconds. */
  xStart: number;
  xStep: number;
  /** Lowest strike and the strike step. */
  yStart: number;
  yStep: number;
  /** Spot price per column (`NaN` = missing). */
  spots: NumArray;
  /** Sparse cells: column index, row index and the colored value, one entry per cell. */
  cellCol: ArrayLike<number>;
  cellRow: ArrayLike<number>;
  cellVal: ArrayLike<number>;
  /** Per cell, for the tooltip and the derived levels: net GEX, call OI, put OI. */
  cellGex?: ArrayLike<number>;
  cellCallOI?: ArrayLike<number>;
  cellPutOI?: ArrayLike<number>;
  /** Color range of `cellVal`. */
  vMin: number;
  vMax: number;
  /** `true` (default): diverging colors around 0, for signed values such as net GEX. */
  signed?: boolean;
}

/** Strike × time heatmap. */
export declare function createOptionsGexHeatmapView(canvas: HTMLCanvasElement, options?: GexViewOptions): Promise<GexHeatmapView>;

/** Drawing tools on a standalone options view (`view.drawing`). */
export interface ViewDrawingLayer {
  /** `onChange` after any edit, `onToolDone` when a tool finishes, `onSelect(id)` (0 = none), `onEdit(id, event)` on double-click. */
  setCallbacks(cb: { onChange?: () => void; onToolDone?: () => void; onSelect?: (id: number) => void; onEdit?: (id: number, e: MouseEvent) => void }): void;
  /** Arm a tool from VIEW_DRAWING_TOOLS (`null` disarms), optionally with a style. */
  setTool(tool: string | null, style?: ViewDrawingStyle): void;
  activeTool(): string | null;
  setStyle(patch: ViewDrawingStyle): void;
  cancel(): void;
  /** Esc: disarm the tool or drop the selection. */
  escape(): boolean;
  deleteSelected(): boolean;
  clear(): void;
  count(): number;
  exportJson(): string;
  importJson(json: string): void;
  setVisible(on: boolean): void;
  /** Decimals of the price labels on drawings. */
  setPrecision(decimals: number): void;
}

/** Colour as 0–255 channels; `lineWidth` in px. */
export interface ViewDrawingStyle {
  r?: number;
  g?: number;
  b?: number;
  lineWidth?: number;
  dashed?: boolean;
  fontSize?: number;
}

/** Drawing tool ids the standalone options views accept (the chart's tools that need no candles). */
export declare const VIEW_DRAWING_TOOLS: readonly string[];

export interface GexHeatmapView {
  /** Drawing tools on this view. */
  readonly drawing: ViewDrawingLayer;
  start(): void;
  stop(): void;
  resize(): void;
  destroy(): void;
  /** Replace the whole grid. */
  setGrid(grid: GexGrid): void;
  /** Color scheme for unsigned values, 0–7. */
  setScheme(scheme: number): void;
  /** Color window as fractions 0–1 of the value range. */
  setColorRange(lo: number, hi: number): void;
  /** Colour by log magnitude, so mid-size strikes stay visible next to the walls. */
  setLogScale(on: boolean): void;
  /** Call wall, put wall and the other levels derived from the grid. */
  setShowDerived(show: boolean): void;
  /** 0.6–2. */
  setTextSize(mult: number): void;
  setTheme(name: 'dark' | 'light'): void;
  /** Fit the whole grid. */
  resetView(): void;
  hasData(): boolean;
  onHover(cb: ((e: { active: true } | null) => void) | null): void;
}

export interface GammaCurveData {
  /** Strikes, one entry per option series (strike × expiry). */
  strikes: NumArray;
  /** Signed open interest per series, positive where dealers are long gamma (commonly call OI − put OI). */
  signedOi: ArrayLike<number>;
  /** Time to expiry in years, per series. */
  tYr: ArrayLike<number>;
  /** Implied volatility as a fraction (0.55 = 55 %), per series. */
  iv: ArrayLike<number>;
  spot: number;
  /** Your net GEX at spot. */
  netGex: number;
  /** Your gamma flip price; `0` takes the zero crossing of the curve. */
  flip?: number;
}

/** Net dealer gamma re-priced across a range of hypothetical spot prices (Black-Scholes). */
export declare function createGammaCurveView(canvas: HTMLCanvasElement, options?: GexViewOptions): Promise<GammaCurveView>;

export interface GammaCurveView {
  /** Drawing tools on this view. */
  readonly drawing: ViewDrawingLayer;
  start(): void;
  stop(): void;
  resize(): void;
  destroy(): void;
  setData(data: GammaCurveData | null): void;
  /** Values read from the curve. */
  /** `flip` read from the curve, `flipBe` the one you passed. */
  stats(): { netAtSpot: number; flip: number; flipBe: number; peakPrice: number; peakVal: number; maxAbs: number; cells: number } | null;
  setTheme(name: 'dark' | 'light'): void;
  setTextSize(mult: number): void;
  resetView(): void;
  hasData(): boolean;
}

export interface OptionsSurfaceGrid {
  /** Expiry columns and strike rows. */
  nCols: number;
  nRows: number;
  /** Strikes, highest first. */
  strikes: NumArray;
  /** Column labels, e.g. */
  dayLabels: string[];
  expiryLabels: string[];
  /** Implied volatility in percent (55 = 55 %): mark, call, put. */
  mark: ArrayLike<number>;
  call: ArrayLike<number>;
  put: ArrayLike<number>;
  /** Call delta, −1..1. */
  delta: ArrayLike<number>;
  /** Shown in the tooltip; pass `NaN` where you have none. */
  moneyness: ArrayLike<number>;
  /** Open interest in coins. */
  oi: ArrayLike<number>;
  /** Net GEX, vanna and charm exposure, dealer sign applied. */
  gex: ArrayLike<number>;
  vex: ArrayLike<number>;
  cex: ArrayLike<number>;
  /** Premium in USD (call + put). */
  prem: ArrayLike<number>;
  spot: number;
  /** Spot in USD, to show OI as USD notional. */
  usdPerCoin: number;
}

/** Strike × expiry surface (IV, delta, OI, …). */
export declare function createOptionsSurfaceView(canvas: HTMLCanvasElement, options?: GexViewOptions): Promise<OptionsSurfaceView>;

export interface OptionsSurfaceView {
  /** Drawing tools on this view. */
  readonly drawing: ViewDrawingLayer;
  start(): void;
  stop(): void;
  resize(): void;
  destroy(): void;
  setGrid(grid: OptionsSurfaceGrid): void;
  /** 0 mark IV, 1 call IV, 2 put IV, 3 skew (put − call), 4 delta, 5 OI in USD, 6 OI in coins, 7 GEX, 8 vanna exposure, 9 charm exposure, 10 premium in USD. */
  setMetric(metric: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10): void;
  /** `8` the IV ramp (default), `0`–`7` other schemes. */
  setScheme(scheme: number): void;
  setShowValues(on: boolean): void;
  /** Y axis: 0 strike, 1 % from spot. */
  setAxisMode(mode: 0 | 1): void;
  /** Fill between listed strikes; off shows only real cells. */
  setInterpolate(on: boolean): void;
  setTheme(name: 'dark' | 'light'): void;
  resetView(): void;
  hasData(): boolean;
  /** The tooltip is drawn by the engine; the callback only reports hover on / off. */
  onHover(cb: ((e: { active: true } | null) => void) | null): void;
}

// ── Book feed ────────────────────────────────────────────────────────────────
// One order book fed by a snapshot plus level updates, pushed to Orderbook, DOM Ladder and
// Tick Stream panels at most `maxHz` times a second, grouped to each panel's row step.

/** Levels as `[price, qty]` pairs or flat `[price, qty, …]`; numeric strings (as venues send them) are accepted. */
export type BookFeedLevels = NumArray | ArrayLike<readonly [number | string, number | string]> | ArrayLike<string>;

export interface BookFeedOptions {
  /** Levels per side pushed to each panel. */
  depth?: number;
  /** Levels per side kept in memory; the farthest from the market are dropped. */
  maxLevels?: number;
  /** Pushes per second to each panel. */
  maxHz?: number;
  /** The venue's price increment. */
  tickSize?: number;
  /** Updates with a `seq` held while not synced (before the first snapshot, after a gap) and replayed after the next snapshot. */
  maxPending?: number;
  /** Verify messages that carry `meta.checksum`: `compute` gets the top `levels` (default 25) per side, best first, flat `[price, qty, …]`, and returns a 32-bit number. */
  checksum?: BookFeedChecksum | BookFeedChecksum['compute'];
}

export interface BookFeedChecksum {
  /** Levels per side passed to `compute`, 1–1000. */
  levels?: number;
  /** Signed and unsigned 32-bit results compare equal. */
  compute(bids: Float64Array, asks: Float64Array): number;
}

/** Sequence numbers of a message. */
export interface BookFeedMeta {
  /** This message's last update id. */
  seq?: number;
  /** The previous message's id. */
  prevSeq?: number;
  /** The first update id this message covers. */
  firstSeq?: number;
  /** The venue's checksum of the book after this message; needs the `checksum` option. */
  checksum?: number;
  /** Event time in ms; Tick Stream draws the book at this time. */
  ts?: number;
}

/** Why the book is out of sync. */
export interface BookFeedGap {
  reason: 'sequence' | 'checksum';
  /** Last applied `seq` (`null` when the stream carries none). */
  lastSeq: number | null;
  seq: number | null;
  prevSeq?: number;
  firstSeq?: number;
  /** `reason: 'checksum'`: the venue's value and yours. */
  checksum?: number;
  computed?: number;
}

export interface BookFeed {
  /** Replace the whole book and reset the sequence to `meta.seq` (a lower seq is fine). */
  snapshot(bids: BookFeedLevels, asks: BookFeedLevels, meta?: BookFeedMeta): void;
  /** Set the size at each price (qty 0 removes it). */
  update(bids: BookFeedLevels | null, asks: BookFeedLevels | null, meta?: BookFeedMeta): boolean;
  /** Called on a missing message or a checksum mismatch; updates are held until the next `snapshot`. */
  onGap(cb: ((gap: BookFeedGap) => void) | null): void;
  /** Push the book to a panel, or to `fn(bids, asks, mid, ts)` (for example to post it from a worker); `tickSize` groups its rows. */
  attach(panel: OrderbookEngine | DomLadderEngine | TickEngine | ((bids: Float64Array, asks: Float64Array, mid: number, ts: number) => void), options?: { tickSize?: number; type?: 'orderbook' | 'dom' | 'tick' }): () => void;
  /** Change a panel's row step after you call its `setTickSize`. */
  setTickSize(panel: OrderbookEngine | DomLadderEngine | TickEngine | ((bids: Float64Array, asks: Float64Array, mid: number, ts: number) => void), tickSize: number): void;
  /** The current book, best first, flat `[price, qty, …]`. */
  levels(depth?: number, tickSize?: number): { bids: Float64Array; asks: Float64Array };
  readonly bestBid: number;
  readonly bestAsk: number;
  readonly mid: number;
  /** `true` after a snapshot, `false` after a gap, a checksum mismatch or `clear()`. */
  readonly synced: boolean;
  /** Last applied `seq`, or `null`. */
  readonly seq: number | null;
  /** Updates held for the next snapshot. */
  readonly pending: number;
  readonly size: { bids: number; asks: number };
  /** Empty the book and the held updates (symbol change); updates are refused until the next snapshot. */
  clear(): void;
  destroy(): void;
}

export declare function createBookFeed(options?: BookFeedOptions): BookFeed;

// ── Order-flow tools ─────────────────────────────────────────────────────────
// The calculations behind the panel features, usable on their own.

export interface QtyUnitsConfig {
  /** Unit of the sizes you push. */
  input?: 'contracts' | 'base' | 'quote';
  /** Unit shown. */
  display?: 'contracts' | 'base' | 'quote' | 'notional';
  /** Size of one contract, in base units (or quote units with `contractCurrency: 'quote'`). */
  contractSize?: number;
  contractCurrency?: 'base' | 'quote';
  /** Quote value of a 1-point move for one contract (futures multiplier). */
  pointValue?: number;
  /** `'auto'` (default) or 0–8. */
  decimals?: number | 'auto';
  /** K / M / B / T. */
  abbreviate?: boolean;
  /** Thousands separator. */
  grouping?: boolean;
  /** Up to 8 characters each, e.g. */
  prefix?: string;
  suffix?: string;
}

export interface QtyUnits {
  readonly config: Required<Omit<QtyUnitsConfig, 'pointValue'>> & { pointValue?: number };
  /** True when input and display units are the same. */
  readonly identity: boolean;
  /** A size in input units at `price`, in display units. */
  convert(qty: number, price: number): number;
  /** A display-unit value as text. */
  format(value: number): string;
  /** `format(convert(qty, price))`. */
  formatQty(qty: number, price: number): string;
}

/** Unit converter + formatter. */
export declare function createQtyUnits(config?: QtyUnitsConfig): QtyUnits;
/** The quantity text the panels draw. */
export declare function formatQuantity(value: number, options?: Pick<QtyUnitsConfig, 'decimals' | 'abbreviate' | 'grouping' | 'prefix' | 'suffix'>): string;

export interface BookDeltaOptions {
  /** 0 = since the previous snapshot; otherwise a rolling window in ms (≤ 600000). */
  windowMs?: number;
  /** Sum outward from the inside market (best bid down, best ask up). */
  cumulative?: boolean;
}

export interface BookDeltaSide {
  /** Size added, size pulled (positive) and their difference. */
  added: number;
  pulled: number;
  net: number;
}

export interface BookDeltaResult {
  /** Flat `[price, delta, …]`: bids first, then asks. */
  rows: Float64Array;
  bid: BookDeltaSide;
  ask: BookDeltaSide;
  windowMs: number;
  cumulative: boolean;
  snapshots: number;
  /** Time actually covered by the window, ms. */
  spanMs: number;
  ts: number;
}

export interface BookDelta {
  setOptions(options: BookDeltaOptions): void;
  readonly windowMs: number;
  readonly cumulative: boolean;
  /** Feed one snapshot; `ts` in ms (default now). */
  push(bids: NumArray | Array<[number, number]>, asks: NumArray | Array<[number, number]>, ts?: number): BookDeltaResult;
  result(): BookDeltaResult;
  reset(): void;
}

/** Book delta from successive snapshots. */
export declare function createBookDelta(options?: BookDeltaOptions & { maxEvents?: number }): BookDelta;

export interface ImbalanceOptions {
  /** `false` turns the feature off. */
  enabled?: boolean;
  /** Levels per side in the top-N ratio and the level pairs, 1–50. */
  levels?: number;
  /** A level pair is highlighted when its larger side is at least this many times the smaller, 1.1–50. */
  threshold?: number;
  /** Draw the top-N meter. */
  meter?: boolean;
  /** Draw the read (now / next / trend) and mark its target and trigger levels. */
  read?: boolean;
  /** Your own wording, e.g. */
  readText?: ((read: BookRead, format: { price(p: number): string; qty(q: number): string }) => { now: string; next: string; trend: string }) | null;
}

export interface BookImbalancePair {
  rank: number;
  bidPrice: number;
  bidQty: number;
  askPrice: number;
  askQty: number;
  /** (bid − ask) / (bid + ask). */
  imbalance: number;
}

export interface BookImbalance {
  /** (bids − asks) / (bids + asks) over the top levels: −1 all asks, +1 all bids. */
  ratio: number;
  bidQty: number;
  askQty: number;
  bidLevels: number;
  askLevels: number;
  levels: number;
  threshold: number;
  pairs: BookImbalancePair[];
  highlights: Array<{ price: number; side: 'bid' | 'ask'; ratio: number; rank: number }>;
}

/** Resting-book imbalance; `bids` / `asks` best price first. */
export declare function computeBookImbalance(
  bids: NumArray | Array<[number, number]>,
  asks: NumArray | Array<[number, number]>,
  options?: { levels?: number; threshold?: number },
): BookImbalance;

export interface BookRead {
  /** `none` when there are fewer than 3 level pairs. */
  state: 'bid' | 'ask' | 'balanced' | 'none';
  lean: 'up' | 'down' | 'none';
  ratio: number;
  bidShare: number;
  levels: number;
  /** Largest opposite level in the top levels (0 = none). */
  target: number;
  /** Largest level on the heavier side; trading through it voids the lean (0 = none). */
  trigger: number;
  bidWall: number;
  askWall: number;
  tone: -1 | 0 | 1;
  trend:
    | { source: 'none'; dir: 0 }
    | { source: 'delta'; dir: -1 | 0 | 1; bidNet: number; askNet: number; spanMs: number }
    | { source: 'share'; dir: -1 | 0 | 1; shift: number; spanMs: number };
  /** The lines drawn on the panel. */
  text: { now: string; next: string; trend: string };
}

export interface TapeMerger {
  readonly options: Required<TapeMergeOptions> & { enabled: boolean; largeSize: number; largeValue: number };
  setOptions(options: TapeMergeOptions & { enabled?: boolean; largeSize?: number; largeValue?: number }): void;
  readonly stats: TapeMergeStats;
  /** Prints oldest first. */
  push(prints: TapePrint[]): { updated: TapeMergedRow | null; rows: TapeMergedRow[] };
  /** Stop merging into the open row. */
  close(): void;
  reset(): void;
}

export interface TapeMergedRow {
  ts: number; lastTs: number; firstPrice: number; lastPrice: number;
  size: number; value: number; buySize: number; sellSize: number; count: number; prints: number;
  buy: boolean; venue: number; big: boolean; orderId: string | number | null;
}

/** The merger the tape uses, for your own rows. */
export declare function createTapeMerger(options?: TapeMergeOptions & { enabled?: boolean; largeSize?: number; largeValue?: number }): TapeMerger;

// ── Datafeed ────────────────────────────────────────────────────────────────

/** Bar length. */
export type ResolutionString = string;

/** What your datafeed supports, answered once by `onReady`. */
export interface DatafeedConfiguration {
  supportedResolutions?: ResolutionString[];
  exchanges?: Array<{ value: string; name: string; desc?: string }>;
  symbolTypes?: Array<{ name: string; value: string }>;
  supportsSearch?: boolean;
  supportsTime?: boolean;
  [key: string]: unknown;
}

/** One instrument, answered by `resolveSymbol`. */
export interface SymbolInfo {
  name: string;
  ticker?: string;
  description?: string;
  exchange?: string;
  type?: string;
  /** IANA zone of the exchange, e.g. */
  timezone?: string;
  /** `'24x7'`, or `HHMM-HHMM[:days]` ranges joined by `,` (days 1 Sunday … 7 Saturday), e.g. */
  session?: string;
  pricePrecision?: number;
  tickSize?: number;
  pricescale?: number;
  minmov?: number;
  volumePrecision?: number;
  /** `false` for daily-and-up data only. */
  hasIntraday?: boolean;
  supportedResolutions?: ResolutionString[];
  [key: string]: unknown;
}

/** Symbol info after the chart read it. */
export interface ResolvedSymbolInfo {
  name: string;
  ticker: string;
  description: string;
  exchange: string;
  type: string;
  timezone: string;
  session: string;
  pricePrecision: number;
  tickSize: number;
  volumePrecision: number;
  hasIntraday: boolean;
  supportedResolutions: ResolutionString[] | null;
  raw: SymbolInfo;
}

/** A trading session read from `SymbolInfo.session`. */
export interface TradingSession {
  spec: string;
  timezone: string;
  alwaysOpen: boolean;
  /** `overnight` ranges end the next day. */
  ranges: Array<{ start: number; end: number; days: number[]; overnight: boolean }>;
}

/** One candle. */
export interface Bar {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume?: number;
  buyVolume?: number;
}

/** Window of a `getBars` request: bars with `from <= time < to`, Unix seconds. */
export interface PeriodParams {
  from: number;
  to: number;
  /** Bars wanted, counted back from `to`. */
  countBack: number;
  /** `true` for the first request after a symbol or resolution change. */
  firstDataRequest: boolean;
  /** Aborted when the answer is no longer needed (symbol or resolution changed, `destroy`). */
  signal: AbortSignal;
}

/** `noData: true` = nothing older than `to`; with `nextTime`, the time of the next older bar. */
export interface HistoryMetadata {
  noData?: boolean;
  nextTime?: number;
}

export interface SearchSymbolResult {
  symbol: string;
  description?: string;
  exchange?: string;
  type?: string;
  ticker?: string;
  [key: string]: unknown;
}

/** Your data source. */
export interface Datafeed {
  onReady?(callback: (config: DatafeedConfiguration) => void): void | Promise<DatafeedConfiguration>;
  resolveSymbol(symbol: string, onResolved: (info: SymbolInfo) => void, onError: (reason: string | Error) => void): void | Promise<SymbolInfo>;
  /** Answer `onResult(bars, meta)` with bars ascending, or resolve to `Bar[]` or `{ bars, noData, nextTime }`. */
  getBars(symbolInfo: SymbolInfo, resolution: ResolutionString, period: PeriodParams, onResult: (bars: Bar[], meta?: HistoryMetadata) => void, onError: (reason: string | Error) => void): void | Promise<Bar[] | ({ bars: Bar[] } & HistoryMetadata)>;
  /** Call `onTick` with the forming bar on every update, and with the new bar when one opens. */
  subscribeBars?(symbolInfo: SymbolInfo, resolution: ResolutionString, onTick: (bar: Bar) => void, subscriberUid: string, onResetCache: () => void): void;
  unsubscribeBars?(subscriberUid: string): void;
  /** Unix seconds (or milliseconds) of your server, to place the first request window. */
  getServerTime?(callback: (time: number) => void): void | Promise<number>;
  searchSymbols?(query: string, exchange: string, symbolType: string, onResult: (items: SearchSymbolResult[]) => void): void | Promise<SearchSymbolResult[]>;
}

export interface BarsLoadedEvent {
  /** First and last bar time of the batch, Unix seconds. */
  from: number;
  to: number;
  count: number;
  /** `true` for a page of older bars added on the left. */
  older: boolean;
}

export interface DatafeedError {
  /** Which step failed. */
  kind: 'ready' | 'resolve' | 'bars' | 'history' | 'subscribe' | 'resolution' | 'timezone' | 'session';
  message: string;
  symbol: string | null;
  resolution: ResolutionString | null;
  retryInMs?: number;
  error?: unknown;
}

export interface DatafeedEvents {
  symbolResolved: ResolvedSymbolInfo;
  barsLoaded: BarsLoadedEvent;
  loadingChange: boolean;
  error: DatafeedError;
  noMoreHistory: undefined;
}

export interface DatafeedControllerOptions {
  /** Load this symbol at once. */
  symbol?: string;
  /** Initial resolution; default the first one the symbol or configuration supports. */
  resolution?: ResolutionString;
  /** Bars in the first request. */
  initialBars?: number;
  canvas?: HTMLCanvasElement;
  /** Bars per older page. */
  pageSize?: number;
  /** Request older bars when fewer than this many are left of the view. */
  prefetchBars?: number;
  /** Time axis zone: `'exchange'` (default, the symbol's zone), `'local'`, `'UTC'` or an IANA name. */
  displayTimezone?: string;
  /** Apply precision, time zone and session from the symbol info. */
  applySymbolInfo?: boolean;
  /** `false` to keep feeding the order-flow indicators yourself. */
  orderFlow?: 'auto' | false;
  /** Show the chart's loading indicator during the first load. */
  showLoading?: boolean;
  /** Per request, ms. */
  requestTimeout?: number;
  /** Retries of a failed first load. */
  maxRetries?: number;
  /** Fetch the bars missed while the page was hidden longer than this, ms. */
  resyncAfterHiddenMs?: number;
  onSymbolResolved?: (info: ResolvedSymbolInfo) => void;
  onBarsLoaded?: (e: BarsLoadedEvent) => void;
  onLoadingChange?: (loading: boolean) => void;
  onError?: (e: DatafeedError) => void;
  onNoMoreHistory?: () => void;
}

export interface DatafeedControllerState {
  symbol: string | null;
  resolution: ResolutionString | null;
  status: 'idle' | 'loading' | 'ready' | 'error';
  loading: boolean;
  bars: number;
  hasMoreHistory: boolean;
  /** Realtime bars dropped because they were older than the last bar. */
  outOfOrder: number;
  /** Time axis offset from UTC in seconds, `null` before the first symbol. */
  timezoneOffset: number | null;
}

export interface DatafeedController {
  /** Resolves with the configuration from `onReady`. */
  readonly ready: Promise<DatafeedConfiguration>;
  /** Switch symbol (and optionally resolution). */
  setSymbol(symbol: string, resolution?: ResolutionString): Promise<ResolvedSymbolInfo | null>;
  /** Resolves `false` when the resolution is not supported or the load failed. */
  setResolution(resolution: ResolutionString): Promise<boolean>;
  /** Load the current symbol and resolution again, keeping the view. */
  reload(): Promise<void>;
  /** Fetch the bars since the last bar and merge them. */
  resync(): Promise<void>;
  /** Request one page of older bars now. */
  loadOlder(count?: number): Promise<number>;
  getSymbol(): string | null;
  getResolution(): ResolutionString | null;
  getSymbolInfo(): ResolvedSymbolInfo | null;
  getSession(): TradingSession | null;
  /** The session as flat `[open, close, kind]` triples in UTC seconds over `[from, to]` (default: the loaded bars), each day placed with that day's offset. */
  getSessionIntervals(from?: number, to?: number): Float64Array;
  getConfiguration(): DatafeedConfiguration | null;
  /** Unix seconds by the server clock when `getServerTime` is implemented, else the local clock. */
  getServerTime(): number;
  hasMoreHistory(): boolean;
  isLoading(): boolean;
  getState(): DatafeedControllerState;
  /** Empty array when the datafeed has no `searchSymbols`. */
  searchSymbols(query: string, exchange?: string, symbolType?: string): Promise<SearchSymbolResult[]>;
  /** Returns an unsubscribe function. */
  on<K extends keyof DatafeedEvents>(type: K, cb: (payload: DatafeedEvents[K]) => void): () => void;
  /** Unsubscribe from the datafeed and drop pending requests. */
  destroy(): void;
}

/** Drive a chart from your datafeed: symbol and resolution, history paging on scroll, realtime bars. */
export declare function createDatafeedController(chart: ChartEngine, datafeed: Datafeed, options?: DatafeedControllerOptions): DatafeedController;

// ── Snapshots ───────────────────────────────────────────────────────────────

/** `'theme'` keeps the chart background, `'transparent'` leaves it out, any CSS colour fills behind. */
export type SnapshotBackground = 'theme' | 'transparent' | (string & {});

/** Bar above the image. */
export interface SnapshotHeader {
  symbol?: string;
  interval?: string;
  exchange?: string;
  title?: string;
  /** `true` prints the local date and time; a string prints that text instead. */
  showTime?: boolean | string;
  /** Open, high, low, close and change of the last bar (chart only). */
  showOhlc?: boolean;
  /** Decimals for the OHLC values. */
  precision?: number;
}

export interface SnapshotWatermark {
  text?: string;
  /** Image URL or element. */
  image?: string | CanvasImageSource;
  /** Default `'center'`. */
  position?: 'center' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  /** 0–1. */
  opacity?: number;
  /** Text colour. */
  color?: string;
  /** Text size in CSS px. */
  fontSize?: number;
  /** Image width in CSS px; the height follows the aspect ratio. */
  width?: number;
}

export interface PanelSnapshotOptions {
  /** Device px per CSS px, 1–4. */
  scale?: number;
  /** Default `'theme'`. */
  background?: SnapshotBackground;
  header?: false | SnapshotHeader;
  watermark?: string | SnapshotWatermark;
  /** Header colours for a panel. */
  theme?: 'dark' | 'light';
}

export interface SnapshotOptions extends Omit<PanelSnapshotOptions, 'theme'> {
  /** The legend in the top-left corner. */
  legend?: boolean;
  /** Default `true`. */
  drawings?: boolean;
  /** Built-in and custom indicators. */
  indicators?: boolean;
  /** Orders, positions, executions and price alert lines. */
  tradingLines?: boolean;
  /** The crosshair and the hover tooltip at the pointer. */
  crosshair?: boolean;
  /** Your own HTML laid over the chart (a custom legend). */
  overlay?: HTMLElement | HTMLElement[];
}

export interface SnapshotResult {
  ok: boolean;
  /** Set when `ok` is false. */
  reason?: 'unsupported' | 'denied' | 'blocked' | 'capture-failed' | 'error';
  message?: string;
}

export interface SnapshotUploadOptions {
  headers?: Record<string, string>;
  /** Multipart field holding the image. */
  fieldName?: string;
  fileName?: string;
  /** Extra form fields sent with the image. */
  fields?: Record<string, string | number>;
  signal?: AbortSignal;
  /** Default `'image/png'`. */
  type?: 'image/png' | 'image/jpeg' | 'image/webp';
  quality?: number;
}

/** Snapshot methods of the chart and of the Orderbook, DOM Ladder and Tick Stream panels. */
export interface SnapshotMethods<O> {
  // Snapshots
  /** The view as a new canvas, in one offscreen frame. */
  takeSnapshot(options?: O): Promise<HTMLCanvasElement>;
  /** The snapshot encoded as an image. */
  snapshotToBlob(options?: O, type?: 'image/png' | 'image/jpeg' | 'image/webp', quality?: number): Promise<Blob>;
  /** Saves `<symbol or chart>-YYYYMMDD-HHMMSS.png` when no name is given; `.jpg` / `.webp` names pick the format. */
  downloadSnapshot(fileName?: string, options?: O): Promise<SnapshotResult>;
  /** Copies the image to the clipboard. */
  copySnapshot(options?: O): Promise<SnapshotResult>;
  /** Opens the image in a new tab. */
  openSnapshot(options?: O): Promise<SnapshotResult>;
  /** POSTs the image as multipart form data. */
  uploadSnapshot(url: string, options?: O, upload?: SnapshotUploadOptions): Promise<string>;
}

export interface ComposeSnapshotsOptions {
  /** Default: the square root of the item count, rounded up. */
  columns?: number;
  /** CSS px between cells. */
  gap?: number;
  background?: SnapshotBackground;
  header?: false | SnapshotHeader;
  theme?: 'dark' | 'light';
  /** Passed to every engine's `takeSnapshot`. */
  scale?: number;
}

export type ComposeSnapshotItem =
  | SnapshotMethods<any>
  | { source: SnapshotMethods<any>; options?: SnapshotOptions | PanelSnapshotOptions }
  | HTMLCanvasElement
  | ImageBitmap;

/** Several charts and panels in one image, in rows of `columns`. */
export declare function composeSnapshots(items: ComposeSnapshotItem[], options?: ComposeSnapshotsOptions): Promise<HTMLCanvasElement>;

export interface DrawingToolIconOptions {
  /** CSS px for the `width` / `height` attributes. */
  size?: number;
}

/** SVG markup for a drawing tool, action (`cursor`, `magnetstrong`, `removeall`, …) or `icon`-tool symbol (`sym-*`). */
export declare function getDrawingToolIcon(id: string, options?: DrawingToolIconOptions): string;
/** Every id `getDrawingToolIcon` accepts. */
export declare function listDrawingToolIcons(): string[];

export interface DrawingToolStyle { hex: string; r: number; g: number; b: number; lineWidth: number; dashed: boolean; alpha: number; fontSize?: number }
/** Factory look of the built-in drawing tools (colour, width, dash, alpha, font size). */
export declare const DRAWING_TOOL_DEFAULTS: Readonly<Record<string, Readonly<{ color: string; lineWidth: number; alpha: number; dashed: boolean; fontSize?: number }>>>;
/** DRAWING_TOOL_DEFAULTS row as a DrawingStyle-like record; null for an unknown tool. */
export declare function drawingToolStyle(id: string): DrawingToolStyle | null;

// ── Marks, data window, legend, chart sync ──────────────────────────────────

export type MarkShape = 'circle' | 'flag' | 'arrowUp' | 'arrowDown' | 'label';

export interface BarMark {
  /** Your id; generated when missing. */
  id?: string | number;
  /** Unix seconds. */
  time: number;
  /** 1–3 characters drawn in the shape (`label` shape: up to 16). */
  label?: string;
  /** Plain text of the hover card; `\n` breaks lines. */
  text?: string | string[];
  tooltip?: string | string[];
  /** CSS colour. */
  color?: string;
  /** Label colour. */
  textColor?: string;
  shape?: MarkShape;
  /** Diameter in px, 10–40. */
  size?: number;
  /** Default: `'belowBar'` for `arrowUp`, `'aboveBar'` otherwise. */
  position?: 'aboveBar' | 'belowBar' | 'inBar';
}

/** A mark on the time axis. */
export interface TimescaleMark extends Omit<BarMark, 'size' | 'position'> {}

export interface MarksOptions {
  visible?: boolean;
  /** Hover card on / off. */
  tooltip?: boolean;
  /** `'chart'` (default): text, the bars around the mark and the move since it; `'compact'`: without the bars. */
  tooltipStyle?: 'chart' | 'compact';
  /** Text size of the hover card and timescale marks, 0.6–2. */
  textSize?: number;
}

export interface MarkEvent {
  /** Pointer position on the canvas (CSS px) and on the page. */
  x: number;
  y: number;
  clientX: number;
  clientY: number;
  /** Centre of the drawn mark. */
  markX: number;
  markY: number;
  /** Bar index the mark sits on; `null` for a timescale mark outside the bars. */
  bar: number | null;
  pointerType: string;
  originalEvent: PointerEvent;
}

export type ReadoutUnit = 'price' | 'quantity' | 'usd' | 'percent' | 'ratio' | 'number' | 'integer' | 'state' | 'duration' | 'time';

export interface ReadoutValue {
  key: string;
  label: string;
  /** `null` when the series has no value at that bar. */
  value: number | null;
  /** The plotted colour; for a signed value without one, the up / down colour by sign; else `null`. */
  color: string | null;
  unit: ReadoutUnit;
  /** The value as the legend would print it. */
  text: string;
}

export interface ReadoutIndicator {
  /** Built-in indicator key (`'rsi'`, `'cvd'`, …) or `'custom:<id>'` for an indicator added with addIndicator. */
  id: string;
  name: string;
  /** `'price'` = drawn on the price pane. */
  pane: 'price' | 'pane';
  values: ReadoutValue[];
}

export interface DataWindow {
  bar: number;
  /** Unix seconds (wall clock). */
  time: number;
  /** `true` while the bar is the one under the crosshair. */
  live: boolean;
  ohlcv: { open: number | null; high: number | null; low: number | null; close: number | null; volume: number | null };
  /** Close against the previous bar's close. */
  change: { value: number | null; percent: number | null };
  /** Up or down candle colour of the bar. */
  color: string | null;
  indicators: ReadoutIndicator[];
}

export interface LegendFormat {
  price?(value: number): string;
  volume?(value: number): string;
  change?(value: number, percent: number | null): string;
  /** Indicator values. */
  value?(value: number, info: { unit: ReadoutUnit; label: string }): string;
}

export interface LegendOptions {
  /** The whole legend. */
  visible?: boolean;
  /** O H L C values. */
  showOhlc?: boolean;
  /** Change against the open. */
  showChange?: boolean;
  /** Volume. */
  showVolume?: boolean;
  /** One row per price-pane indicator under the OHLC row. */
  showIndicators?: boolean;
  /** Values in those rows. */
  showIndicatorValues?: boolean;
  /** Names at the top of the indicator panes. */
  showPaneTitles?: boolean;
  /** Your own number formatting, on the chart and in getLegendData. */
  format?: LegendFormat | null;
}

export interface LegendData {
  visible: boolean;
  bar: number;
  time: number;
  /** `true` while the legend follows the crosshair. */
  live: boolean;
  ohlc: { open: number | null; high: number | null; low: number | null; close: number | null; volume: number | null };
  /** Close against the open, as the legend prints it. */
  change: { value: number | null; percent: number | null };
  color: string | null;
  /** The texts the legend prints. */
  text: { open: string; high: string; low: string; close: string; change: string; volume: string };
  indicators: ReadoutIndicator[];
}

export interface CrosshairTimeEvent {
  visible: boolean;
  /** Unix seconds (wall clock); `NaN` when hidden. */
  time: number;
  price: number;
  /** Cursor height in the price pane, 0 top … 1 bottom. */
  ratio: number;
}

export interface ChartSyncLinks {
  /** Crosshair by time. */
  crosshair?: boolean;
  /** Visible window by time. */
  timeRange?: boolean;
  /** setSymbol reaches every chart's hook. */
  symbol?: boolean;
  /** setInterval reaches every chart's hook. */
  interval?: boolean;
  /** One drawing set for charts on the same symbol. */
  drawings?: boolean;
}

/** How a chart loads another symbol or interval. */
export interface ChartSyncHooks {
  setSymbol?(symbol: string): unknown;
  setInterval?(interval: string): unknown;
  setResolution?(resolution: string): unknown;
  /** Scopes shared drawings to charts on the same symbol. */
  getSymbol?(): string | null;
  /** Load about `count` older bars; resolves to the bars added. */
  loadOlder?(count?: number): Promise<number> | number;
  /** `false` stops the history requests. */
  hasMoreHistory?(): boolean;
}

export interface ChartSync {
  /** Returns a function that removes the chart. */
  add(chart: ChartEngine, hooks?: ChartSyncHooks): () => boolean;
  remove(chart: ChartEngine): boolean;
  destroy(): void;
  /** Throws on an unknown link or a non-boolean value. */
  setLinks(links: ChartSyncLinks): void;
  getLinks(): Required<ChartSyncLinks>;
  readonly charts: ChartEngine[];
  /** The chart the others follow: the last one panned, zoomed or set, else the first added. */
  getLeader(): ChartEngine | null;
  /** The window every chart shows (wall clock); `null` before data or with `timeRange` off. */
  getTimeRange(): { from: number; to: number } | null;
  /** Show `[from, to]` on every chart; `source` becomes the leader. */
  setTimeRange(from: number, to: number, source?: ChartEngine | null): boolean;
  /** Charts that show less or more than the group window because of a zoom limit. */
  getLimitedCharts(): Array<{ chart: ChartEngine; limited: 'minBars' | 'minBarSpacing' }>;
  /** Calls `setSymbol` on every chart except `source`. */
  setSymbol(symbol: string, source?: ChartEngine | null): Promise<void>;
  setInterval(interval: string, source?: ChartEngine | null): Promise<void>;
  setResolution(resolution: string, source?: ChartEngine | null): Promise<void>;
  getSymbol(): string | null;
  getInterval(): string | null;
  onSymbolChange(cb: (symbol: string, source: ChartEngine | null) => void): () => void;
  onIntervalChange(cb: (interval: string, source: ChartEngine | null) => void): () => void;
}

/** Link charts: crosshair and visible window by time, symbol and interval through hooks, optional shared drawings. */
export declare function createChartSync(links?: ChartSyncLinks): ChartSync;
