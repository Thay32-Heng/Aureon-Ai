import { useState, useMemo } from "react";
import {
  ComposedChart, AreaChart, Area, Bar, Line, XAxis, YAxis,
  CartesianGrid, Tooltip, ResponsiveContainer, Cell, ReferenceLine,
  RadialBarChart, RadialBar,
} from "recharts";
import { PriceChange, MarketRegimeBadge, ImpactDot, SentimentTag } from "../components/ui";

// ─── Data generation ─────────────────────────────────────────────────────────

function genBtcChart(n = 90) {
  const bars: {
    t: string; o: number; h: number; l: number; c: number; vol: number;
    ema: number; sma: number; bbUp?: number; bbLow?: number;
    forecastHigh?: number; forecastLow?: number; forecast?: number;
    rsi?: number; macd?: number; signal?: number; hist?: number;
  }[] = [];

  let price = 95000;
  let ema = price;
  const emaK = 2 / 21;
  const smaWindow: number[] = [];
  let gains = 0, losses = 0;

  for (let i = 0; i < n; i++) {
    const open = price;
    const drift = Math.sin(i * 0.15) * 0.01 + 0.003;
    const noise = (Math.random() - 0.46) * 0.02;
    const close = open * (1 + drift + noise);
    const wick = Math.random() * Math.abs(close - open);
    const high = Math.max(open, close) + wick;
    const low = Math.min(open, close) - wick * 0.8;
    const vol = 1800 + Math.random() * 5200;

    ema = close * emaK + ema * (1 - emaK);
    smaWindow.push(close);
    if (smaWindow.length > 20) smaWindow.shift();
    const sma = smaWindow.reduce((a, b) => a + b, 0) / smaWindow.length;

    // BB
    const std = Math.sqrt(smaWindow.reduce((s, v) => s + (v - sma) ** 2, 0) / smaWindow.length);
    const bbUp = sma + 2 * std;
    const bbLow = sma - 2 * std;

    // RSI
    const change = close - open;
    gains = gains * 0.94 + (change > 0 ? change : 0) * 0.06;
    losses = losses * 0.94 + (change < 0 ? Math.abs(change) : 0) * 0.06;
    const rs = losses === 0 ? 100 : gains / losses;
    const rsi = 100 - 100 / (1 + rs);

    // MACD (simplified)
    const macd = ema - sma;

    const dt = new Date(2025, 3, 1);
    dt.setHours(i * 4);
    bars.push({
      t: `${dt.toLocaleDateString("en-US", { month: "short", day: "numeric" })} ${String(dt.getHours()).padStart(2, "0")}h`,
      o: +open.toFixed(0), h: +high.toFixed(0), l: +low.toFixed(0), c: +close.toFixed(0),
      vol: +vol.toFixed(0), ema: +ema.toFixed(0), sma: +sma.toFixed(0),
      bbUp: +bbUp.toFixed(0), bbLow: +bbLow.toFixed(0),
      rsi: +rsi.toFixed(1), macd: +(macd / 100).toFixed(2), signal: +(macd * 0.92 / 100).toFixed(2),
      hist: +((macd - macd * 0.92) / 100).toFixed(2),
    });
    price = close;
  }

  // Forecast zone — last 14 bars
  const last = bars[n - 1].c;
  for (let j = 0; j < 14; j++) {
    const idx = n - 14 + j;
    bars[idx].forecastHigh = +(last * (1 + j * 0.005)).toFixed(0);
    bars[idx].forecastLow = +(last * (1 + j * 0.001)).toFixed(0);
    bars[idx].forecast = +(last * (1 + j * 0.003)).toFixed(0);
  }

  return bars;
}

const chartData = genBtcChart(90);

// News
const newsItems = [
  { headline: "BlackRock BTC ETF sees $842M single-day inflow — largest in 2025", source: "Bloomberg", time: "8m ago", sentiment: "bullish" as const, impact: "high" as const },
  { headline: "MicroStrategy adds 12,000 BTC to holdings; total now exceeds 570,000 coins", source: "CoinDesk", time: "34m ago", sentiment: "bullish" as const, impact: "medium" as const },
  { headline: "Fed minutes signal two 2025 rate cuts — crypto and equities rally together", source: "Reuters", time: "1h ago", sentiment: "bullish" as const, impact: "high" as const },
  { headline: "Bitcoin options skew turns bullish as put/call ratio hits 3-month low", source: "Deribit", time: "2h ago", sentiment: "bullish" as const, impact: "medium" as const },
  { headline: "On-chain data: BTC long-term holder supply at 75% — lowest sell pressure since 2020", source: "Glassnode", time: "3h ago", sentiment: "bullish" as const, impact: "medium" as const },
];

// Macro data
const macroMetrics = [
  { label: "DXY (USD Index)", value: "102.4", change: -0.42, context: "Weakening USD supports BTC" },
  { label: "10Y Treasury Yield", value: "4.18%", change: -0.08, context: "Falling yields reduce opportunity cost" },
  { label: "Fed Rate Expectations", value: "2 cuts priced", change: 0, context: "Dovish pivot supportive of risk assets" },
  { label: "Global Liquidity M2", value: "↑ Expanding", change: 0.6, context: "Liquidity expansion historically BTC-positive" },
  { label: "Risk Appetite (VIX)", value: "16.2", change: -1.4, context: "Low VIX signals broad risk-on environment" },
];

// Technical readings
const techReadings = [
  { indicator: "RSI (14)", value: "62.4", signal: "NEUTRAL-BULL", detail: "Momentum building, not yet overbought" },
  { indicator: "MACD (12,26,9)", value: "+184", signal: "BULLISH", detail: "Bullish crossover confirmed on 4H" },
  { indicator: "EMA 21", value: "$110,812", signal: "BULLISH", detail: "Price trading above EMA — trend intact" },
  { indicator: "SMA 50", value: "$108,640", signal: "BULLISH", detail: "Price well above SMA 50 — strong uptrend" },
  { indicator: "ADX (14)", value: "42.1", signal: "STRONG", detail: "ADX >40 confirms strong trend momentum" },
  { indicator: "Bollinger Band", value: "Upper: $114,200", signal: "NEUTRAL", detail: "Approaching upper band — watch for pullback" },
  { indicator: "Volume Profile", value: "↑ Above avg", signal: "BULLISH", detail: "Breakout confirmed with volume expansion" },
  { indicator: "Market Structure", value: "HH / HL", detail: "Higher highs and higher lows on all timeframes", signal: "BULLISH" },
];

// Sentiment data
const sentimentData = [
  { label: "Fear & Greed Index", value: "74", sub: "Greed", color: "#F5A524" },
  { label: "Long/Short Ratio", value: "1.84", sub: "Long-dominant", color: "#16C784" },
  { label: "Funding Rate", value: "+0.012%", sub: "Per 8H", color: "#F5A524" },
  { label: "Options Put/Call", value: "0.62", sub: "Bearish cover low", color: "#16C784" },
  { label: "Open Interest", value: "$48.2B", sub: "+12% 24H", color: "#16C784" },
  { label: "Social Sentiment", value: "78%", sub: "Bullish mentions", color: "#16C784" },
];

// Historical analogs
const analogs = [
  { period: "Oct 2020", similarity: 88, context: "Pre-bull run breakout, institutional FOMO onset, macro tailwinds", outcome: "+312% over 90 days", dir: "up" },
  { period: "Jan 2024", similarity: 81, context: "ETF approval catalyst, RSI mid-range, volume confirmation", outcome: "+68% over 45 days", dir: "up" },
  { period: "Oct 2023", similarity: 74, context: "Consolidation break, macro pivot signal, sentiment turning", outcome: "+182% over 120 days", dir: "up" },
];

// Risk factors
const riskFactors = [
  { title: "FOMC Surprise Hawkish Turn", severity: "HIGH", prob: 22, impact: "Immediate -8% to -15% drawdown risk", type: "macro" },
  { title: "Overbought Correction Signal", severity: "MEDIUM", prob: 34, impact: "Technical pullback to $106K–$109K support zone", type: "technical" },
  { title: "Large OTC Block Sale (Whale)", severity: "MEDIUM", prob: 18, impact: "Sharp $4K–$8K flash crash, likely recovered quickly", type: "on-chain" },
  { title: "Regulatory Shock (US/EU)", severity: "HIGH", prob: 11, impact: "Could trigger -20% to -30% sentiment-driven selloff", type: "regulatory" },
  { title: "BTC ETF Outflow Reversal", severity: "LOW", prob: 29, impact: "Reduces demand pressure, slows rally momentum", type: "institutional" },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

const TABS = ["Overview", "Technical", "Macro", "News", "Sentiment", "Forecast", "Historical Analogs", "Risk"] as const;
type Tab = typeof TABS[number];

const TIMEFRAMES = ["5m", "15m", "1H", "4H", "1D", "1W"];
const INDICATORS = ["EMA", "SMA", "VWAP", "RSI", "MACD", "Bollinger"];

function signalColor(s: string) {
  if (s.includes("BULL")) return "text-bull";
  if (s.includes("BEAR")) return "text-bear";
  if (s.includes("STRONG")) return "text-blue";
  return "text-warn";
}

function signalBg(s: string) {
  if (s.includes("BULL")) return "bg-bull/10 border-bull/20 text-bull";
  if (s.includes("BEAR")) return "bg-bear/10 border-bear/20 text-bear";
  if (s.includes("STRONG")) return "bg-blue/10 border-blue/20 text-blue";
  return "bg-warn/10 border-warn/20 text-warn";
}

const ChartTooltip = ({ active, payload }: any) => {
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
        <span className="text-text-3">RSI</span><span className="text-warn">{d?.rsi}</span>
      </div>
    </div>
  );
};

// ─── Signal Panel ─────────────────────────────────────────────────────────────

function SignalPanel() {
  return (
    <div className="bg-bg-primary border border-border rounded-xl overflow-hidden">
      {/* Direction header */}
      <div className="px-5 pt-5 pb-4 border-b border-border"
        style={{ background: "linear-gradient(135deg, rgba(22,199,132,0.05) 0%, rgba(13,18,27,0) 100%)" }}>
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-[9px] uppercase tracking-widest text-text-3 font-medium mb-1.5">Aureon Signal · 4H</div>
            <div className="flex items-center gap-3">
              <span className="text-[22px] font-semibold text-bull tracking-wide">▲ LONG</span>
              <div className="flex flex-col">
                <span className="text-[9px] uppercase tracking-widest text-text-3">Generated</span>
                <span className="text-[10px] font-mono text-text-2">09:42 UTC · Aug 18</span>
              </div>
            </div>
          </div>
          {/* Score ring */}
          <div className="flex flex-col items-center gap-1">
            <div className="relative w-12 h-12">
              <svg viewBox="0 0 48 48" className="w-12 h-12 -rotate-90">
                <circle cx="24" cy="24" r="19" fill="none" stroke="#1A2230" strokeWidth="3.5" />
                <circle cx="24" cy="24" r="19" fill="none" stroke="#16C784" strokeWidth="3.5"
                  strokeDasharray={2 * Math.PI * 19} strokeDashoffset={2 * Math.PI * 19 * (1 - 0.82)}
                  strokeLinecap="round" />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[13px] font-mono font-semibold text-bull leading-none">82</span>
              </div>
            </div>
            <span className="text-[8px] uppercase tracking-widest text-text-3">AI Score</span>
          </div>
        </div>

        {/* Probability */}
        <div className="mb-3">
          <div className="flex items-center justify-between text-[10px] mb-1.5">
            <span className="text-text-3 uppercase tracking-widest text-[9px]">Probability</span>
            <span className="font-mono font-semibold text-bull">76%</span>
          </div>
          <div className="h-2 rounded-full bg-bg-elevated overflow-hidden">
            <div className="h-full rounded-full bg-bull" style={{ width: "76%" }} />
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {[
            { l: "Confidence", v: "HIGH", c: "text-bull" },
            { l: "Risk Level", v: "MEDIUM", c: "text-warn" },
            { l: "Timeframe", v: "4H", c: "text-blue" },
          ].map((f) => (
            <div key={f.l} className="bg-bg-elevated/60 rounded-lg p-2 text-center border border-border/50">
              <div className="text-[8px] uppercase tracking-widest text-text-3 mb-0.5">{f.l}</div>
              <div className={`text-[11px] font-mono font-semibold ${f.c}`}>{f.v}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Levels */}
      <div className="px-5 py-4 flex flex-col gap-2.5">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-1">Key Levels</div>

        {[
          { l: "Entry", v: "$112,200", c: "text-text-1", bar: null },
          { l: "Stop Loss", v: "$110,900", c: "text-bear", bar: 22 },
          { l: "Take Profit 1", v: "$113,800", c: "text-bull", bar: 42 },
          { l: "Take Profit 2", v: "$115,500", c: "text-bull", bar: 84 },
        ].map((f) => (
          <div key={f.l} className="flex items-center justify-between py-1.5 border-b border-border/40">
            <span className="text-[10px] text-text-3">{f.l}</span>
            <span className={`text-[12px] font-mono font-semibold ${f.c}`}>{f.v}</span>
          </div>
        ))}

        <div className="mt-1 p-3 bg-bg-elevated rounded-lg border border-border/50">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[9px] uppercase tracking-widest text-text-3">Risk / Reward</span>
            <span className="text-[14px] font-mono font-semibold text-text-1">1 : 2.5</span>
          </div>
          {/* Visual R:R bar */}
          <div className="flex h-2 rounded-full overflow-hidden gap-px">
            <div className="bg-bear rounded-l-full" style={{ width: "28.6%" }} />
            <div className="bg-bull rounded-r-full flex-1" />
          </div>
          <div className="flex justify-between text-[9px] font-mono text-text-3 mt-1">
            <span>Risk $1,300</span><span>Reward $3,300</span>
          </div>
        </div>

        <p className="text-[9px] text-text-3 italic leading-relaxed pt-1 border-t border-border/40">
          Probability-based model output. Not financial advice. Past signal accuracy does not guarantee future results.
        </p>
      </div>
    </div>
  );
}

// ─── Main Chart ───────────────────────────────────────────────────────────────

function MainChart({ activeIndicators, tf }: { activeIndicators: Set<string>; tf: string }) {
  const showEma = activeIndicators.has("EMA");
  const showSma = activeIndicators.has("SMA");
  const showBb = activeIndicators.has("Bollinger");
  const showRsi = activeIndicators.has("RSI");
  const showMacd = activeIndicators.has("MACD");

  // Fixed pixel heights — percentage heights fail when parent has no concrete px height
  const subPanelH = 90;
  const volH = 44;
  const priceH = 240 - (showRsi ? subPanelH : 0) - (showMacd ? subPanelH : 0);

  return (
    <div className="flex flex-col gap-0 w-full">
      {/* Price chart */}
      <ResponsiveContainer width="100%" height={priceH}>
        <ComposedChart data={chartData} margin={{ top: 4, right: 52, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="priceG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.18} />
              <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="bbG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.04} />
              <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0.04} />
            </linearGradient>
            <linearGradient id="fcG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.1} />
              <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="2 6" stroke="#1A2230" vertical={false} />
          <XAxis dataKey="t" tick={{ fontSize: 9, fill: "#657286", fontFamily: "JetBrains Mono" }}
            tickLine={false} axisLine={false} interval={13}
            tickFormatter={(v) => v?.slice(0, 6) ?? ""} />
          <YAxis orientation="right" domain={["auto", "auto"]}
            tick={{ fontSize: 9, fill: "#657286", fontFamily: "JetBrains Mono" }}
            tickLine={false} axisLine={false}
            tickFormatter={(v) => `${(v / 1000).toFixed(0)}K`} width={44} />
          <Tooltip content={<ChartTooltip />} />
          <ReferenceLine y={109200} stroke="#EA3943" strokeDasharray="3 4" strokeWidth={1} strokeOpacity={0.5}
            label={{ value: "Support 109.2K", position: "insideTopRight", fontSize: 8, fill: "#EA3943", fontFamily: "JetBrains Mono" }} />
          <ReferenceLine y={114200} stroke="#F5A524" strokeDasharray="3 4" strokeWidth={1} strokeOpacity={0.5}
            label={{ value: "Resistance 114.2K", position: "insideTopRight", fontSize: 8, fill: "#F5A524", fontFamily: "JetBrains Mono" }} />
          <ReferenceLine y={112200} stroke="#16C784" strokeDasharray="4 3" strokeWidth={1.5} strokeOpacity={0.7}
            label={{ value: "▲ LONG Entry", position: "insideTopLeft", fontSize: 8, fill: "#16C784", fontFamily: "JetBrains Mono" }} />
          {showBb && <>
            <Area type="monotone" dataKey="bbUp" stroke="#5B8CFF" strokeWidth={0.8} strokeOpacity={0.4}
              fill="url(#bbG)" dot={false} isAnimationActive={false} />
            <Area type="monotone" dataKey="bbLow" stroke="#5B8CFF" strokeWidth={0.8} strokeOpacity={0.4}
              fill="#080B12" dot={false} isAnimationActive={false} />
          </>}
          <Area type="monotone" dataKey="forecastHigh" stroke="none" fill="url(#fcG)" dot={false} isAnimationActive={false} connectNulls />
          <Area type="monotone" dataKey="forecastLow" stroke="none" fill="#080B12" dot={false} isAnimationActive={false} connectNulls />
          <Area type="monotone" dataKey="c" stroke="#5B8CFF" strokeWidth={1.5}
            fill="url(#priceG)" dot={false} isAnimationActive={false} />
          {showEma && <Line type="monotone" dataKey="ema" stroke="#F5A524" strokeWidth={1.2}
            dot={false} isAnimationActive={false} strokeDasharray="5 2" />}
          {showSma && <Line type="monotone" dataKey="sma" stroke="#A78BFA" strokeWidth={1}
            dot={false} isAnimationActive={false} strokeDasharray="3 2" />}
          <Line type="monotone" dataKey="forecast" stroke="#5B8CFF" strokeWidth={1.5}
            dot={false} isAnimationActive={false} strokeDasharray="4 3" connectNulls />
        </ComposedChart>
      </ResponsiveContainer>

      {/* Volume */}
      <ResponsiveContainer width="100%" height={volH}>
        <ComposedChart data={chartData} margin={{ top: 0, right: 52, left: 0, bottom: 0 }}>
          <Bar dataKey="vol" isAnimationActive={false} radius={[1, 1, 0, 0]} maxBarSize={5}>
            {chartData.map((d, i) => (
              <Cell key={i} fill={d.c >= d.o ? "rgba(22,199,132,0.35)" : "rgba(234,57,67,0.35)"} />
            ))}
          </Bar>
        </ComposedChart>
      </ResponsiveContainer>

      {/* RSI panel */}
      {showRsi && (
        <>
          <div className="flex items-center gap-2 px-1 pt-2 pb-1 border-t border-border/50">
            <span className="text-[9px] text-text-3 font-mono uppercase tracking-widest">RSI (14)</span>
            <span className="text-[9px] font-mono text-warn">62.4</span>
          </div>
          <ResponsiveContainer width="100%" height={subPanelH - 26}>
            <ComposedChart data={chartData} margin={{ top: 0, right: 52, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 6" stroke="#1A2230" vertical={false} />
              <YAxis orientation="right" domain={[0, 100]} tick={{ fontSize: 8, fill: "#657286" }}
                tickLine={false} axisLine={false} ticks={[30, 50, 70]} width={44} />
              <ReferenceLine y={70} stroke="#EA3943" strokeWidth={0.5} strokeOpacity={0.4} />
              <ReferenceLine y={30} stroke="#16C784" strokeWidth={0.5} strokeOpacity={0.4} />
              <Area type="monotone" dataKey="rsi" stroke="#F5A524" strokeWidth={1.2}
                fill="rgba(245,165,36,0.06)" dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </>
      )}

      {/* MACD panel */}
      {showMacd && (
        <>
          <div className="flex items-center gap-2 px-1 pt-2 pb-1 border-t border-border/50">
            <span className="text-[9px] text-text-3 font-mono uppercase tracking-widest">MACD (12,26,9)</span>
            <span className="text-[9px] font-mono text-bull">+184</span>
          </div>
          <ResponsiveContainer width="100%" height={subPanelH - 26}>
            <ComposedChart data={chartData} margin={{ top: 0, right: 52, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="2 6" stroke="#1A2230" vertical={false} />
              <YAxis orientation="right" domain={["auto", "auto"]}
                tick={{ fontSize: 8, fill: "#657286" }} tickLine={false} axisLine={false} width={44} />
              <ReferenceLine y={0} stroke="#202A38" strokeWidth={1} />
              <Bar dataKey="hist" isAnimationActive={false} maxBarSize={4}>
                {chartData.map((d, i) => (
                  <Cell key={i} fill={(d.hist ?? 0) >= 0 ? "rgba(22,199,132,0.6)" : "rgba(234,57,67,0.6)"} />
                ))}
              </Bar>
              <Line type="monotone" dataKey="macd" stroke="#5B8CFF" strokeWidth={1.2} dot={false} isAnimationActive={false} />
              <Line type="monotone" dataKey="signal" stroke="#EA3943" strokeWidth={1} dot={false} isAnimationActive={false} />
            </ComposedChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
}

// ─── Right panel ──────────────────────────────────────────────────────────────

function RightPanel() {
  const forecastDist = [
    { name: "Bullish", value: 76, color: "#16C784" },
    { name: "Sideways", value: 15, color: "#8B98A9" },
    { name: "Bearish", value: 9, color: "#EA3943" },
  ];

  const regimeMetrics = [
    { label: "Market Regime", value: "Bullish", color: "text-bull" },
    { label: "Trend Strength", value: "Strong", color: "text-blue" },
    { label: "Volatility", value: "Medium", color: "text-warn" },
    { label: "Momentum", value: "Positive", color: "text-bull" },
    { label: "Liquidity", value: "Healthy", color: "text-bull" },
  ];

  const onchain = [
    { label: "MVRV Ratio", value: "2.4", note: "Moderate" },
    { label: "NVT Signal", value: "84", note: "Neutral" },
    { label: "Realized Price", value: "$52,840", note: "Well above" },
    { label: "Active Addresses", value: "1.18M", note: "↑ 8% 7D" },
    { label: "Exchange Outflow", value: "↓ 14.2K BTC", note: "Bullish" },
  ];

  return (
    <div className="flex flex-col gap-3 h-full overflow-y-auto" style={{ minHeight: 0 }}>

      {/* Market Regime */}
      <div className="bg-bg-primary border border-border rounded-xl p-4 shrink-0">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Market Conditions</div>
        <div className="flex flex-col gap-2.5">
          {regimeMetrics.map((m) => (
            <div key={m.label} className="flex items-center justify-between">
              <span className="text-[10px] text-text-3">{m.label}</span>
              <span className={`text-[11px] font-mono font-semibold ${m.color}`}>{m.value}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AI Forecast Distribution */}
      <div className="bg-bg-primary border border-border rounded-xl p-4 shrink-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="text-blue text-xs">✦</span>
          <span className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">AI Forecast</span>
        </div>
        <div className="text-[9px] text-text-3 mb-4">30-day probability distribution</div>

        <div className="flex flex-col gap-3">
          {forecastDist.map((f) => (
            <div key={f.name}>
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-medium" style={{ color: f.color }}>{f.name}</span>
                <span className="text-[12px] font-mono font-semibold" style={{ color: f.color }}>{f.value}%</span>
              </div>
              <div className="h-2 rounded-full bg-bg-elevated overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${f.value}%`, backgroundColor: f.color }} />
              </div>
            </div>
          ))}
        </div>

        <div className="mt-4 pt-3 border-t border-border">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-text-3">Model confidence</span>
            <span className="font-mono text-bull">High · 81%</span>
          </div>
          <div className="text-[9px] text-text-3 mt-1.5 italic">Updated every 4H · Aureon-7B-Fin v2</div>
        </div>
      </div>

      {/* On-Chain */}
      <div className="bg-bg-primary border border-border rounded-xl p-4 shrink-0">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">On-Chain Metrics</div>
        <div className="flex flex-col gap-2">
          {onchain.map((m) => (
            <div key={m.label} className="flex items-center justify-between py-1 border-b border-border/40">
              <span className="text-[10px] text-text-3">{m.label}</span>
              <div className="text-right">
                <div className="text-[10px] font-mono text-text-1">{m.value}</div>
                <div className="text-[9px] text-text-3">{m.note}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick stats */}
      <div className="bg-bg-primary border border-border rounded-xl p-4 shrink-0">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Market Data</div>
        {[
          { l: "Market Cap", v: "$2.23T" },
          { l: "Dominance", v: "54.8%" },
          { l: "24H Volume", v: "$58.4B" },
          { l: "ATH", v: "$113,820" },
          { l: "Circulating Supply", v: "19.74M BTC" },
        ].map((s) => (
          <div key={s.l} className="flex items-center justify-between py-1.5 border-b border-border/40">
            <span className="text-[10px] text-text-3">{s.l}</span>
            <span className="text-[10px] font-mono text-text-1">{s.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── Tab content panels ───────────────────────────────────────────────────────

function OverviewTab() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {/* AI Explanation */}
      <div className="col-span-2 bg-bg-primary border border-blue/20 rounded-xl p-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl opacity-[0.06]" style={{ background: "#5B8CFF" }} />
        <div className="flex items-start gap-3 mb-4 relative">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 text-sm"
            style={{ background: "linear-gradient(135deg, rgba(91,140,255,0.25), rgba(91,140,255,0.08))", border: "1px solid rgba(91,140,255,0.25)" }}>
            ✦
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-blue font-medium">Aureon AI Explanation</div>
            <div className="text-[11px] text-text-3 mt-0.5">Why the model currently favors the bullish scenario</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-6 relative">
          <div>
            <div className="text-[10px] uppercase tracking-widest text-bull mb-2 font-semibold">Bullish Thesis</div>
            <p className="text-[12px] text-text-2 leading-relaxed mb-3">
              BTC is exhibiting a classic breakout structure following a 12-day consolidation between $105K–$109K.
              The move above $110K occurred with expanding volume — a historically reliable signal of institutional
              participation rather than retail-driven momentum.
            </p>
            <p className="text-[12px] text-text-2 leading-relaxed">
              Macro conditions are constructive: a weakening DXY (-0.42%), falling 10Y yields (4.18%), and
              two Fed cuts now priced into the curve reduce the opportunity cost of holding BTC. ETF inflow
              momentum remains strong at $842M in a single session.
            </p>
          </div>
          <div>
            <div className="text-[10px] uppercase tracking-widest text-bear mb-2 font-semibold">Invalidation Conditions</div>
            <div className="flex flex-col gap-2">
              {[
                "Daily close below $110,900 (stop level) on elevated volume — invalidates the breakout",
                "FOMC minutes turn unexpectedly hawkish — macro tailwind reverses",
                "RSI divergence develops as price makes higher highs while RSI prints lower highs",
                "BTC ETF sustained outflows for 3+ consecutive days — demand narrative breaks",
                "Weekly close below EMA 21 ($110,812) — trend structure compromised",
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2 text-[11px] text-text-2">
                  <span className="text-bear text-[9px] mt-0.5 shrink-0">◆</span>
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Key levels */}
      <div className="bg-bg-primary border border-border rounded-xl p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Key Price Levels</div>
        {[
          { l: "Major Resistance", v: "$114,200", c: "text-warn" },
          { l: "Take Profit 2", v: "$115,500", c: "text-bull" },
          { l: "Take Profit 1", v: "$113,800", c: "text-bull" },
          { l: "Entry Zone", v: "$112,200", c: "text-text-1" },
          { l: "Current Price", v: "$112,450", c: "text-blue", b: true },
          { l: "Stop Loss", v: "$110,900", c: "text-bear" },
          { l: "Major Support", v: "$109,200", c: "text-bear" },
        ].map((f) => (
          <div key={f.l} className={`flex items-center justify-between py-1.5 border-b border-border/40 ${f.b ? "bg-blue/5 -mx-2 px-2 rounded" : ""}`}>
            <span className="text-[10px] text-text-3">{f.l}</span>
            <span className={`text-[11px] font-mono font-semibold ${f.c}`}>{f.v}</span>
          </div>
        ))}
      </div>

      {/* Correlation */}
      <div className="bg-bg-primary border border-border rounded-xl p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Asset Correlations (30D)</div>
        {[
          { asset: "ETH/USD", corr: 0.91, dir: "+" },
          { asset: "SOL/USD", corr: 0.84, dir: "+" },
          { asset: "S&P 500", corr: 0.62, dir: "+" },
          { asset: "Gold", corr: 0.38, dir: "+" },
          { asset: "DXY", corr: -0.71, dir: "-" },
          { asset: "10Y Yield", corr: -0.54, dir: "-" },
        ].map((c) => (
          <div key={c.asset} className="flex items-center gap-2 py-1.5 border-b border-border/40">
            <span className="text-[10px] text-text-2 w-24">{c.asset}</span>
            <div className="flex-1 h-1 rounded-full bg-bg-elevated overflow-hidden">
              <div className="h-full rounded-full" style={{
                width: `${Math.abs(c.corr) * 100}%`,
                backgroundColor: c.corr > 0 ? "#5B8CFF" : "#EA3943",
                marginLeft: c.corr < 0 ? "auto" : undefined,
              }} />
            </div>
            <span className={`text-[10px] font-mono w-10 text-right ${c.corr > 0 ? "text-blue" : "text-bear"}`}>
              {c.dir}{Math.abs(c.corr).toFixed(2)}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function TechnicalTab() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-bg-primary border border-border rounded-xl p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Indicator Readings</div>
        <div className="flex flex-col gap-0 divide-y divide-border/50">
          {techReadings.map((t) => (
            <div key={t.indicator} className="py-3 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-medium text-text-1 mb-0.5">{t.indicator}</div>
                <div className="text-[10px] text-text-3">{t.detail}</div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className="text-[10px] font-mono text-text-2">{t.value}</span>
                <span className={`text-[8px] uppercase tracking-widest font-semibold px-1.5 py-0.5 rounded border ${signalBg(t.signal)}`}>{t.signal}</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="bg-bg-primary border border-border rounded-xl p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Signal Summary</div>
          {[
            { label: "Moving Averages", buy: 10, sell: 2, neutral: 2 },
            { label: "Oscillators", buy: 4, sell: 1, neutral: 3 },
            { label: "Overall", buy: 14, sell: 3, neutral: 5 },
          ].map((s) => (
            <div key={s.label} className="mb-3">
              <div className="flex justify-between text-[10px] text-text-3 mb-1.5">
                <span>{s.label}</span>
                <div className="flex gap-3 font-mono">
                  <span className="text-bull">Buy {s.buy}</span>
                  <span className="text-neutral">Neutral {s.neutral}</span>
                  <span className="text-bear">Sell {s.sell}</span>
                </div>
              </div>
              <div className="flex h-1.5 rounded-full overflow-hidden gap-px">
                <div className="bg-bull rounded-l-full" style={{ width: `${(s.buy / (s.buy + s.sell + s.neutral)) * 100}%` }} />
                <div className="bg-neutral" style={{ width: `${(s.neutral / (s.buy + s.sell + s.neutral)) * 100}%` }} />
                <div className="bg-bear rounded-r-full" style={{ width: `${(s.sell / (s.buy + s.sell + s.neutral)) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>

        <div className="bg-bg-primary border border-border rounded-xl p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Market Structure</div>
          <div className="space-y-2 text-[11px] text-text-2">
            <div className="flex items-center gap-2"><span className="text-bull">✓</span> Higher highs and higher lows on 4H and 1D</div>
            <div className="flex items-center gap-2"><span className="text-bull">✓</span> Break of structure (BOS) confirmed at $109,500</div>
            <div className="flex items-center gap-2"><span className="text-bull">✓</span> Change of character (ChoCH) on 1H timeframe</div>
            <div className="flex items-center gap-2"><span className="text-warn">⚠</span> Approaching weekly order block at $114K–$116K</div>
            <div className="flex items-center gap-2"><span className="text-bull">✓</span> Demand zone holding at $109K–$110K</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MacroTab() {
  return (
    <div className="grid grid-cols-2 gap-4">
      <div className="bg-bg-primary border border-border rounded-xl p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Macro Environment</div>
        <div className="flex flex-col gap-0 divide-y divide-border/50">
          {macroMetrics.map((m) => (
            <div key={m.label} className="py-3">
              <div className="flex items-start justify-between gap-3 mb-1">
                <span className="text-[11px] font-medium text-text-1">{m.label}</span>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="text-[12px] font-mono text-text-1">{m.value}</span>
                  {m.change !== 0 && <PriceChange pct={m.change} size="xs" />}
                </div>
              </div>
              <p className="text-[10px] text-text-3">{m.context}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-4">
        <div className="bg-bg-primary border border-border rounded-xl p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Fed Rate Expectations</div>
          <div className="flex flex-col gap-2.5">
            {[
              { meeting: "Sep 2025", prob: 72, action: "25bp Cut" },
              { meeting: "Nov 2025", prob: 58, action: "25bp Cut" },
              { meeting: "Dec 2025", prob: 31, action: "25bp Cut" },
            ].map((f) => (
              <div key={f.meeting}>
                <div className="flex justify-between text-[10px] text-text-3 mb-1">
                  <span>{f.meeting}</span>
                  <span className="font-mono text-text-2">{f.action} · {f.prob}%</span>
                </div>
                <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden">
                  <div className="h-full rounded-full bg-blue" style={{ width: `${f.prob}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-bg-primary border border-border rounded-xl p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">BTC–Macro Correlation</div>
          <div className="space-y-2 text-[11px] text-text-2">
            <div className="flex items-start gap-2"><span className="text-bull shrink-0">✓</span> Falling yields historically precede BTC bull phases by 4–8 weeks</div>
            <div className="flex items-start gap-2"><span className="text-bull shrink-0">✓</span> Global M2 expansion at 3.8% YoY — positive for risk assets</div>
            <div className="flex items-start gap-2"><span className="text-bull shrink-0">✓</span> DXY below 200-day MA — structural dollar weakness supportive</div>
            <div className="flex items-start gap-2"><span className="text-warn shrink-0">⚠</span> Geopolitical risk elevated — watch Middle East and Taiwan developments</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function NewsTab() {
  return (
    <div className="flex flex-col gap-2">
      {newsItems.map((item, i) => (
        <div key={i} className="bg-bg-primary border border-border rounded-xl p-4 hover:border-blue/20 transition-all cursor-pointer">
          <div className="flex items-start justify-between gap-4">
            <p className="text-[12px] font-medium text-text-1 leading-snug flex-1">{item.headline}</p>
            <div className="flex items-center gap-2 shrink-0">
              <ImpactDot impact={item.impact} />
              <SentimentTag sentiment={item.sentiment} />
            </div>
          </div>
          <div className="flex items-center gap-2 mt-2 text-[10px] text-text-3">
            <span>{item.source}</span><span>·</span><span>{item.time}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function SentimentTab() {
  return (
    <div className="grid grid-cols-3 gap-4">
      {sentimentData.map((s) => (
        <div key={s.label} className="bg-bg-primary border border-border rounded-xl p-4">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2">{s.label}</div>
          <div className="text-[22px] font-mono font-semibold" style={{ color: s.color }}>{s.value}</div>
          <div className="text-[10px] text-text-3 mt-0.5">{s.sub}</div>
        </div>
      ))}
      <div className="col-span-3 bg-bg-primary border border-border rounded-xl p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3 font-semibold">Funding Rate History (Last 7 Days)</div>
        <ResponsiveContainer width="100%" height={80}>
          <ComposedChart data={Array.from({ length: 21 }, (_, i) => ({ i, v: 0.008 + Math.sin(i * 0.8) * 0.006 }))}>
            <CartesianGrid strokeDasharray="2 6" stroke="#1A2230" vertical={false} />
            <ReferenceLine y={0} stroke="#202A38" />
            <Bar dataKey="v" isAnimationActive={false} maxBarSize={12}>
              {Array.from({ length: 21 }, (_, i) => (
                <Cell key={i} fill="rgba(91,140,255,0.5)" />
              ))}
            </Bar>
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ForecastTab() {
  const targets = [
    { tf: "1 Week", bull: 116500, base: 113200, bear: 108400, prob: 76 },
    { tf: "2 Weeks", bull: 122000, base: 115800, bear: 106200, prob: 71 },
    { tf: "1 Month", bull: 134000, base: 118500, bear: 102800, prob: 68 },
    { tf: "3 Months", bull: 158000, base: 124200, bear: 94500, prob: 62 },
  ];
  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-4 gap-3">
        {targets.map((t) => (
          <div key={t.tf} className="bg-bg-primary border border-border rounded-xl p-4">
            <div className="text-[9px] uppercase tracking-widest text-text-3 mb-3">{t.tf}</div>
            <div className="flex flex-col gap-1.5">
              <div className="flex justify-between text-[10px]">
                <span className="text-bull">Bull</span>
                <span className="font-mono text-bull">${t.bull.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-text-2">Base</span>
                <span className="font-mono text-text-1">${t.base.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-[10px]">
                <span className="text-bear">Bear</span>
                <span className="font-mono text-bear">${t.bear.toLocaleString()}</span>
              </div>
            </div>
            <div className="mt-3 pt-2 border-t border-border text-[9px] text-text-3">
              Model prob: <span className="font-mono text-bull">{t.prob}%</span>
            </div>
          </div>
        ))}
      </div>
      <div className="bg-bg-primary border border-blue/15 rounded-xl p-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Model Notes</div>
        <p className="text-[12px] text-text-2 leading-relaxed">
          Forecasts are generated by Aureon-7B-Fin using a multi-factor ensemble combining technical signals,
          on-chain analytics, macro regime classification, and historical analog pattern matching. Probability
          estimates reflect model confidence across 10,000 Monte Carlo simulations. These are research outputs —
          not investment recommendations.
        </p>
      </div>
    </div>
  );
}

function AnalogsTab() {
  return (
    <div className="flex flex-col gap-3">
      {analogs.map((a) => (
        <div key={a.period} className="bg-bg-primary border border-border rounded-xl p-5">
          <div className="flex items-start justify-between mb-3">
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-[14px] font-semibold text-text-1">{a.period}</span>
                <span className="text-[9px] bg-blue/10 text-blue border border-blue/20 rounded px-2 py-0.5 font-mono">{a.similarity}% similar</span>
              </div>
              <p className="text-[11px] text-text-3">{a.context}</p>
            </div>
            <div className="text-right shrink-0">
              <div className="text-[10px] text-text-3 mb-0.5">Historical outcome</div>
              <div className="text-[14px] font-mono font-semibold text-bull">{a.outcome}</div>
            </div>
          </div>
          <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden">
            <div className="h-full rounded-full bg-bull" style={{ width: `${a.similarity}%` }} />
          </div>
        </div>
      ))}
      <div className="text-[10px] text-text-3 italic px-1">
        Historical analogs are pattern-matched by the model and do not guarantee similar future outcomes.
      </div>
    </div>
  );
}

function RiskTab() {
  const sevColor = (s: string) => s === "HIGH" ? "text-bear bg-bear/10 border-bear/20" : s === "MEDIUM" ? "text-warn bg-warn/10 border-warn/20" : "text-bull bg-bull/10 border-bull/20";
  return (
    <div className="flex flex-col gap-3">
      {riskFactors.map((r) => (
        <div key={r.title} className="bg-bg-primary border border-border rounded-xl p-4 hover:border-border transition-all">
          <div className="flex items-start justify-between gap-4 mb-2">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className={`text-[8px] uppercase tracking-widest font-semibold px-1.5 py-0.5 rounded border ${sevColor(r.severity)}`}>{r.severity}</span>
                <span className="text-[9px] text-text-3 uppercase tracking-widest">{r.type}</span>
              </div>
              <div className="text-[12px] font-medium text-text-1">{r.title}</div>
              <div className="text-[10px] text-text-3 mt-1">{r.impact}</div>
            </div>
            <div className="shrink-0 text-right">
              <div className="text-[9px] text-text-3 mb-1">Probability</div>
              <div className="text-[16px] font-mono font-semibold text-text-2">{r.prob}%</div>
            </div>
          </div>
          <div className="h-1 rounded-full bg-bg-elevated overflow-hidden">
            <div className="h-full rounded-full" style={{
              width: `${r.prob}%`,
              backgroundColor: r.severity === "HIGH" ? "#EA3943" : r.severity === "MEDIUM" ? "#F5A524" : "#16C784"
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

// ─── Page root ────────────────────────────────────────────────────────────────

export default function MarketDetail() {
  const [activeTab, setActiveTab] = useState<Tab>("Overview");
  const [tf, setTf] = useState("4H");
  const [activeIndicators, setActiveIndicators] = useState<Set<string>>(new Set(["EMA"]));

  const toggleIndicator = (ind: string) => {
    setActiveIndicators((prev) => {
      const next = new Set(prev);
      if (next.has(ind)) next.delete(ind);
      else next.add(ind);
      return next;
    });
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-bg-base" style={{ minHeight: 0 }}>

      {/* ── Header ── */}
      <div className="shrink-0 bg-bg-primary border-b border-border px-6 py-4">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-5">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="w-2 h-2 rounded-full bg-bull animate-pulse" />
                <span className="text-[9px] uppercase tracking-widest text-text-3 font-medium">Market Open · Crypto</span>
              </div>
              <h1 className="text-[22px] font-semibold text-text-1 tracking-tight leading-none">BTC/USD</h1>
              <div className="text-[11px] text-text-3 mt-0.5">Bitcoin / US Dollar</div>
            </div>
            <div className="border-l border-border pl-5 mt-1">
              <div className="text-[24px] font-mono font-semibold text-text-1 leading-none">$112,450</div>
              <div className="flex items-center gap-2 mt-1.5">
                <PriceChange pct={2.31} value={2541.8} size="md" />
                <span className="text-[10px] text-text-3">24H · 09:42 UTC</span>
              </div>
            </div>
            <div className="border-l border-border pl-5 mt-1 grid grid-cols-3 gap-x-5 gap-y-1">
              {[
                { l: "24H High", v: "$113,820", c: "text-bull" },
                { l: "Market Cap", v: "$2.23T", c: "text-text-1" },
                { l: "24H Low", v: "$109,200", c: "text-bear" },
                { l: "Volume 24H", v: "$58.4B", c: "text-text-1" },
                { l: "Dominance", v: "54.8%", c: "text-text-1" },
                { l: "ATH", v: "$113,820", c: "text-warn" },
              ].map((s) => (
                <div key={s.l}>
                  <div className="text-[9px] text-text-3 uppercase tracking-widest">{s.l}</div>
                  <div className={`text-[11px] font-mono font-semibold ${s.c}`}>{s.v}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 mt-1">
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:text-text-1 hover:border-border transition-all cursor-pointer">
              <span>☆</span> Watchlist
            </button>
            <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:text-text-1 transition-all cursor-pointer">
              <span>◇</span> Set Alert
            </button>
            <button className="px-3 py-1.5 rounded-lg bg-blue text-white text-[11px] font-medium hover:bg-blue-bright transition-all cursor-pointer">
              Trade ↗
            </button>
          </div>
        </div>
      </div>

      {/* ── Main 3-column layout ── */}
      <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>

        {/* Left: Signal panel */}
        <div className="w-64 shrink-0 border-r border-border overflow-y-auto p-3 bg-bg-base">
          <SignalPanel />
        </div>

        {/* Center: Chart */}
        <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

          {/* Chart controls */}
          <div className="shrink-0 flex items-center gap-2 px-4 py-2.5 border-b border-border bg-bg-primary">
            <div className="flex gap-0.5 bg-bg-elevated rounded-lg p-0.5">
              {TIMEFRAMES.map((t) => (
                <button key={t} onClick={() => setTf(t)}
                  className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition-all cursor-pointer ${tf === t ? "bg-bg-secondary text-text-1" : "text-text-3 hover:text-text-2"}`}>
                  {t}
                </button>
              ))}
            </div>
            <div className="h-4 w-px bg-border mx-1" />
            <div className="flex gap-1">
              {INDICATORS.map((ind) => (
                <button key={ind} onClick={() => toggleIndicator(ind)}
                  className={`px-2 py-1 rounded text-[10px] font-medium transition-all cursor-pointer border ${
                    activeIndicators.has(ind)
                      ? "bg-blue/10 border-blue/30 text-blue"
                      : "bg-bg-elevated border-border text-text-3 hover:text-text-2"
                  }`}>
                  {ind}
                </button>
              ))}
            </div>
            <div className="ml-auto flex items-center gap-3 text-[10px] text-text-3">
              <span className="flex items-center gap-1.5"><span className="w-5 h-px bg-blue-bright inline-block" />Price</span>
              {activeIndicators.has("EMA") && <span className="flex items-center gap-1.5"><span className="w-5 border-t border-dashed border-warn inline-block" />EMA 21</span>}
              {activeIndicators.has("SMA") && <span className="flex items-center gap-1.5"><span className="w-5 border-t border-dashed" style={{ borderColor: "#A78BFA" }} />SMA 50</span>}
              <span className="flex items-center gap-1.5"><span className="w-5 border-t border-dashed border-blue inline-block" />AI Forecast</span>
            </div>
          </div>

          {/* Chart body — scrollable so MainChart pixel heights always render */}
          <div className="flex-1 overflow-y-auto px-2 pt-2 pb-0">
            <MainChart activeIndicators={activeIndicators} tf={tf} />
          </div>

          {/* Tabs */}
          <div className="shrink-0 border-t border-border bg-bg-primary">
            <div className="flex overflow-x-auto px-4 gap-0 scrollbar-hide">
              {TABS.map((tab) => (
                <button key={tab} onClick={() => setActiveTab(tab)}
                  className={`px-4 py-2.5 text-[11px] font-medium whitespace-nowrap transition-all cursor-pointer border-b-2 ${
                    activeTab === tab ? "border-blue text-text-1" : "border-transparent text-text-3 hover:text-text-2"
                  }`}>
                  {tab}
                </button>
              ))}
            </div>
          </div>

          {/* Tab content */}
          <div className="overflow-y-auto p-4 bg-bg-base" style={{ height: 340, minHeight: 340 }}>
            {activeTab === "Overview" && <OverviewTab />}
            {activeTab === "Technical" && <TechnicalTab />}
            {activeTab === "Macro" && <MacroTab />}
            {activeTab === "News" && <NewsTab />}
            {activeTab === "Sentiment" && <SentimentTab />}
            {activeTab === "Forecast" && <ForecastTab />}
            {activeTab === "Historical Analogs" && <AnalogsTab />}
            {activeTab === "Risk" && <RiskTab />}
          </div>
        </div>

        {/* Right: Conditions + forecast */}
        <div className="w-56 shrink-0 border-l border-border overflow-y-auto p-3 bg-bg-base">
          <RightPanel />
        </div>
      </div>
    </div>
  );
}
