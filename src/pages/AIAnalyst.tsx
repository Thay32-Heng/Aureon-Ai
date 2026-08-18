import React, { useState, useRef, useEffect, useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

interface InsightCard {
  label: string;
  value: string;
  sentiment: "bullish" | "bearish" | "neutral" | "risk-off" | "risk-on" | "value";
  detail?: string;
}

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string | React.ReactNode;
  timestamp: string;
  insightCards?: InsightCard[];
  sources?: string[];
  modelTag?: string;
  isTyping?: boolean;
}

// ─── Canned responses ─────────────────────────────────────────────────────────

const RESPONSES: Record<string, { content: string; cards: InsightCard[]; sources: string[] }> = {
  gold: {
    content: `Gold currently carries a **bullish model bias** with 78% probability. The strongest contributors are declining real yields (10Y TIPS at -0.12%), constructive market structure on the daily chart, and elevated defensive demand driven by geopolitical uncertainty in the Middle East and Eastern Europe.

Central bank accumulation at the highest rate since 1967 provides a structural floor, while the weakening DXY creates a favorable macro environment. The price action is holding above the $3,300 key support level with normal volatility — no unusual selling pressure detected.

**Key caveat:** Upcoming US CPI data at 08:30 UTC introduces near-term event risk. A hotter-than-expected print could temporarily strengthen the dollar and compress gold. The model assigns this a 22% probability. Position sizing should reflect this event risk window.`,
    cards: [
      { label: "Macro", value: "Bullish", sentiment: "bullish", detail: "Falling real yields, DXY weakness" },
      { label: "Technical", value: "Bullish", sentiment: "bullish", detail: "Above SMA200, RSI 55, trending structure" },
      { label: "Sentiment", value: "Neutral", sentiment: "neutral", detail: "74% bullish, slight overcrowding" },
      { label: "Market Regime", value: "Risk-Off", sentiment: "risk-off", detail: "Defensive demand elevated" },
      { label: "Forecast", value: "Bullish", sentiment: "bullish", detail: "$3,400–$3,460 in 30 days" },
      { label: "Confidence", value: "78%", sentiment: "value", detail: "Aureon-7B-Fin consensus" },
    ],
    sources: ["XAU/USD 1D chart", "TIPS Yield data", "CME Gold futures", "Central Bank Gold Agreement"],
  },
  btc: {
    content: `BTC/USD is showing a high-conviction **bullish setup** with the model assigning 76% probability to further upside in the 4H timeframe. The breakout above the $109,500 consolidation range occurred on 32% above-average volume — a reliable institutional participation signal.

On-chain metrics reinforce the thesis: exchange BTC reserves are at a 5-year low (lowest sell pressure since the 2020 halving era), long-term holder supply is at 74.8%, and ETF inflows have been positive for 14 consecutive days averaging $320M/day.

The macro backdrop is constructive: a weakening DXY, two Fed rate cuts priced into the curve, and expanding global M2 all reduce opportunity cost and increase risk appetite. The primary upside target is $115,500 (TP2 level), with $113,800 as the first reaction zone.

**Risk to monitor:** Funding rates are running at +0.012% per 8 hours — elevated but not extreme. Watch for open interest buildup above $50B as a potential overleveraging signal.`,
    cards: [
      { label: "Macro", value: "Bullish", sentiment: "bullish", detail: "DXY -0.4%, 2 Fed cuts priced" },
      { label: "Technical", value: "Bullish", sentiment: "bullish", detail: "Breakout confirmed, EMA21 rising" },
      { label: "On-Chain", value: "Bullish", sentiment: "bullish", detail: "Low exchange supply, ETF inflows" },
      { label: "Market Regime", value: "Risk-On", sentiment: "risk-on", detail: "Institutional participation" },
      { label: "Forecast", value: "76% Long", sentiment: "bullish", detail: "TP: $113.8K / $115.5K" },
      { label: "Confidence", value: "82%", sentiment: "value", detail: "Aureon-7B-Fin consensus" },
    ],
    sources: ["BTC/USD 4H chart", "Glassnode on-chain", "CME BTC futures", "ETF flow data"],
  },
  risks: {
    content: `The model has identified **5 elevated systemic risk factors** currently active across global markets, ranked by probability-weighted impact:

**1. FOMC Policy Surprise (22% probability)** — If upcoming Fed minutes reveal a hawkish pivot, risk assets would face an immediate repricing. Estimated drawdown: equities -4% to -8%, BTC -10% to -18%, gold +3% (safe haven bid).

**2. Geopolitical Escalation (18% probability)** — Ongoing conflicts in the Middle East and Eastern Europe remain the wildcard. An escalation event would spike oil prices, boost gold, and trigger a risk-off rotation.

**3. China Economic Slowdown (31% probability)** — PMI data continues to print below 50. A material growth miss from China would pressure commodities (copper, oil), emerging markets, and global risk appetite broadly.

**4. Credit Spread Widening (14% probability)** — US HY spreads remain tight at 310bps. Any corporate credit stress event could trigger a risk-off cascade across multiple asset classes.

**5. Technical Overextension (38% probability)** — Several risk assets are approaching multi-standard-deviation extension from their mean. A technical correction of 5-12% is possible without requiring any fundamental catalyst.

The overall risk-adjusted environment is **cautiously constructive** — not complacent, but not fearful. VIX at 16.2 suggests markets are not pricing tail risk adequately.`,
    cards: [
      { label: "Systemic Risk", value: "Moderate", sentiment: "neutral", detail: "No single dominant risk" },
      { label: "Geopolitical", value: "Elevated", sentiment: "bearish", detail: "Multiple active conflict zones" },
      { label: "Credit Risk", value: "Low", sentiment: "bullish", detail: "HY spreads at 310bps" },
      { label: "Liquidity Risk", value: "Low", sentiment: "bullish", detail: "Healthy bid-ask, deep markets" },
      { label: "Vol Regime", value: "Complacent", sentiment: "neutral", detail: "VIX 16.2 — below average" },
      { label: "Risk Score", value: "38/100", sentiment: "value", detail: "Composite risk index" },
    ],
    sources: ["CBOE VIX", "ICE BofA HY Index", "CME Risk Dashboard", "Geopolitical Risk Index"],
  },
  dollar: {
    content: `The US Dollar (DXY) is experiencing **structural weakness** driven by a convergence of monetary policy divergence and shifting capital flows. The model flags this as a medium-term bearish trend with 65% probability.

The primary driver is the Federal Reserve's dovish pivot — markets are pricing two 25bp rate cuts in 2025, compressing the interest rate differential that has supported dollar strength since 2022. This is being reinforced by improving growth outlooks in Europe and Japan, which are attracting capital repatriation.

From a technical perspective, DXY has broken below its 200-day moving average for the first time since 2020 — a structurally significant level. The key support zone at 101.5–102.0 is now being tested.

**Cross-asset implications:**
- Gold and commodities benefit from dollar weakness (inverse correlation -0.72)
- Emerging market currencies and assets gain a tailwind
- BTC historically performs well in dollar weakness cycles (+0.61 correlation)
- EUR/USD upside capped by ECB dovishness despite dollar weakness`,
    cards: [
      { label: "DXY Trend", value: "Bearish", sentiment: "bearish", detail: "Below 200D MA, -2.1% MTD" },
      { label: "Fed Policy", value: "Dovish", sentiment: "bullish", detail: "2 cuts priced for 2025" },
      { label: "Rate Diff.", value: "Narrowing", sentiment: "bearish", detail: "US vs EU, JP differential" },
      { label: "EM Impact", value: "Positive", sentiment: "bullish", detail: "Capital flows to EM assets" },
      { label: "Gold Impact", value: "Bullish", sentiment: "bullish", detail: "-0.72 correlation" },
      { label: "Confidence", value: "65%", sentiment: "value", detail: "Trend model consensus" },
    ],
    sources: ["DXY futures", "Fed Funds futures curve", "ECB policy statements", "Bloomberg FX flow data"],
  },
  cpi: {
    content: `Today's US CPI release came in at **3.1% YoY** — below the 3.4% consensus forecast and down from 3.5% the prior month. This was a significant positive surprise that has shifted market dynamics meaningfully.

**Market impact assessment:**
The below-expectations print has increased the probability of a September Fed rate cut from 58% to 72% (per CME FedWatch). This is constructive for risk assets and negative for the dollar in the near term.

**Breakdown of the CPI print:**
- Core CPI (ex-food/energy): 3.3% vs 3.6% expected — also a positive surprise
- Shelter/housing component: Still elevated at 5.1%, but showing early deceleration
- Energy: -1.2% month-over-month, dragging the headline lower
- Food: +0.2%, in line with expectations

**Aureon model impact:** The CPI miss has triggered a bullish regime update across multiple models. Confidence in gold and BTC signals has increased by approximately 4-7 percentage points. The risk-on environment signal has strengthened.

**What to watch next:** The Fed's response to this data will be clarified in the FOMC minutes (14:00 UTC today). Chair Powell's speech at 10:00 UTC will be the key near-term catalyst.`,
    cards: [
      { label: "CPI Actual", value: "3.1%", sentiment: "bullish", detail: "vs 3.4% forecast" },
      { label: "Core CPI", value: "3.3%", sentiment: "bullish", detail: "vs 3.6% expected" },
      { label: "Fed Cut Prob", value: "+14%", sentiment: "bullish", detail: "Sep cut now 72%" },
      { label: "USD Impact", value: "Bearish", sentiment: "bearish", detail: "DXY fell 0.6% on release" },
      { label: "Gold Impact", value: "Bullish", sentiment: "bullish", detail: "+$18 on the print" },
      { label: "BTC Impact", value: "Bullish", sentiment: "bullish", detail: "+2.1% in 30 minutes" },
    ],
    sources: ["BLS CPI Release", "CME FedWatch Tool", "Bloomberg Economics", "Fed dot plot"],
  },
  unusual: {
    content: `Aureon's anomaly detection engine has identified **3 statistically significant market behaviors** in the last 24 hours that deviate from historical norms:

**1. BTC/Gold Correlation Spike (3.2σ event)**
The 30-day rolling correlation between BTC and gold has surged to 0.78 — above the 98th percentile of historical readings. This simultaneous buying of both a risk asset and a safe-haven asset is unusual and may signal institutional hedging activity or a macro-driven portfolio rebalancing.

**2. USD/JPY Options Skew Divergence (2.8σ event)**
The 1-month risk reversal for USD/JPY has moved sharply toward yen call options (yen strengthening), while spot remains near 148. This options positioning divergence from spot often precedes a sharp spot move — historically, 73% of similar divergences resolved in the direction of the options market within 5 days.

**3. S&P 500 Put/Call Ratio Compression (2.4σ event)**
The CBOE equity put/call ratio dropped to 0.62 — a multi-month low, suggesting extreme complacency or aggressive call buying. Historically, readings below 0.65 are associated with short-term volatility spikes within 10 trading days in 68% of cases.

These three anomalies collectively suggest a market that may be building toward a volatility event — the direction of which the model cannot determine with confidence (probability split 52% up, 48% down).`,
    cards: [
      { label: "Anomalies", value: "3 Active", sentiment: "neutral", detail: "24H detection window" },
      { label: "BTC/Gold Corr.", value: "0.78 (3.2σ)", sentiment: "neutral", detail: "Unusual co-movement" },
      { label: "JPY Skew", value: "Diverging (2.8σ)", sentiment: "bearish", detail: "Options vs spot divergence" },
      { label: "P/C Ratio", value: "0.62 (2.4σ)", sentiment: "bearish", detail: "Complacency signal" },
      { label: "Vol Outlook", value: "Elevated", sentiment: "neutral", detail: "Event risk building" },
      { label: "Signal", value: "Monitor", sentiment: "value", detail: "No clear directional bias" },
    ],
    sources: ["CBOE Options data", "Deribit BTC options", "Bloomberg anomaly scanner", "Aureon pattern engine"],
  },
};

function getResponse(query: string) {
  const q = query.toLowerCase();
  if (q.includes("gold") || q.includes("xau")) return RESPONSES.gold;
  if (q.includes("btc") || q.includes("bitcoin")) return RESPONSES.btc;
  if (q.includes("risk")) return RESPONSES.risks;
  if (q.includes("dollar") || q.includes("usd") || q.includes("dxy")) return RESPONSES.dollar;
  if (q.includes("cpi") || q.includes("inflation")) return RESPONSES.cpi;
  if (q.includes("unusual") || q.includes("behavior") || q.includes("anomal")) return RESPONSES.unusual;
  return RESPONSES.gold;
}

function now() {
  return new Date().toLocaleTimeString("en-US", { hour: "2-digit", minute: "2-digit", hour12: false }) + " UTC";
}

// ─── Initial conversation ─────────────────────────────────────────────────────

const INITIAL_MESSAGES: Message[] = [
  {
    id: "sys-1",
    role: "assistant",
    content: "Aureon AI Analyst is online. I have access to live market data, technical signals, macro indicators, on-chain analytics, and news sentiment across crypto, forex, equities, commodities, and indices. What would you like to analyze?",
    timestamp: "09:38 UTC",
    modelTag: "Aureon-7B-Fin v2",
  },
  {
    id: "u-1",
    role: "user",
    content: "Why is gold bullish today?",
    timestamp: "09:39 UTC",
  },
  {
    id: "a-1",
    role: "assistant",
    content: RESPONSES.gold.content,
    timestamp: "09:39 UTC",
    insightCards: RESPONSES.gold.cards,
    sources: RESPONSES.gold.sources,
    modelTag: "Aureon-7B-Fin v2",
  },
  {
    id: "u-2",
    role: "user",
    content: "What are the biggest market risks right now?",
    timestamp: "09:41 UTC",
  },
  {
    id: "a-2",
    role: "assistant",
    content: RESPONSES.risks.content,
    timestamp: "09:42 UTC",
    insightCards: RESPONSES.risks.cards,
    sources: RESPONSES.risks.sources,
    modelTag: "Aureon-7B-Fin v2",
  },
];

const SUGGESTED = [
  { label: "Analyze BTC/USD", query: "Analyze BTC/USD" },
  { label: "Why is gold moving?", query: "Why is gold moving today?" },
  { label: "What is driving the dollar?", query: "What is driving the dollar?" },
  { label: "Explain today's CPI", query: "Explain today's CPI data" },
  { label: "Biggest market risks", query: "What are the biggest market risks?" },
  { label: "Find unusual market behavior", query: "Find unusual market behavior" },
];

const ASSETS = ["BTC/USD", "ETH/USD", "XAU/USD", "EUR/USD", "S&P 500", "NVDA", "SOL/USD", "WTI"];
const TIMEFRAMES = ["15m", "1H", "4H", "1D", "1W"];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const sentimentStyle: Record<InsightCard["sentiment"], { bg: string; text: string; border: string }> = {
  bullish:  { bg: "rgba(22,199,132,0.08)", text: "#16C784", border: "rgba(22,199,132,0.2)" },
  bearish:  { bg: "rgba(234,57,67,0.08)",  text: "#EA3943", border: "rgba(234,57,67,0.2)" },
  neutral:  { bg: "rgba(139,152,169,0.08)", text: "#8B98A9", border: "rgba(139,152,169,0.2)" },
  "risk-off": { bg: "rgba(245,165,36,0.08)", text: "#F5A524", border: "rgba(245,165,36,0.2)" },
  "risk-on":  { bg: "rgba(91,140,255,0.08)", text: "#5B8CFF", border: "rgba(91,140,255,0.2)" },
  value:    { bg: "rgba(91,140,255,0.08)", text: "#5B8CFF", border: "rgba(91,140,255,0.2)" },
};

// Simple markdown-ish bold renderer
function RenderContent({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("**") && part.endsWith("**")
          ? <strong key={i} className="font-semibold text-text-1">{part.slice(2, -2)}</strong>
          : <span key={i}>{part}</span>
      )}
    </>
  );
}

function parseContent(content: string) {
  return content.split("\n\n").map((para, pi) => {
    if (para.trim() === "") return null;
    const lines = para.split("\n");
    return (
      <p key={pi} className="text-[12px] text-text-2 leading-relaxed mb-3 last:mb-0">
        {lines.map((line, li) => (
          <React.Fragment key={li}>
            {li > 0 && <br />}
            <RenderContent text={line} />
          </React.Fragment>
        ))}
      </p>
    );
  });
}

// ─── InsightCards ─────────────────────────────────────────────────────────────

function InsightCards({ cards }: { cards: InsightCard[] }) {
  return (
    <div className="grid gap-2 mt-4" style={{ gridTemplateColumns: "repeat(6, 1fr)" }}>
      {cards.map((card) => {
        const style = sentimentStyle[card.sentiment];
        return (
          <div key={card.label} className="rounded-lg p-2.5 border cursor-default group relative"
            style={{ background: style.bg, borderColor: style.border }}>
            <div className="text-[8px] uppercase tracking-widest text-text-3 mb-1 font-medium">{card.label}</div>
            <div className="text-[12px] font-semibold font-mono" style={{ color: style.text }}>{card.value}</div>
            {card.detail && (
              <div className="text-[9px] text-text-3 mt-0.5 leading-tight">{card.detail}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Message bubble ───────────────────────────────────────────────────────────

function AssistantMessage({ msg }: { msg: Message }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="flex gap-3 group">
      {/* Avatar */}
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5 text-sm"
        style={{ background: "linear-gradient(135deg, rgba(91,140,255,0.3), rgba(91,140,255,0.1))", border: "1px solid rgba(91,140,255,0.25)" }}>
        ✦
      </div>

      <div className="flex-1 min-w-0">
        {/* Header */}
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[11px] font-semibold text-blue">Aureon AI</span>
          {msg.modelTag && (
            <span className="text-[9px] px-1.5 py-0.5 rounded bg-bg-elevated border border-border text-text-3 font-mono">{msg.modelTag}</span>
          )}
          <span className="text-[9px] text-text-3">{msg.timestamp}</span>
        </div>

        {/* Content */}
        <div className="bg-bg-primary border border-border rounded-xl rounded-tl-sm p-4">
          <div className="text-[12px] text-text-2 leading-relaxed">
            {typeof msg.content === "string" ? parseContent(msg.content) : msg.content}
          </div>

          {/* Insight cards */}
          {msg.insightCards && msg.insightCards.length > 0 && (
            <InsightCards cards={msg.insightCards} />
          )}

          {/* Sources */}
          {msg.sources && msg.sources.length > 0 && (
            <div className="mt-3 pt-3 border-t border-border/50">
              <button onClick={() => setExpanded(!expanded)}
                className="flex items-center gap-1.5 text-[9px] text-text-3 hover:text-text-2 transition-colors cursor-pointer">
                <span>{expanded ? "▼" : "▶"}</span>
                <span className="uppercase tracking-widest font-medium">Sources ({msg.sources.length})</span>
              </button>
              {expanded && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {msg.sources.map((s) => (
                    <span key={s} className="text-[9px] px-2 py-0.5 rounded bg-bg-elevated border border-border text-text-3 font-mono">{s}</span>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 mt-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          {["Copy", "Regenerate", "Export"].map((a) => (
            <button key={a} className="text-[9px] text-text-3 hover:text-text-2 transition-colors cursor-pointer px-2 py-0.5 rounded hover:bg-bg-elevated">
              {a}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

function UserMessage({ msg }: { msg: Message }) {
  return (
    <div className="flex gap-3 justify-end">
      <div className="max-w-lg">
        <div className="flex items-center justify-end gap-2 mb-2">
          <span className="text-[9px] text-text-3">{msg.timestamp}</span>
          <span className="text-[11px] font-medium text-text-2">You</span>
        </div>
        <div className="bg-bg-elevated border border-border rounded-xl rounded-tr-sm px-4 py-3">
          <p className="text-[12px] text-text-1">{msg.content as string}</p>
        </div>
      </div>
      <div className="w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-semibold text-white"
        style={{ background: "linear-gradient(135deg, #5B8CFF, #8B5CF6)" }}>
        JD
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-sm"
        style={{ background: "linear-gradient(135deg, rgba(91,140,255,0.3), rgba(91,140,255,0.1))", border: "1px solid rgba(91,140,255,0.25)" }}>
        ✦
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-[11px] font-semibold text-blue">Aureon AI</span>
        </div>
        <div className="bg-bg-primary border border-border rounded-xl rounded-tl-sm px-4 py-3 inline-flex items-center gap-2">
          <span className="text-[11px] text-text-3 font-mono">Analyzing markets</span>
          <div className="flex gap-1">
            {[0, 1, 2].map((i) => (
              <span key={i} className="w-1 h-1 rounded-full bg-blue animate-pulse" style={{ animationDelay: `${i * 0.15}s` }} />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Right sidebar ─────────────────────────────────────────────────────────────

function ContextSidebar({ asset, timeframe }: { asset: string; timeframe: string }) {
  const recentEvents = [
    { name: "US CPI", time: "08:30", impact: "high", result: "3.1% — Beat" },
    { name: "FOMC Minutes", time: "14:00", impact: "high", result: "Pending" },
    { name: "NFP", time: "Fri 12:30", impact: "high", result: "Upcoming" },
    { name: "GDP (QoQ)", time: "Fri 13:30", impact: "high", result: "Upcoming" },
  ];

  const sessionMap: Record<string, { regime: string; vol: string; signal: string; prob: number; score: number }> = {
    "BTC/USD": { regime: "Risk-On", vol: "Medium", signal: "LONG", prob: 76, score: 82 },
    "ETH/USD": { regime: "Risk-On", vol: "Medium", signal: "LONG", prob: 64, score: 69 },
    "XAU/USD": { regime: "Risk-Off", vol: "Low", signal: "LONG", prob: 71, score: 78 },
    "EUR/USD": { regime: "Ranging", vol: "Low", signal: "SHORT", prob: 68, score: 73 },
    "S&P 500": { regime: "Risk-On", vol: "Low", signal: "LONG", prob: 63, score: 67 },
    "NVDA":    { regime: "Risk-On", vol: "Medium", signal: "LONG", prob: 69, score: 74 },
    "SOL/USD": { regime: "Risk-On", vol: "High", signal: "LONG", prob: 72, score: 71 },
    "WTI":     { regime: "Ranging", vol: "High", signal: "SHORT", prob: 61, score: 58 },
  };
  const ctx = sessionMap[asset] ?? sessionMap["BTC/USD"];
  const sigColor = ctx.signal === "LONG" ? "#16C784" : ctx.signal === "SHORT" ? "#EA3943" : "#8B98A9";
  const regimeColor: Record<string, string> = {
    "Risk-On": "#16C784", "Risk-Off": "#F5A524", "Ranging": "#8B98A9",
  };

  return (
    <div className="w-64 shrink-0 border-l border-border bg-bg-primary flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-0.5 font-semibold">Current Context</div>
        <div className="text-[11px] text-text-2">Market intelligence session</div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {/* Asset context */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Session Context</div>
          <div className="bg-bg-elevated rounded-xl border border-border p-3 flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-3">Asset</span>
              <span className="text-[11px] font-mono font-semibold text-text-1">{asset}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-3">Timeframe</span>
              <span className="text-[11px] font-mono text-blue">{timeframe}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-3">Market Regime</span>
              <span className="text-[11px] font-mono font-semibold" style={{ color: regimeColor[ctx.regime] }}>{ctx.regime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-text-3">Volatility</span>
              <span className={`text-[11px] font-mono ${ctx.vol === "High" ? "text-warn" : ctx.vol === "Low" ? "text-bull" : "text-text-2"}`}>{ctx.vol}</span>
            </div>
          </div>
        </div>

        {/* Latest signal */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Latest Signal</div>
          <div className="bg-bg-elevated rounded-xl border border-border p-3" style={{ borderColor: sigColor + "30" }}>
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-[13px] font-semibold" style={{ color: sigColor }}>
                {ctx.signal === "LONG" ? "▲ " : ctx.signal === "SHORT" ? "▼ " : "◆ "}{ctx.signal}
              </span>
              <div className="flex flex-col items-end">
                <span className="text-[9px] text-text-3">AI Score</span>
                <span className="text-[12px] font-mono font-semibold" style={{ color: sigColor }}>{ctx.score}</span>
              </div>
            </div>
            <div className="flex items-center justify-between text-[9px] text-text-3 mb-1">
              <span>Probability</span>
              <span className="font-mono" style={{ color: sigColor }}>{ctx.prob}%</span>
            </div>
            <div className="h-1.5 rounded-full bg-bg-secondary overflow-hidden">
              <div className="h-full rounded-full" style={{ width: `${ctx.prob}%`, backgroundColor: sigColor }} />
            </div>
            <div className="text-[8px] text-text-3 mt-2 italic">4H timeframe · Model consensus</div>
          </div>
        </div>

        {/* Model status */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">AI Models Active</div>
          <div className="flex flex-col gap-1.5">
            {[
              { name: "Macro Regime Model", status: "online", color: "#16C784" },
              { name: "Technical Signal Engine", status: "online", color: "#16C784" },
              { name: "On-Chain Analytics", status: "online", color: "#16C784" },
              { name: "News Sentiment NLP", status: "online", color: "#16C784" },
              { name: "Anomaly Detector", status: "online", color: "#16C784" },
            ].map((m) => (
              <div key={m.name} className="flex items-center justify-between">
                <span className="text-[10px] text-text-3 truncate">{m.name}</span>
                <div className="flex items-center gap-1 shrink-0 ml-2">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: m.color }} />
                  <span className="text-[8px] font-mono text-text-3">{m.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Economic events */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Recent Events</div>
          <div className="flex flex-col gap-0 divide-y divide-border/50">
            {recentEvents.map((ev) => (
              <div key={ev.name} className="py-2 flex items-center justify-between">
                <div>
                  <div className="text-[10px] font-medium text-text-1">{ev.name}</div>
                  <div className="text-[9px] text-text-3 font-mono">{ev.time}</div>
                </div>
                <span className={`text-[9px] font-mono font-medium ${
                  ev.result.includes("Beat") ? "text-bull" : ev.result === "Pending" ? "text-warn" : "text-text-3"
                }`}>{ev.result}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Data freshness */}
        <div className="bg-bg-elevated rounded-lg p-3 border border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-medium">Data Freshness</div>
          {[
            { label: "Market data", value: "Live" },
            { label: "On-chain", value: "5m delay" },
            { label: "News NLP", value: "2m delay" },
            { label: "Model output", value: "4H cycle" },
          ].map((d) => (
            <div key={d.label} className="flex justify-between text-[9px] py-0.5">
              <span className="text-text-3">{d.label}</span>
              <span className="font-mono text-bull">{d.value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function AIAnalyst() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [selectedAsset, setSelectedAsset] = useState("BTC/USD");
  const [selectedTf, setSelectedTf] = useState("4H");
  const [showAssetPicker, setShowAssetPicker] = useState(false);
  const [showTfPicker, setShowTfPicker] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  function sendMessage(query?: string) {
    const text = query ?? input.trim();
    if (!text || isTyping) return;
    setInput("");

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: now(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const resp = getResponse(text);
      const aiMsg: Message = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: resp.content,
        timestamp: now(),
        insightCards: resp.cards,
        sources: resp.sources,
        modelTag: "Aureon-7B-Fin v2",
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 1400);
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

        {/* ── Header ── */}
        <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl flex items-center justify-center text-base shrink-0"
                style={{ background: "linear-gradient(135deg, rgba(91,140,255,0.3), rgba(91,140,255,0.1))", border: "1px solid rgba(91,140,255,0.3)" }}>
                ✦
              </div>
              <div>
                <h1 className="text-[18px] font-semibold text-text-1 tracking-tight leading-tight">Aureon AI Analyst</h1>
                <p className="text-[12px] text-text-3 mt-0.5">Ask Aureon about markets, macroeconomics, news and risk.</p>
              </div>
            </div>
            <div className="flex items-center gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
                <span className="text-text-2 font-mono">Aureon-7B-Fin v2 · Online</span>
              </div>
              <button className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-text-3 hover:text-text-2 transition-colors cursor-pointer">
                New Session
              </button>
              <button className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-text-3 hover:text-text-2 transition-colors cursor-pointer">
                Export ↗
              </button>
            </div>
          </div>
        </div>

        {/* ── Chat area ── */}
        <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-6" style={{ minHeight: 0 }}>
          {messages.map((msg) =>
            msg.role === "user"
              ? <UserMessage key={msg.id} msg={msg} />
              : <AssistantMessage key={msg.id} msg={msg} />
          )}
          {isTyping && <TypingIndicator />}
          <div ref={bottomRef} />
        </div>

        {/* ── Suggested questions ── */}
        {!isTyping && (
          <div className="shrink-0 px-6 pb-3">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              <span className="text-[9px] uppercase tracking-widest text-text-3 shrink-0 font-medium">Suggest</span>
              {SUGGESTED.map((s) => (
                <button
                  key={s.label}
                  onClick={() => sendMessage(s.query)}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:text-text-1 hover:border-blue/30 transition-all cursor-pointer whitespace-nowrap"
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ── Input ── */}
        <div className="shrink-0 px-6 pb-5 pt-1">
          <div className="bg-bg-primary border border-border rounded-2xl overflow-hidden focus-within:border-blue/40 transition-colors">
            {/* Textarea */}
            <div className="px-4 pt-4 pb-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask Aureon anything about the markets..."
                rows={2}
                disabled={isTyping}
                className="w-full bg-transparent text-[13px] text-text-1 placeholder:text-text-3 resize-none outline-none leading-relaxed disabled:opacity-50"
                style={{ fontFamily: "Inter, sans-serif" }}
              />
            </div>

            {/* Input toolbar */}
            <div className="flex items-center gap-2 px-4 pb-3 pt-1 border-t border-border/50">
              {/* Asset picker */}
              <div className="relative">
                <button
                  onClick={() => { setShowAssetPicker(!showAssetPicker); setShowTfPicker(false); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:text-text-1 hover:border-blue/30 transition-all cursor-pointer"
                >
                  <span className="text-[10px] text-text-3">Asset</span>
                  <span className="font-mono font-medium text-blue">{selectedAsset}</span>
                  <span className="text-[9px] text-text-3">▾</span>
                </button>
                {showAssetPicker && (
                  <div className="absolute bottom-full mb-1 left-0 bg-bg-elevated border border-border rounded-xl p-1.5 z-20 shadow-xl min-w-[130px]">
                    {ASSETS.map((a) => (
                      <button key={a} onClick={() => { setSelectedAsset(a); setShowAssetPicker(false); }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${selectedAsset === a ? "bg-blue/10 text-blue" : "text-text-2 hover:bg-bg-secondary hover:text-text-1"}`}>
                        {a}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* TF picker */}
              <div className="relative">
                <button
                  onClick={() => { setShowTfPicker(!showTfPicker); setShowAssetPicker(false); }}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:text-text-1 hover:border-blue/30 transition-all cursor-pointer"
                >
                  <span className="text-[10px] text-text-3">Timeframe</span>
                  <span className="font-mono font-medium text-blue">{selectedTf}</span>
                  <span className="text-[9px] text-text-3">▾</span>
                </button>
                {showTfPicker && (
                  <div className="absolute bottom-full mb-1 left-0 bg-bg-elevated border border-border rounded-xl p-1.5 z-20 shadow-xl min-w-[100px]">
                    {TIMEFRAMES.map((t) => (
                      <button key={t} onClick={() => { setSelectedTf(t); setShowTfPicker(false); }}
                        className={`w-full text-left px-2.5 py-1.5 rounded-lg text-[11px] font-mono transition-colors cursor-pointer ${selectedTf === t ? "bg-blue/10 text-blue" : "text-text-2 hover:bg-bg-secondary hover:text-text-1"}`}>
                        {t}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <button className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-3 hover:text-text-2 hover:border-blue/30 transition-all cursor-pointer">
                <span>⊕</span> Attach Market
              </button>

              <div className="flex-1" />

              {/* Char count */}
              <span className="text-[9px] text-text-3 font-mono">{input.length}/2000</span>

              {/* Send */}
              <button
                onClick={() => sendMessage()}
                disabled={!input.trim() || isTyping}
                className="flex items-center gap-1.5 px-4 py-1.5 rounded-lg text-[12px] font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                style={{ background: input.trim() && !isTyping ? "#5B8CFF" : "#1A2230", color: input.trim() && !isTyping ? "white" : "#657286" }}
              >
                <span>↑</span>
                <span>Send</span>
              </button>
            </div>
          </div>
          <p className="text-[9px] text-text-3 text-center mt-2 italic">
            Aureon AI outputs are research tools. They are probability-based and do not constitute financial advice.
          </p>
        </div>
      </div>

      {/* ── Right sidebar ── */}
      <ContextSidebar asset={selectedAsset} timeframe={selectedTf} />
    </div>
  );
}
