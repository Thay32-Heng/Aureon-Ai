export interface OHLCBar {
  time: string;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface TickerItem {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  category: "crypto" | "forex" | "commodity" | "index" | "stock";
}

export interface Signal {
  id: string;
  asset: string;
  symbol: string;
  category: string;
  direction: "LONG" | "SHORT" | "NEUTRAL";
  probability: number;
  confidence: number;
  aureonScore: number;
  entry: number;
  stopLoss: number;
  takeProfit: number;
  riskReward: number;
  timeframe: string;
  timestamp: string;
  regime: "Trending" | "Ranging" | "Volatile" | "Breakout";
  risk: "LOW" | "MEDIUM" | "HIGH";
}

export interface NewsItem {
  id: string;
  headline: string;
  source: string;
  time: string;
  sentiment: "bullish" | "bearish" | "neutral";
  impact: "high" | "medium" | "low";
  tags: string[];
}

export interface EconomicEvent {
  id: string;
  time: string;
  country: string;
  flag: string;
  event: string;
  impact: "high" | "medium" | "low";
  actual?: string;
  forecast: string;
  previous: string;
}

export interface MarketCard {
  symbol: string;
  name: string;
  price: number;
  change: number;
  changePct: number;
  high24h: number;
  low24h: number;
  volume: string;
  category: string;
  marketCap?: string;
  aureonScore: number;
  regime: "Trending" | "Ranging" | "Volatile" | "Breakout";
}

// --- Ticker Data ---
export const tickerData: TickerItem[] = [
  { symbol: "BTC/USD", name: "Bitcoin", price: 67284.50, change: 1842.30, changePct: 2.81, category: "crypto" },
  { symbol: "ETH/USD", name: "Ethereum", price: 3541.20, change: -87.40, changePct: -2.41, category: "crypto" },
  { symbol: "EUR/USD", name: "Euro", price: 1.0834, change: 0.0021, changePct: 0.19, category: "forex" },
  { symbol: "GBP/USD", name: "Pound", price: 1.2714, change: -0.0043, changePct: -0.34, category: "forex" },
  { symbol: "XAU/USD", name: "Gold", price: 2384.60, change: 12.80, changePct: 0.54, category: "commodity" },
  { symbol: "SPX", name: "S&P 500", price: 5421.03, change: 38.74, changePct: 0.72, category: "index" },
  { symbol: "NDX", name: "Nasdaq 100", price: 19284.50, change: -124.30, changePct: -0.64, category: "index" },
  { symbol: "DJI", name: "Dow Jones", price: 39412.80, change: 214.60, changePct: 0.55, category: "index" },
  { symbol: "USD/JPY", name: "Dollar/Yen", price: 149.84, change: 0.42, changePct: 0.28, category: "forex" },
  { symbol: "WTI", name: "Crude Oil", price: 82.41, change: -1.23, changePct: -1.47, category: "commodity" },
  { symbol: "SOL/USD", name: "Solana", price: 182.30, change: 8.40, changePct: 4.83, category: "crypto" },
  { symbol: "AAPL", name: "Apple", price: 218.54, change: 2.34, changePct: 1.08, category: "stock" },
  { symbol: "NVDA", name: "NVIDIA", price: 875.90, change: -18.40, changePct: -2.06, category: "stock" },
  { symbol: "XAG/USD", name: "Silver", price: 28.74, change: 0.34, changePct: 1.20, category: "commodity" },
  { symbol: "BNB/USD", name: "BNB", price: 584.20, change: 12.10, changePct: 2.11, category: "crypto" },
  { symbol: "USD/CHF", name: "Dollar/Franc", price: 0.9042, change: -0.0018, changePct: -0.20, category: "forex" },
];

// --- Market Overview Cards ---
export const marketCards: MarketCard[] = [
  {
    symbol: "BTC/USD", name: "Bitcoin", price: 67284.50, change: 1842.30, changePct: 2.81,
    high24h: 68100.00, low24h: 65200.00, volume: "$42.8B", category: "Crypto",
    aureonScore: 78, regime: "Trending",
  },
  {
    symbol: "ETH/USD", name: "Ethereum", price: 3541.20, change: -87.40, changePct: -2.41,
    high24h: 3680.00, low24h: 3490.00, volume: "$18.3B", category: "Crypto",
    aureonScore: 52, regime: "Ranging",
  },
  {
    symbol: "XAU/USD", name: "Gold", price: 2384.60, change: 12.80, changePct: 0.54,
    high24h: 2392.00, low24h: 2368.00, volume: "$138B", category: "Commodity",
    aureonScore: 64, regime: "Ranging",
  },
  {
    symbol: "SPX", name: "S&P 500", price: 5421.03, change: 38.74, changePct: 0.72,
    high24h: 5438.00, low24h: 5382.00, volume: "$24.1B", category: "Index",
    aureonScore: 71, regime: "Trending",
  },
  {
    symbol: "EUR/USD", name: "Euro / Dollar", price: 1.0834, change: 0.0021, changePct: 0.19,
    high24h: 1.0862, low24h: 1.0801, volume: "$6.2T", category: "Forex",
    aureonScore: 45, regime: "Ranging",
  },
  {
    symbol: "WTI", name: "Crude Oil", price: 82.41, change: -1.23, changePct: -1.47,
    high24h: 84.20, low24h: 81.90, volume: "$412B", category: "Commodity",
    aureonScore: 38, regime: "Volatile",
  },
];

// --- AI Signals ---
export const signals: Signal[] = [
  {
    id: "sig-001", asset: "Bitcoin", symbol: "BTC/USD", category: "Crypto",
    direction: "LONG", probability: 74, confidence: 81, aureonScore: 78,
    entry: 67100, stopLoss: 64800, takeProfit: 72500,
    riskReward: 2.35, timeframe: "4H", timestamp: "08:42 UTC",
    regime: "Trending", risk: "MEDIUM",
  },
  {
    id: "sig-002", asset: "EUR/USD", symbol: "EUR/USD", category: "Forex",
    direction: "SHORT", probability: 68, confidence: 72, aureonScore: 61,
    entry: 1.0838, stopLoss: 1.0870, takeProfit: 1.0780,
    riskReward: 1.81, timeframe: "1H", timestamp: "09:15 UTC",
    regime: "Ranging", risk: "LOW",
  },
  {
    id: "sig-003", asset: "Gold", symbol: "XAU/USD", category: "Commodity",
    direction: "LONG", probability: 62, confidence: 65, aureonScore: 64,
    entry: 2378, stopLoss: 2358, takeProfit: 2420,
    riskReward: 2.10, timeframe: "1D", timestamp: "06:00 UTC",
    regime: "Ranging", risk: "MEDIUM",
  },
  {
    id: "sig-004", asset: "NVIDIA", symbol: "NVDA", category: "Stock",
    direction: "SHORT", probability: 71, confidence: 69, aureonScore: 55,
    entry: 879.00, stopLoss: 912.00, takeProfit: 820.00,
    riskReward: 1.79, timeframe: "1D", timestamp: "14:30 UTC",
    regime: "Volatile", risk: "HIGH",
  },
  {
    id: "sig-005", asset: "Solana", symbol: "SOL/USD", category: "Crypto",
    direction: "LONG", probability: 80, confidence: 77, aureonScore: 82,
    entry: 178.50, stopLoss: 168.00, takeProfit: 205.00,
    riskReward: 2.52, timeframe: "4H", timestamp: "07:30 UTC",
    regime: "Breakout", risk: "MEDIUM",
  },
  {
    id: "sig-006", asset: "S&P 500", symbol: "SPX", category: "Index",
    direction: "NEUTRAL", probability: 51, confidence: 48, aureonScore: 50,
    entry: 5421, stopLoss: 5350, takeProfit: 5500,
    riskReward: 1.11, timeframe: "1D", timestamp: "13:00 UTC",
    regime: "Ranging", risk: "LOW",
  },
];

// --- Economic Events ---
export const economicEvents: EconomicEvent[] = [
  {
    id: "ev-001", time: "08:30", country: "US", flag: "🇺🇸",
    event: "CPI (YoY)", impact: "high",
    actual: "3.2%", forecast: "3.4%", previous: "3.5%",
  },
  {
    id: "ev-002", time: "10:00", country: "US", flag: "🇺🇸",
    event: "Fed Powell Speech", impact: "high",
    forecast: "—", previous: "—",
  },
  {
    id: "ev-003", time: "11:00", country: "EU", flag: "🇪🇺",
    event: "ECB Rate Decision", impact: "high",
    forecast: "4.50%", previous: "4.50%",
  },
  {
    id: "ev-004", time: "13:30", country: "US", flag: "🇺🇸",
    event: "Initial Jobless Claims", impact: "medium",
    forecast: "218K", previous: "221K",
  },
  {
    id: "ev-005", time: "14:00", country: "UK", flag: "🇬🇧",
    event: "BoE Interest Rate", impact: "high",
    forecast: "5.25%", previous: "5.25%",
  },
  {
    id: "ev-006", time: "16:30", country: "US", flag: "🇺🇸",
    event: "EIA Crude Oil Inventories", impact: "medium",
    forecast: "-1.8M", previous: "-2.1M",
  },
];

// --- News ---
export const newsItems: NewsItem[] = [
  {
    id: "n-001",
    headline: "Fed holds rates steady as inflation shows signs of cooling, Powell signals September cut possible",
    source: "Reuters", time: "2m ago",
    sentiment: "bullish", impact: "high",
    tags: ["Fed", "USD", "Rates"],
  },
  {
    id: "n-002",
    headline: "Bitcoin ETF inflows reach $842M in single day, BlackRock leads institutional demand surge",
    source: "Bloomberg", time: "14m ago",
    sentiment: "bullish", impact: "high",
    tags: ["BTC", "ETF", "Crypto"],
  },
  {
    id: "n-003",
    headline: "NVIDIA Q2 earnings beat estimates by 18%, data center revenue at record $26.3B",
    source: "CNBC", time: "38m ago",
    sentiment: "bullish", impact: "medium",
    tags: ["NVDA", "Earnings", "AI"],
  },
  {
    id: "n-004",
    headline: "Gold retreats from record highs as dollar rebounds on strong NFP data",
    source: "FX Street", time: "1h ago",
    sentiment: "bearish", impact: "medium",
    tags: ["Gold", "USD", "NFP"],
  },
  {
    id: "n-005",
    headline: "ECB members signal divergence on rate path; euro under pressure below 1.0850",
    source: "Financial Times", time: "2h ago",
    sentiment: "bearish", impact: "high",
    tags: ["EUR", "ECB", "Forex"],
  },
  {
    id: "n-006",
    headline: "Crude oil drops 1.5% as OPEC+ output data shows members exceeding production quotas",
    source: "OilPrice.com", time: "3h ago",
    sentiment: "bearish", impact: "medium",
    tags: ["WTI", "OPEC", "Oil"],
  },
];

// --- BTC/USD OHLC Data (4H candles) ---
function genCandles(base: number, n: number): OHLCBar[] {
  const bars: OHLCBar[] = [];
  let price = base;
  const startTime = new Date("2024-05-15T00:00:00Z");
  for (let i = 0; i < n; i++) {
    const dt = new Date(startTime.getTime() + i * 4 * 3600 * 1000);
    const open = price;
    const move = (Math.random() - 0.48) * price * 0.018;
    const close = open + move;
    const wickH = Math.random() * Math.abs(move) * 1.8;
    const wickL = Math.random() * Math.abs(move) * 1.8;
    const high = Math.max(open, close) + wickH;
    const low = Math.min(open, close) - wickL;
    const volume = 800 + Math.random() * 3200;
    bars.push({
      time: dt.toISOString().slice(0, 16).replace("T", " "),
      open: parseFloat(open.toFixed(2)),
      high: parseFloat(high.toFixed(2)),
      low: parseFloat(low.toFixed(2)),
      close: parseFloat(close.toFixed(2)),
      volume: parseFloat(volume.toFixed(0)),
    });
    price = close;
  }
  return bars;
}

export const btcCandles: OHLCBar[] = genCandles(62000, 80);

// Forecast overlay points (last 20 actual + 10 forecast)
export function getForecastData(candles: OHLCBar[]) {
  const last20 = candles.slice(-20);
  const lastClose = last20[last20.length - 1].close;
  const actual = last20.map((c, i) => ({ i: i, price: c.close, forecast: null as number | null }));
  const forecast: { i: number; price: null; forecast: number }[] = [];
  let fp = lastClose;
  for (let j = 1; j <= 10; j++) {
    fp = fp * (1 + (Math.random() - 0.45) * 0.008);
    forecast.push({ i: 20 + j - 1, price: null, forecast: parseFloat(fp.toFixed(2)) });
  }
  return [...actual, ...forecast];
}
