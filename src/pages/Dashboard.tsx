import { useState, useMemo } from "react";
import {
  ComposedChart, AreaChart, Area, Bar, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine,
} from "recharts";
import { PriceChange, SignalBadge, MarketRegimeBadge, ImpactDot, SentimentTag } from "../components/ui";

// ─── Sample data ────────────────────────────────────────────────────────────

const HOUR = new Date().getHours();
const greeting = HOUR < 12 ? "Good morning" : HOUR < 17 ? "Good afternoon" : "Good evening";

// Compact ticker items
const tickerAssets = [
  { symbol: "BTC/USD", price: 112450, changePct: 2.31, category: "crypto" },
  { symbol: "ETH/USD", price: 3842, changePct: 1.84, category: "crypto" },
  { symbol: "XAU/USD", price: 2412, changePct: 0.47, category: "commodity" },
  { symbol: "EUR/USD", price: 1.0834, changePct: -0.19, category: "forex" },
  { symbol: "S&P 500", price: 5847.12, changePct: 0.63, category: "index" },
  { symbol: "NASDAQ", price: 20432.8, changePct: -0.41, category: "index" },
];

// Deterministic sparkline helper
function spark(base: number, seed: number, n = 20) {
  return Array.from({ length: n }, (_, i) => ({
    v: base * (1 + Math.sin(i * 0.9 + seed) * 0.015 + Math.cos(i * 0.5 + seed * 2) * 0.008),
  }));
}

// Market overview cards
const overviewCards = [
  {
    symbol: "BTC/USD", name: "Bitcoin", price: 112450, changePct: 2.31, change: 2541.8,
    high: 113820, low: 109200, vol: "$58.4B", regime: "Trending" as const, signal: "LONG" as const,
    score: 82, category: "Crypto", seed: 1,
  },
  {
    symbol: "ETH/USD", name: "Ethereum", price: 3842, changePct: 1.84, change: 69.42,
    high: 3910, low: 3760, vol: "$22.1B", regime: "Trending" as const, signal: "LONG" as const,
    score: 71, category: "Crypto", seed: 2,
  },
  {
    symbol: "XAU/USD", name: "Gold", price: 2412, changePct: 0.47, change: 11.24,
    high: 2428, low: 2394, vol: "$142B", regime: "Ranging" as const, signal: "LONG" as const,
    score: 78, category: "Commodity", seed: 3,
  },
  {
    symbol: "EUR/USD", name: "Euro / Dollar", price: 1.0834, changePct: -0.19, change: -0.0021,
    high: 1.0862, low: 1.0801, vol: "$5.8T", regime: "Ranging" as const, signal: "SHORT" as const,
    score: 73, category: "Forex", seed: 4,
  },
  {
    symbol: "S&P 500", name: "S&P 500", price: 5847.12, changePct: 0.63, change: 36.74,
    high: 5872, low: 5812, vol: "$31.2B", regime: "Trending" as const, signal: "LONG" as const,
    score: 67, category: "Index", seed: 5,
  },
];

// Top signals
const topSignals = [
  {
    symbol: "BTC/USD", name: "Bitcoin", direction: "LONG" as const,
    probability: 76, score: 82, confidence: 81, risk: "MEDIUM" as const,
    entry: 111800, sl: 107500, tp: 122000, rr: 2.41, tf: "4H",
  },
  {
    symbol: "XAU/USD", name: "Gold", direction: "LONG" as const,
    probability: 71, score: 78, confidence: 74, risk: "LOW" as const,
    entry: 2404, sl: 2374, tp: 2468, rr: 2.13, tf: "1D",
  },
  {
    symbol: "EUR/USD", name: "Euro / Dollar", direction: "SHORT" as const,
    probability: 68, score: 73, confidence: 72, risk: "LOW" as const,
    entry: 1.0838, sl: 1.0874, tp: 1.0768, rr: 1.94, tf: "1H",
  },
];

// Economic calendar
const calEvents = [
  { time: "08:30", country: "US", flag: "🇺🇸", event: "US CPI (YoY)", impact: "high" as const, forecast: "3.2%", previous: "3.5%", actual: "3.1%" },
  { time: "14:00", country: "US", flag: "🇺🇸", event: "FOMC Meeting Minutes", impact: "high" as const, forecast: "—", previous: "—" },
  { time: "12:30", country: "US", flag: "🇺🇸", event: "Non-Farm Payrolls", impact: "high" as const, forecast: "185K", previous: "177K" },
  { time: "13:30", country: "US", flag: "🇺🇸", event: "GDP (QoQ)", impact: "high" as const, forecast: "2.4%", previous: "2.1%" },
  { time: "11:00", country: "EU", flag: "🇪🇺", event: "ECB Rate Decision", impact: "high" as const, forecast: "4.25%", previous: "4.50%" },
];

// News
const newsItems = [
  {
    headline: "Bitcoin breaks $112K as institutional ETF inflows hit weekly record of $1.4B",
    source: "Bloomberg", time: "6m ago", sentiment: "bullish" as const, impact: "high" as const,
    assets: ["BTC", "ETF"],
  },
  {
    headline: "Fed signals two rate cuts in H2 2025 — risk assets rally across global markets",
    source: "Reuters", time: "22m ago", sentiment: "bullish" as const, impact: "high" as const,
    assets: ["USD", "SPX", "Gold"],
  },
  {
    headline: "ECB holds rates steady; EUR/USD slides as Lagarde warns of growth headwinds",
    source: "FT", time: "1h ago", sentiment: "bearish" as const, impact: "high" as const,
    assets: ["EUR", "USD"],
  },
  {
    headline: "Gold retreats from $2,430 resistance as dollar index rebounds on jobs data beat",
    source: "Kitco", time: "2h ago", sentiment: "bearish" as const, impact: "medium" as const,
    assets: ["Gold", "USD"],
  },
];

// Generate BTC chart data centred on $112,450
function genChartData() {
  const n = 80;
  const bars: {
    t: string; o: number; h: number; l: number; c: number;
    vol: number; ema: number; forecastLow?: number; forecastHigh?: number; forecast?: number;
  }[] = [];
  let price = 97000;
  let emaVal = price;
  const k = 2 / (20 + 1);
  for (let i = 0; i < n; i++) {
    const date = new Date(2025, 4, 1);
    date.setHours(i * 4);
    const open = price;
    const drift = (Math.sin(i * 0.18) * 0.012 + 0.004);
    const noise = (Math.random() - 0.46) * 0.022;
    const close = open * (1 + drift + noise);
    const wickUp = Math.random() * Math.abs(close - open) * 1.6;
    const wickDn = Math.random() * Math.abs(close - open) * 1.6;
    const high = Math.max(open, close) + wickUp;
    const low = Math.min(open, close) - wickDn;
    const vol = 1200 + Math.random() * 4000;
    emaVal = close * k + emaVal * (1 - k);
    bars.push({
      t: `${date.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${String(date.getHours()).padStart(2, "0")}:00`,
      o: +open.toFixed(0), h: +high.toFixed(0), l: +low.toFixed(0), c: +close.toFixed(0),
      vol: +vol.toFixed(0), ema: +emaVal.toFixed(0),
    });
    price = close;
  }
  // Add forecast zone for last 12 bars
  const last = bars[bars.length - 1].c;
  for (let j = 0; j < 12; j++) {
    const fi = n - 12 + j;
    const fUp = last * (1 + j * 0.004);
    const fDn = last * (1 + j * 0.001);
    bars[fi].forecastHigh = +fUp.toFixed(0);
    bars[fi].forecastLow = +fDn.toFixed(0);
    bars[fi].forecast = +(last * (1 + j * 0.0025)).toFixed(0);
  }
  return bars;
}

const chartData = genChartData();

// ─── Sub-components ──────────────────────────────────────────────────────────

function MiniSparkline({ data, up, height = 28 }: { data: { v: number }[]; up: boolean; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 2, right: 0, left: 0, bottom: 2 }}>
        <defs>
          <linearGradient id={`sg-${up}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={up ? "#16C784" : "#EA3943"} stopOpacity={0.35} />
            <stop offset="100%" stopColor={up ? "#16C784" : "#EA3943"} stopOpacity={0} />
          </linearGradient>
        </defs>
        <Area type="monotone" dataKey="v" stroke={up ? "#16C784" : "#EA3943"} strokeWidth={1.5}
          fill={`url(#sg-${up})`} dot={false} isAnimationActive={false} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

function AureonScoreRing({ score, size = 40 }: { score: number; size?: number }) {
  const r = size * 0.38;
  const circ = 2 * Math.PI * r;
  const color = score >= 75 ? "#16C784" : score >= 55 ? "#F5A524" : "#EA3943";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1A2230" strokeWidth={3} />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={3}
          strokeDasharray={circ} strokeDashoffset={circ - (score / 100) * circ}
          strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="font-mono font-semibold leading-none" style={{ fontSize: size * 0.22, color }}>{score}</span>
      </div>
    </div>
  );
}

function ProbBar({ value, direction }: { value: number; direction: "LONG" | "SHORT" | "NEUTRAL" }) {
  const c = direction === "LONG" ? "#16C784" : direction === "SHORT" ? "#EA3943" : "#8B98A9";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-1 rounded-full bg-bg-elevated overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: c }} />
      </div>
      <span className="text-[11px] font-mono font-medium shrink-0" style={{ color: c }}>{value}%</span>
    </div>
  );
}

// Category accent color
const catColor: Record<string, string> = {
  Crypto: "#5B8CFF", Commodity: "#16C784", Forex: "#F5A524", Index: "#8B98A9",
};

// ─── Section: Compact ticker row ─────────────────────────────────────────────

function CompactTicker() {
  const sparkSets = useMemo(() =>
    tickerAssets.map((a) => spark(a.price, a.changePct)), []);

  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
      {tickerAssets.map((a, i) => {
        const up = a.changePct >= 0;
        const fmt = a.price >= 10000
          ? a.price.toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 })
          : a.price >= 100
          ? a.price.toFixed(2)
          : a.price.toFixed(4);
        return (
          <div key={a.symbol} className="bg-bg-primary border border-border rounded-xl px-3 py-2.5 flex items-center gap-2 hover:border-blue/20 transition-all">
            <div className="flex-1 min-w-0">
              <div className="text-[10px] uppercase tracking-widest text-text-3 mb-0.5">{a.symbol}</div>
              <div className={`text-[13px] font-mono font-semibold ${up ? "text-bull" : "text-bear"}`}>{fmt}</div>
              <PriceChange pct={a.changePct} size="xs" />
            </div>
            <div className="w-16 shrink-0">
              <MiniSparkline data={sparkSets[i]} up={up} height={28} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ─── Section 1: Market Overview Cards ────────────────────────────────────────

function MarketOverviewCard({ card }: { card: typeof overviewCards[0] }) {
  const up = card.changePct >= 0;
  const sparkData = useMemo(() => spark(card.price, card.seed), [card.seed, card.price]);
  const fmt = card.price >= 10000
    ? card.price.toLocaleString("en-US", { minimumFractionDigits: 0 })
    : card.price >= 100
    ? card.price.toFixed(2)
    : card.price.toFixed(4);
  const accent = catColor[card.category] ?? "#8B98A9";

  return (
    <div className="bg-bg-primary border border-border rounded-xl p-4 flex flex-col gap-3 hover:border-blue/20 transition-all">
      {/* Top row */}
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: accent }} />
            <span className="text-[9px] uppercase tracking-widest font-medium" style={{ color: accent }}>{card.category}</span>
          </div>
          <div className="text-[13px] font-semibold text-text-1">{card.symbol}</div>
          <div className="text-[10px] text-text-3">{card.name}</div>
        </div>
        <AureonScoreRing score={card.score} size={38} />
      </div>

      {/* Sparkline */}
      <MiniSparkline data={sparkData} up={up} height={36} />

      {/* Price */}
      <div>
        <div className={`text-[17px] font-mono font-semibold ${up ? "text-bull" : "text-bear"}`}>{fmt}</div>
        <PriceChange pct={card.changePct} value={card.change} size="xs" />
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <MarketRegimeBadge regime={card.regime} />
        <SignalBadge direction={card.signal} />
      </div>
    </div>
  );
}

// ─── Section 2: AI Market Intelligence ───────────────────────────────────────

const regimeMetrics = [
  { label: "Market Regime", value: "RISK-ON", color: "#16C784", bg: "rgba(22,199,132,0.08)" },
  { label: "Trend", value: "Bullish", color: "#16C784", bg: "rgba(22,199,132,0.06)" },
  { label: "Volatility", value: "Medium", color: "#F5A524", bg: "rgba(245,165,36,0.06)" },
  { label: "Liquidity", value: "Healthy", color: "#5B8CFF", bg: "rgba(91,140,255,0.06)" },
];

function AIIntelligencePanel() {
  return (
    <div className="bg-bg-primary border border-blue/20 rounded-xl p-5 flex flex-col gap-4 h-full relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 rounded-full blur-3xl opacity-[0.07]" style={{ background: "#5B8CFF" }} />

      <div className="flex items-start justify-between relative">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-blue text-sm">✦</span>
            <span className="text-[10px] uppercase tracking-widest text-blue font-medium">Aureon AI</span>
          </div>
          <h3 className="text-[14px] font-semibold text-text-1">Market Intelligence</h3>
          <div className="text-[10px] text-text-3 mt-0.5">Updated 3 min ago · Model: Aureon-7B-Fin</div>
        </div>
        <div className="flex flex-col items-center gap-0.5">
          <AureonScoreRing score={78} size={44} />
          <span className="text-[9px] text-text-3 uppercase tracking-widest">AI Score</span>
        </div>
      </div>

      {/* Regime metrics */}
      <div className="grid grid-cols-2 gap-2">
        {regimeMetrics.map((m) => (
          <div key={m.label} className="rounded-lg p-2.5 border border-border" style={{ background: m.bg }}>
            <div className="text-[9px] uppercase tracking-widest text-text-3 mb-1">{m.label}</div>
            <div className="text-[13px] font-semibold font-mono" style={{ color: m.color }}>{m.value}</div>
          </div>
        ))}
      </div>

      {/* Model consensus bar */}
      <div>
        <div className="flex items-center justify-between text-[10px] text-text-3 mb-1.5">
          <span>Model Consensus</span>
          <span className="font-mono text-bull">78% Bullish</span>
        </div>
        <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden">
          <div className="h-full rounded-full" style={{ width: "78%", background: "linear-gradient(to right, #16C784, #5B8CFF)" }} />
        </div>
      </div>

      {/* AI insight */}
      <div className="flex-1 bg-bg-elevated rounded-lg p-3 border border-border/50">
        <p className="text-[11px] text-text-2 leading-relaxed">
          Risk appetite remains constructive while momentum across major risk assets is positive.
          BTC and equities are staging a coordinated breakout. <span className="text-bull font-medium">Elevated event risk</span> from
          FOMC minutes and NFP data remains the primary short-term concern — position sizing should
          reflect this uncertainty.
        </p>
      </div>

      <div className="text-[9px] text-text-3 italic">Probability-based forecast only. Not financial advice.</div>
    </div>
  );
}

// ─── Section 3: Signal Cards ──────────────────────────────────────────────────

function SignalCard({ sig }: { sig: typeof topSignals[0] }) {
  const up = sig.direction === "LONG";
  const riskColor = sig.risk === "LOW" ? "text-bull" : sig.risk === "MEDIUM" ? "text-warn" : "text-bear";
  const fmtPrice = (p: number) => p >= 1000 ? p.toLocaleString("en-US", { minimumFractionDigits: 2 }) : p.toFixed(4);
  return (
    <div className="bg-bg-primary border border-border rounded-xl p-4 flex flex-col gap-3 hover:border-blue/20 transition-all">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-[12px] font-semibold text-text-1">{sig.symbol}</div>
          <div className="text-[10px] text-text-3">{sig.name} · {sig.tf}</div>
        </div>
        <div className="flex items-center gap-2">
          <SignalBadge direction={sig.direction} />
          <AureonScoreRing score={sig.score} size={34} />
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between text-[10px] text-text-3 mb-1">
          <span>Probability</span><span className="font-mono">{sig.probability}%</span>
        </div>
        <ProbBar value={sig.probability} direction={sig.direction} />
        <div className="flex items-center justify-between text-[10px] text-text-3 mt-2 mb-1">
          <span>Confidence</span><span className="font-mono">{sig.confidence}%</span>
        </div>
        <ProbBar value={sig.confidence} direction={sig.direction} />
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {[
          { l: "Entry", v: fmtPrice(sig.entry), c: "text-text-1" },
          { l: "Stop Loss", v: fmtPrice(sig.sl), c: "text-bear" },
          { l: "Take Profit", v: fmtPrice(sig.tp), c: "text-bull" },
        ].map((f) => (
          <div key={f.l} className="bg-bg-elevated rounded-lg p-2 text-center border border-border/50">
            <div className="text-[8px] uppercase tracking-widest text-text-3 mb-0.5">{f.l}</div>
            <div className={`text-[10px] font-mono font-semibold ${f.c}`}>{f.v}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-border">
        <span className={`text-[9px] uppercase tracking-widest font-mono font-semibold ${riskColor}`}>{sig.risk} RISK</span>
        <span className="text-[10px] text-text-3 font-mono">R:R 1:{sig.rr.toFixed(2)}</span>
      </div>
    </div>
  );
}

// ─── Section 4: Main Chart ────────────────────────────────────────────────────

const TIMEFRAMES = ["1m", "5m", "15m", "1H", "4H", "1D", "1W"];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  const d = payload[0]?.payload;
  return (
    <div className="bg-bg-elevated border border-border rounded-lg p-2.5 text-[10px] font-mono shadow-xl">
      <div className="text-text-3 mb-1.5">{d?.t}</div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-0.5">
        <span className="text-text-3">Open</span><span className="text-text-1">${d?.o?.toLocaleString()}</span>
        <span className="text-text-3">High</span><span className="text-bull">${d?.h?.toLocaleString()}</span>
        <span className="text-text-3">Low</span><span className="text-bear">${d?.l?.toLocaleString()}</span>
        <span className="text-text-3">Close</span><span className="text-text-1">${d?.c?.toLocaleString()}</span>
        <span className="text-text-3">EMA20</span><span className="text-blue">${d?.ema?.toLocaleString()}</span>
      </div>
    </div>
  );
};

function MainChart() {
  const [tf, setTf] = useState("4H");
  const lastClose = chartData[chartData.length - 1].c;
  const prevClose = chartData[chartData.length - 13].c;
  const pct = ((lastClose - prevClose) / prevClose * 100).toFixed(2);
  const up = +pct >= 0;

  return (
    <div className="bg-bg-primary border border-border rounded-xl overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-border">
        <div className="flex items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold text-text-1">BTC/USD</span>
              <span className="text-[10px] text-text-3 bg-bg-elevated border border-border rounded px-1.5 py-0.5">Bitcoin · Crypto</span>
            </div>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-[20px] font-mono font-semibold text-text-1">$112,450</span>
              <PriceChange pct={2.31} size="md" />
            </div>
          </div>
          <div className="flex gap-4 text-[10px] text-text-3 border-l border-border pl-4">
            <span>24H H <span className="text-bull font-mono">$113,820</span></span>
            <span>24H L <span className="text-bear font-mono">$109,200</span></span>
            <span>Vol <span className="font-mono text-text-2">$58.4B</span></span>
            <span>EMA20 <span className="text-blue font-mono">$110,812</span></span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5 bg-bg-elevated rounded-lg p-0.5">
            {TIMEFRAMES.map((t) => (
              <button key={t} onClick={() => setTf(t)}
                className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${tf === t ? "bg-bg-secondary text-text-1" : "text-text-3 hover:text-text-2"}`}>
                {t}
              </button>
            ))}
          </div>
          <button className="text-[11px] text-text-3 hover:text-text-2 border border-border rounded-lg px-2.5 py-1.5 transition-all cursor-pointer bg-bg-elevated">
            Indicators ▾
          </button>
        </div>
      </div>

      {/* Chart */}
      <div className="px-2 pt-3 pb-0">
        <ResponsiveContainer width="100%" height={220}>
          <ComposedChart data={chartData} margin={{ top: 4, right: 40, left: 4, bottom: 0 }}>
            <defs>
              <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.15} />
                <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.12} />
                <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="2 6" stroke="#1A2230" vertical={false} />
            <XAxis dataKey="t" tick={{ fontSize: 9, fill: "#657286", fontFamily: "JetBrains Mono" }}
              tickLine={false} axisLine={false} interval={11}
              tickFormatter={(v) => v?.slice(0, 6) ?? ""} />
            <YAxis yAxisId="price" orientation="right"
              domain={["auto", "auto"]}
              tick={{ fontSize: 9, fill: "#657286", fontFamily: "JetBrains Mono" }}
              tickLine={false} axisLine={false}
              tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`}
              width={38} />
            <Tooltip content={<CustomTooltip />} />

            {/* Signal marker line */}
            <ReferenceLine yAxisId="price" y={111800} stroke="#16C784" strokeDasharray="3 3" strokeWidth={1}
              label={{ value: "LONG 111.8K", position: "insideTopRight", fontSize: 9, fill: "#16C784", fontFamily: "JetBrains Mono" }} />

            {/* AI forecast zone */}
            <Area yAxisId="price" type="monotone" dataKey="forecastHigh"
              stroke="none" fill="url(#forecastGrad)" isAnimationActive={false} connectNulls />
            <Area yAxisId="price" type="monotone" dataKey="forecastLow"
              stroke="none" fill="#080B12" isAnimationActive={false} connectNulls />

            {/* Close price area */}
            <Area yAxisId="price" type="monotone" dataKey="c"
              stroke="#5B8CFF" strokeWidth={1.5}
              fill="url(#priceGrad)" dot={false} isAnimationActive={false} />

            {/* EMA line */}
            <Line yAxisId="price" type="monotone" dataKey="ema"
              stroke="#F5A524" strokeWidth={1.2} dot={false} isAnimationActive={false} strokeDasharray="5 2" />

            {/* Forecast midline */}
            <Line yAxisId="price" type="monotone" dataKey="forecast"
              stroke="#5B8CFF" strokeWidth={1.5} dot={false} strokeDasharray="4 3" isAnimationActive={false} connectNulls />
          </ComposedChart>
        </ResponsiveContainer>

        {/* Volume panel */}
        <ResponsiveContainer width="100%" height={44}>
          <ComposedChart data={chartData} margin={{ top: 0, right: 40, left: 4, bottom: 4 }}>
            <Bar dataKey="vol" isAnimationActive={false} radius={[1, 1, 0, 0]} maxBarSize={6}>
              {chartData.map((d, i) => (
                <Cell key={i} fill={d.c >= d.o ? "rgba(22,199,132,0.4)" : "rgba(234,57,67,0.4)"} />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>
      </div>

      {/* Chart legend */}
      <div className="flex items-center gap-4 px-5 py-2 border-t border-border text-[9px] text-text-3">
        <div className="flex items-center gap-1.5">
          <span className="w-5 h-px bg-blue-bright inline-block" />
          <span>Price</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 border-t border-dashed border-warn inline-block" />
          <span>EMA 20</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-5 border-t border-dashed border-blue inline-block" />
          <span>AI Forecast</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 border border-bull rounded-full inline-block" />
          <span className="text-bull">LONG Signal 111.8K</span>
        </div>
        <div className="ml-auto flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
          <span>Live</span>
        </div>
      </div>
    </div>
  );
}

// ─── Section 5: Economic Calendar ────────────────────────────────────────────

function EconomicCalendar() {
  return (
    <div className="bg-bg-primary border border-border rounded-xl overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <div>
          <h3 className="text-[11px] uppercase tracking-widest text-text-3 font-semibold">Economic Calendar</h3>
          <p className="text-[9px] text-text-3 mt-0.5">High-impact events · Today</p>
        </div>
        <span className="text-[9px] text-text-3 font-mono border border-border rounded px-2 py-0.5 bg-bg-elevated">UTC</span>
      </div>
      <div className="flex flex-col divide-y divide-border/50">
        {calEvents.map((ev, i) => (
          <div key={i} className="flex items-center gap-3 px-4 py-2.5 hover:bg-bg-elevated/50 transition-colors">
            <div className="shrink-0 w-10 text-center">
              <div className="text-[9px] font-mono text-text-3">{ev.time}</div>
              <div className="text-base mt-0.5">{ev.flag}</div>
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5 mb-0.5">
                <ImpactDot impact={ev.impact} />
                <span className="text-[11px] font-medium text-text-1 truncate">{ev.event}</span>
              </div>
              <div className="flex items-center gap-2 text-[9px] text-text-3 font-mono">
                {ev.actual && <span>A: <span className="text-bull">{ev.actual}</span></span>}
                <span>F: <span className="text-text-2">{ev.forecast}</span></span>
                <span>P: <span className="text-text-2">{ev.previous}</span></span>
              </div>
            </div>
            <div className={`shrink-0 text-[8px] uppercase tracking-widest font-semibold px-1.5 py-0.5 rounded border ${
              ev.impact === "high" ? "text-bear bg-bear/10 border-bear/20" : "text-warn bg-warn/10 border-warn/20"
            }`}>
              {ev.impact}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Section 6: News ─────────────────────────────────────────────────────────

function NewsPanel() {
  return (
    <div className="bg-bg-primary border border-border rounded-xl overflow-hidden flex flex-col">
      <div className="flex items-center justify-between px-4 py-3 border-b border-border">
        <h3 className="text-[11px] uppercase tracking-widest text-text-3 font-semibold">Latest News</h3>
        <span className="text-[10px] text-text-3 hover:text-text-2 cursor-pointer transition-colors">All news →</span>
      </div>
      <div className="grid grid-cols-2 divide-x divide-border/50">
        {newsItems.map((item, i) => (
          <div key={i} className="p-4 hover:bg-bg-elevated/50 transition-colors cursor-pointer border-b border-border/50">
            <div className="flex items-start justify-between gap-2 mb-2">
              <p className="text-[11px] font-medium text-text-1 leading-snug flex-1">{item.headline}</p>
            </div>
            <div className="flex items-center gap-2 flex-wrap mb-2">
              <span className="text-[10px] text-text-3 font-medium">{item.source}</span>
              <span className="text-text-3 text-[10px]">·</span>
              <span className="text-[10px] text-text-3">{item.time}</span>
              <ImpactDot impact={item.impact} />
              <SentimentTag sentiment={item.sentiment} />
            </div>
            <div className="flex flex-wrap gap-1">
              {item.assets.map((a) => (
                <span key={a} className="text-[9px] px-1.5 py-0.5 rounded bg-bg-elevated text-text-3 border border-border font-mono">{a}</span>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Dashboard root ───────────────────────────────────────────────────────────

export default function Dashboard() {
  return (
    <div className="flex-1 overflow-y-auto bg-bg-base" style={{ minHeight: 0 }}>
      <div className="p-5 flex flex-col gap-5 min-w-[900px]">

        {/* Greeting */}
        <div className="flex items-end justify-between">
          <div>
            <h1 className="text-[22px] font-semibold text-text-1 tracking-tight">{greeting}, James</h1>
            <p className="text-[13px] text-text-3 mt-0.5">Global Market Intelligence · Monday, 18 August 2025</p>
          </div>
          <div className="flex items-center gap-2 text-[11px]">
            <span className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-primary border border-border rounded-lg text-text-3">
              <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
              <span className="font-mono">Markets Open</span>
            </span>
            <span className="px-3 py-1.5 bg-bg-primary border border-border rounded-lg text-text-3 font-mono">
              09:42:17 UTC
            </span>
          </div>
        </div>

        {/* Compact ticker */}
        <CompactTicker />

        {/* Section 1: Market Overview */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[10px] uppercase tracking-widest text-text-3 font-semibold">Global Market Overview</h2>
            <span className="text-[10px] text-text-3 hover:text-text-2 cursor-pointer transition-colors">View all markets →</span>
          </div>
          <div className="grid gap-3" style={{ gridTemplateColumns: "repeat(5, 1fr)" }}>
            {overviewCards.map((card) => (
              <MarketOverviewCard key={card.symbol} card={card} />
            ))}
          </div>
        </div>

        {/* Section 2+3: AI Intel + Signals | Chart */}
        <div className="grid gap-4" style={{ gridTemplateColumns: "340px 1fr" }}>
          {/* Left column */}
          <div className="flex flex-col gap-4">
            {/* AI Intelligence */}
            <AIIntelligencePanel />

            {/* Top Signals header */}
            <div>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[10px] uppercase tracking-widest text-text-3 font-semibold">Top AI Signals</h2>
                <span className="text-[10px] text-text-3 hover:text-text-2 cursor-pointer">All signals →</span>
              </div>
              <div className="flex flex-col gap-3">
                {topSignals.map((sig) => (
                  <SignalCard key={sig.symbol} sig={sig} />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Chart */}
          <div style={{ minHeight: 540 }}>
            <MainChart />
          </div>
        </div>

        {/* Section 5+6: Calendar + News */}
        <div className="grid gap-4" style={{ gridTemplateColumns: "340px 1fr" }}>
          <EconomicCalendar />
          <NewsPanel />
        </div>

      </div>
    </div>
  );
}
