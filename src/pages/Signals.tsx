import React, { useState, useMemo } from "react";
import { AreaChart, Area, ResponsiveContainer } from "recharts";

// ─── Types & Data ─────────────────────────────────────────────────────────────

type Direction = "LONG" | "SHORT" | "NEUTRAL";
type Confidence = "HIGH" | "MEDIUM" | "LOW";
type Risk = "LOW" | "MEDIUM" | "HIGH";
type Category = "Crypto" | "Forex" | "Commodity" | "Stock" | "Index";

interface SignalRow {
  id: string;
  symbol: string;
  name: string;
  category: Category;
  price: number;
  priceDecimals: number;
  direction: Direction;
  probability: number;
  confidence: Confidence;
  score: number;
  trend: string;
  risk: Risk;
  entry: number;
  stopLoss: number;
  target1: number;
  target2: number;
  rr: number;
  timeframe: string;
  updated: string;
  change24h: number;
  // Expanded detail
  rationale: string;
  modelAgreement: number;
  technicals: { name: string; value: string; signal: "bull" | "bear" | "neutral" }[];
  macroFactors: { name: string; note: string; positive: boolean }[];
  newsSentiment: { score: number; label: string; headlines: string[] };
  riskFactors: string[];
  invalidation: string[];
}

const SIGNALS: SignalRow[] = [
  {
    id: "s1", symbol: "BTC/USD", name: "Bitcoin", category: "Crypto",
    price: 112450, priceDecimals: 0, direction: "LONG", probability: 76,
    confidence: "HIGH", score: 82, trend: "Bullish", risk: "MEDIUM",
    entry: 112200, stopLoss: 110900, target1: 113800, target2: 115500, rr: 2.5,
    timeframe: "4H", updated: "4m ago", change24h: 2.31,
    rationale: "BTC broke above a 12-day consolidation range on expanding volume, confirming institutional participation. RSI reclaimed 60 on the 4H, EMA 21 is sloping upward, and on-chain data shows sustained exchange outflows. Macro backdrop with a weakening DXY and two rate cuts priced by the Fed provides a supportive environment for risk assets.",
    modelAgreement: 84,
    technicals: [
      { name: "RSI (14)", value: "62.4", signal: "bull" },
      { name: "MACD", value: "Bullish crossover", signal: "bull" },
      { name: "EMA 21", value: "Above ($110,812)", signal: "bull" },
      { name: "ADX", value: "42.1 — Strong trend", signal: "bull" },
      { name: "Bollinger", value: "Mid-band breakout", signal: "bull" },
      { name: "Volume", value: "↑ +32% vs 20D avg", signal: "bull" },
    ],
    macroFactors: [
      { name: "DXY", note: "Weakening at 102.4 — supportive", positive: true },
      { name: "10Y Yield", note: "Falling to 4.18% — reduces opportunity cost", positive: true },
      { name: "Fed Policy", note: "2 cuts priced for 2025 — dovish pivot", positive: true },
      { name: "Global M2", note: "Expanding +3.8% YoY", positive: true },
    ],
    newsSentiment: { score: 78, label: "Bullish", headlines: ["BlackRock ETF inflows hit $842M in a day", "MicroStrategy adds 12,000 BTC", "Fed signals rate cuts supportive of crypto"] },
    riskFactors: ["Overbought RSI if it reaches 75+", "Approaching weekly resistance at $114.2K", "FOMC surprise hawkish tone"],
    invalidation: ["Daily close below $110,900 on elevated volume", "RSI bearish divergence on 4H", "BTC ETF sustained outflows for 3+ days"],
  },
  {
    id: "s2", symbol: "XAU/USD", name: "Gold", category: "Commodity",
    price: 3350, priceDecimals: 2, direction: "LONG", probability: 71,
    confidence: "HIGH", score: 78, trend: "Bullish", risk: "LOW",
    entry: 3338, stopLoss: 3298, target1: 3400, target2: 3460, rr: 2.1,
    timeframe: "1D", updated: "12m ago", change24h: 0.54,
    rationale: "Gold is consolidating above the key $3,300 structural support while central banks continue to accumulate at record pace. A falling real yield environment combined with geopolitical uncertainty and dollar weakness creates a strong fundamental case. The daily RSI is neutral at 55, offering room to run.",
    modelAgreement: 77,
    technicals: [
      { name: "RSI (14)", value: "55.2 — Room to run", signal: "bull" },
      { name: "MACD", value: "Positive histogram", signal: "bull" },
      { name: "SMA 200", value: "Above ($3,120)", signal: "bull" },
      { name: "Support", value: "$3,300 holding", signal: "bull" },
      { name: "Volume", value: "Accumulation pattern", signal: "bull" },
      { name: "ATR (14)", value: "Normal volatility", signal: "neutral" },
    ],
    macroFactors: [
      { name: "Real Yields", note: "Falling — gold's primary driver", positive: true },
      { name: "Central Banks", note: "Record accumulation in 2025", positive: true },
      { name: "Geopolitics", note: "Elevated — safe haven demand", positive: true },
      { name: "Dollar", note: "DXY weakness amplifies gold gains", positive: true },
    ],
    newsSentiment: { score: 68, label: "Bullish", headlines: ["Central banks buy record gold in Q1 2025", "Real yields fall as Fed signals cuts", "Dollar weakness supports commodity rally"] },
    riskFactors: ["USD reversal could pressure gold", "Profit-taking near $3,400 resistance", "Risk-on surge could rotate out of safe havens"],
    invalidation: ["Daily close below $3,298 support", "DXY recovers above 104 aggressively", "Strong NFP data strengthening dollar"],
  },
  {
    id: "s3", symbol: "EUR/USD", name: "Euro / Dollar", category: "Forex",
    price: 1.1732, priceDecimals: 4, direction: "SHORT", probability: 68,
    confidence: "MEDIUM", score: 73, trend: "Bearish", risk: "MEDIUM",
    entry: 1.1738, stopLoss: 1.1780, target1: 1.1680, target2: 1.1620, rr: 1.9,
    timeframe: "1H", updated: "28m ago", change24h: -0.41,
    rationale: "EUR/USD is facing a confluence of bearish pressures: ECB members signaling policy divergence from the Fed, weak Eurozone PMI data, and a technical rejection at the 1.1750 resistance zone. The pair is forming a bearish flag on the 1H chart with declining volume. Short-term dollar strength is expected.",
    modelAgreement: 69,
    technicals: [
      { name: "RSI (14)", value: "48.2 — Neutral-bearish", signal: "bear" },
      { name: "MACD", value: "Negative crossover", signal: "bear" },
      { name: "Resistance", value: "Rejected at 1.1750", signal: "bear" },
      { name: "Pattern", value: "Bearish flag forming", signal: "bear" },
      { name: "EMA 50", value: "Below ($1.1760)", signal: "bear" },
      { name: "Volume", value: "Declining on rallies", signal: "bear" },
    ],
    macroFactors: [
      { name: "ECB Policy", note: "Dovish tone, diverging from Fed", positive: false },
      { name: "Eurozone PMI", note: "Below 50, contraction territory", positive: false },
      { name: "USD", note: "Short-term strength on rate differential", positive: false },
      { name: "Growth Divergence", note: "US outperforming EU in GDP", positive: false },
    ],
    newsSentiment: { score: 38, label: "Bearish", headlines: ["ECB signals further easing possible", "Eurozone PMI disappoints at 49.2", "EUR/USD faces resistance at 1.1750"] },
    riskFactors: ["US jobs data miss could reverse USD strength", "ECB surprise hawkish turn", "Risk-off event driving EUR as safe haven"],
    invalidation: ["4H close above 1.1780 resistance", "Eurozone CPI beat expectations significantly", "Fed turns more dovish than ECB"],
  },
  {
    id: "s4", symbol: "ETH/USD", name: "Ethereum", category: "Crypto",
    price: 3842, priceDecimals: 2, direction: "LONG", probability: 64,
    confidence: "MEDIUM", score: 69, trend: "Bullish", risk: "MEDIUM",
    entry: 3820, stopLoss: 3680, target1: 4050, target2: 4280, rr: 1.8,
    timeframe: "4H", updated: "31m ago", change24h: 1.84,
    rationale: "ETH is tracking BTC's breakout with a slight lag — a typical altcoin behavior in early bull phases. The upcoming Ethereum protocol upgrade is creating fundamental narrative tailwinds. ETH/BTC is holding above key support at 0.034, suggesting relative strength.",
    modelAgreement: 71,
    technicals: [
      { name: "RSI (14)", value: "58.1", signal: "bull" },
      { name: "EMA 21", value: "Above ($3,742)", signal: "bull" },
      { name: "ETH/BTC", value: "0.034 support holding", signal: "bull" },
      { name: "Volume", value: "Rising on 4H", signal: "bull" },
      { name: "MACD", value: "Positive, bullish momentum", signal: "bull" },
      { name: "ADX", value: "32 — Moderate trend", signal: "neutral" },
    ],
    macroFactors: [
      { name: "BTC Correlation", note: "0.91 — moves with BTC breakout", positive: true },
      { name: "ETH Protocol", note: "Upcoming upgrade catalyst", positive: true },
      { name: "DeFi TVL", note: "Recovering — ecosystem demand up", positive: true },
      { name: "Macro", note: "Risk-on environment broadly supportive", positive: true },
    ],
    newsSentiment: { score: 62, label: "Bullish", headlines: ["ETH staking deposits hit new high", "Layer 2 activity surges on Ethereum", "Institutional ETH interest growing"] },
    riskFactors: ["ETH underperforms if BTC dominance expands", "Protocol upgrade delay risk", "Regulatory overhang on staking"],
    invalidation: ["ETH/BTC breaks below 0.032", "BTC reversal drags altcoins down", "4H close below EMA 21 at $3,742"],
  },
  {
    id: "s5", symbol: "GBP/USD", name: "Pound / Dollar", category: "Forex",
    price: 1.2841, priceDecimals: 4, direction: "NEUTRAL", probability: 52,
    confidence: "LOW", score: 48, trend: "Ranging", risk: "LOW",
    entry: 1.2841, stopLoss: 1.2790, target1: 1.2900, target2: 1.2950, rr: 1.2,
    timeframe: "1H", updated: "45m ago", change24h: 0.12,
    rationale: "GBP/USD is consolidating between 1.2790–1.2900 after the BoE held rates and gave mixed guidance. The pair lacks a clear directional bias with competing forces: UK inflation slightly above target (bullish GBP) vs. slowing UK growth (bearish GBP). Model consensus is split with no strong directional view.",
    modelAgreement: 52,
    technicals: [
      { name: "RSI (14)", value: "50.4 — Neutral", signal: "neutral" },
      { name: "MACD", value: "Flat histogram", signal: "neutral" },
      { name: "Bollinger", value: "Mid-band consolidation", signal: "neutral" },
      { name: "Range", value: "1.2790–1.2900 bound", signal: "neutral" },
      { name: "ADX", value: "18 — No trend", signal: "neutral" },
      { name: "Volume", value: "Below average", signal: "neutral" },
    ],
    macroFactors: [
      { name: "BoE", note: "On hold — mixed forward guidance", positive: false },
      { name: "UK CPI", note: "3.1% — above target, limits cuts", positive: true },
      { name: "UK GDP", note: "Slowing growth outlook", positive: false },
      { name: "USD", note: "Short-term dollar strength", positive: false },
    ],
    newsSentiment: { score: 50, label: "Neutral", headlines: ["BoE holds rates, signals data-dependency", "UK inflation remains sticky at 3.1%", "GBP range-bound ahead of GDP data"] },
    riskFactors: ["Breakout either direction on UK macro data", "BoE surprise rate decision", "USD sharp movement"],
    invalidation: ["4H close above 1.2900 (turns bullish)", "4H close below 1.2790 (turns bearish)"],
  },
  {
    id: "s6", symbol: "SPX", name: "S&P 500", category: "Index",
    price: 5847, priceDecimals: 2, direction: "LONG", probability: 63,
    confidence: "MEDIUM", score: 67, trend: "Bullish", risk: "LOW",
    entry: 5830, stopLoss: 5760, target1: 5920, target2: 6050, rr: 1.7,
    timeframe: "1D", updated: "1h ago", change24h: 0.63,
    rationale: "The S&P 500 is in a confirmed uptrend above all major moving averages with solid earnings driving the rally. Fed dovish signals are reducing the equity risk premium. Breadth is improving with small caps participating. However, elevated valuations (P/E ~22x) limit upside and increase sensitivity to macro surprises.",
    modelAgreement: 68,
    technicals: [
      { name: "RSI (14)", value: "61.8", signal: "bull" },
      { name: "EMA 50", value: "Above ($5,680)", signal: "bull" },
      { name: "Market Breadth", value: "70% above MA50", signal: "bull" },
      { name: "MACD", value: "Bullish, positive hist.", signal: "bull" },
      { name: "VIX", value: "16.2 — Low fear", signal: "bull" },
      { name: "Valuation", value: "P/E 22x — elevated", signal: "neutral" },
    ],
    macroFactors: [
      { name: "Earnings", note: "S&P Q2 EPS beats at 78% rate", positive: true },
      { name: "Fed", note: "Pivot to rate cuts reduces discount rate", positive: true },
      { name: "Valuation", note: "P/E 22x limits upside vs history", positive: false },
      { name: "Credit", note: "Spreads tight — no systemic stress", positive: true },
    ],
    newsSentiment: { score: 66, label: "Bullish", headlines: ["S&P hits new ATH on Fed cut hopes", "Q2 earnings season beats estimates", "Nasdaq outperforms on AI earnings"] },
    riskFactors: ["High valuation vulnerable to earnings miss", "Geopolitical shock could spike VIX", "Narrow leadership in mega-cap tech"],
    invalidation: ["Daily close below 5,760 (50D EMA)", "VIX spikes above 25", "Q3 earnings guidance cuts materially"],
  },
  {
    id: "s7", symbol: "WTI", name: "Crude Oil", category: "Commodity",
    price: 82.41, priceDecimals: 2, direction: "SHORT", probability: 61,
    confidence: "MEDIUM", score: 58, trend: "Bearish", risk: "HIGH",
    entry: 82.80, stopLoss: 85.40, target1: 79.50, target2: 76.00, rr: 1.6,
    timeframe: "4H", updated: "1h ago", change24h: -1.47,
    rationale: "WTI crude is under pressure as OPEC+ compliance data shows members exceeding production quotas by ~400K bpd. Demand signals from China remain weak with PMI below 50. The commodity is forming a descending channel on the daily chart while geopolitical risk premium has partially unwound.",
    modelAgreement: 63,
    technicals: [
      { name: "RSI (14)", value: "42.3 — Weak", signal: "bear" },
      { name: "Pattern", value: "Descending channel", signal: "bear" },
      { name: "EMA 21", value: "Below ($84.10)", signal: "bear" },
      { name: "MACD", value: "Bearish crossover", signal: "bear" },
      { name: "Volume", value: "Selling pressure dominant", signal: "bear" },
      { name: "OBV", value: "Declining trend", signal: "bear" },
    ],
    macroFactors: [
      { name: "OPEC+", note: "Production quota cheating pressures prices", positive: false },
      { name: "China Demand", note: "PMI <50, weak demand outlook", positive: false },
      { name: "US Inventory", note: "Builds 3 consecutive weeks", positive: false },
      { name: "Geopolitics", note: "Risk premium partially unwound", positive: false },
    ],
    newsSentiment: { score: 34, label: "Bearish", headlines: ["OPEC+ members exceed production quotas", "China demand data disappoints", "Oil inventory builds for 3rd week"] },
    riskFactors: ["Middle East escalation could spike oil +$10+", "OPEC+ emergency production cut", "Hurricane season disruption"],
    invalidation: ["4H close above $85.40", "OPEC+ announces emergency cuts", "China demand data significantly beats"],
  },
  {
    id: "s8", symbol: "NVDA", name: "NVIDIA", category: "Stock",
    price: 147.82, priceDecimals: 2, direction: "LONG", probability: 69,
    confidence: "HIGH", score: 74, trend: "Bullish", risk: "MEDIUM",
    entry: 146.50, stopLoss: 141.00, target1: 154.00, target2: 162.00, rr: 2.0,
    timeframe: "1D", updated: "2h ago", change24h: 1.84,
    rationale: "NVIDIA's data center revenue trajectory remains exceptional with AI chip demand exceeding supply. The stock pulled back 12% from ATH and is finding support at the 50D EMA. Forward P/E has compressed to 35x — more reasonable given the growth rate. Q3 earnings guidance will be the key catalyst.",
    modelAgreement: 74,
    technicals: [
      { name: "RSI (14)", value: "57.4 — Recovering", signal: "bull" },
      { name: "EMA 50", value: "Support at $143", signal: "bull" },
      { name: "Pattern", value: "Flag consolidation", signal: "bull" },
      { name: "MACD", value: "Positive crossover forming", signal: "bull" },
      { name: "Volume", value: "Accumulation on dips", signal: "bull" },
      { name: "Valuation", value: "35x fwd P/E", signal: "neutral" },
    ],
    macroFactors: [
      { name: "AI Capex", note: "Hyperscalers increasing spend to $280B", positive: true },
      { name: "Supply Chain", note: "H200 and B200 allocation expanding", positive: true },
      { name: "Rates", note: "Lower rates reduce tech discount rate", positive: true },
      { name: "Competition", note: "AMD and custom silicon remain distant", positive: true },
    ],
    newsSentiment: { score: 72, label: "Bullish", headlines: ["NVDA data center revenue hits record $26B", "Microsoft orders 200,000 Blackwell GPUs", "NVIDIA guides Q3 higher than expected"] },
    riskFactors: ["High concentration in a few customers", "China export restrictions could expand", "Valuation requires perfect execution"],
    invalidation: ["Daily close below 50D EMA at $143", "Q3 guidance below consensus estimates", "US expands AI chip export restrictions"],
  },
  {
    id: "s9", symbol: "SOL/USD", name: "Solana", category: "Crypto",
    price: 189.40, priceDecimals: 2, direction: "LONG", probability: 72,
    confidence: "MEDIUM", score: 71, trend: "Bullish", risk: "HIGH",
    entry: 187.00, stopLoss: 178.00, target1: 202.00, target2: 218.00, rr: 2.1,
    timeframe: "4H", updated: "18m ago", change24h: 3.24,
    rationale: "SOL is showing strong relative strength versus BTC and ETH, a pattern that often precedes outperformance in altcoin seasons. Network metrics are at all-time highs with daily active addresses exceeding 4.2M. The 4H chart is forming a ascending triangle consolidation with a measured move target toward $202.",
    modelAgreement: 68,
    technicals: [
      { name: "RSI (14)", value: "64.2 — Momentum", signal: "bull" },
      { name: "Pattern", value: "Ascending triangle", signal: "bull" },
      { name: "SOL/BTC", value: "Outperforming", signal: "bull" },
      { name: "EMA 21", value: "Above ($183)", signal: "bull" },
      { name: "Volume", value: "Breakout volume", signal: "bull" },
      { name: "Volatility", value: "High ATR — elevated risk", signal: "neutral" },
    ],
    macroFactors: [
      { name: "BTC Rally", note: "Altcoin season typically follows BTC", positive: true },
      { name: "Solana Network", note: "Daily TPS records, DeFi TVL growing", positive: true },
      { name: "ETH Competitor", note: "Capturing DeFi flows from Ethereum", positive: true },
      { name: "Altcoin Beta", note: "Higher volatility amplifies both directions", positive: false },
    ],
    newsSentiment: { score: 70, label: "Bullish", headlines: ["Solana daily active addresses hit 4.2M ATH", "Major DeFi protocol launches on Solana", "Solana ETF filing submitted to SEC"] },
    riskFactors: ["High beta — amplified downside if BTC reverses", "Network outage history concerns some", "Regulatory classification as security"],
    invalidation: ["4H close below $178 (strong support)", "BTC reversal >5% drawdown", "SOL/BTC ratio breaks down below 0.0016"],
  },
  {
    id: "s10", symbol: "USD/JPY", name: "Dollar / Yen", category: "Forex",
    price: 148.24, priceDecimals: 2, direction: "SHORT", probability: 65,
    confidence: "MEDIUM", score: 64, trend: "Bearish", risk: "HIGH",
    entry: 148.50, stopLoss: 150.80, target1: 145.50, target2: 142.00, rr: 1.8,
    timeframe: "1D", updated: "2h ago", change24h: -0.38,
    rationale: "USD/JPY is approaching the intervention zone that triggered BoJ action in late 2024. With the BoJ signaling potential rate hikes and the Fed cutting, the interest rate differential is set to narrow. The pair has formed a double-top pattern near 150.80. High risk due to potential BoJ intervention at any moment.",
    modelAgreement: 66,
    technicals: [
      { name: "RSI (14)", value: "48.2", signal: "bear" },
      { name: "Pattern", value: "Double top at 150.80", signal: "bear" },
      { name: "EMA 200", value: "Near ($149.40)", signal: "bear" },
      { name: "MACD", value: "Bearish divergence", signal: "bear" },
      { name: "Volume", value: "Distribution pattern", signal: "bear" },
      { name: "Intervention Risk", value: "HIGH — >150 zone", signal: "bear" },
    ],
    macroFactors: [
      { name: "BoJ Policy", note: "Rate hike signals narrowing differential", positive: false },
      { name: "Fed Cuts", note: "Reducing USD yield advantage", positive: false },
      { name: "Intervention", note: "BoJ verbally warning at 150+", positive: false },
      { name: "Japan CPI", note: "2.8% — above target, supports hike", positive: false },
    ],
    newsSentiment: { score: 36, label: "Bearish", headlines: ["BoJ signals rate hike consideration", "Japan officials warn on yen weakness", "USD/JPY nears 2024 intervention levels"] },
    riskFactors: ["BoJ pivot delayed = short squeeze risk", "Risk-off could strengthen dollar", "US data strength extends USD rally"],
    invalidation: ["4H close above 150.80 (double top neckline)", "BoJ Governor signals no imminent hike", "Strong US NFP data surprises to upside"],
  },
  {
    id: "s11", symbol: "NDX", name: "Nasdaq 100", category: "Index",
    price: 20432, priceDecimals: 0, direction: "LONG", probability: 61,
    confidence: "MEDIUM", score: 62, trend: "Bullish", risk: "MEDIUM",
    entry: 20300, stopLoss: 19800, target1: 21000, target2: 21800, rr: 1.9,
    timeframe: "1D", updated: "1h ago", change24h: -0.41,
    rationale: "The Nasdaq 100 is supported by strong AI-driven earnings from mega-cap tech. The index pulled back 3% from its ATH and is finding buyers at the 21D EMA. Tech sector P/Es have modestly compressed. The risk is concentration in the top 10 names which account for 48% of the index.",
    modelAgreement: 63,
    technicals: [
      { name: "RSI (14)", value: "57.2 — Healthy", signal: "bull" },
      { name: "EMA 21", value: "Support at $20,120", signal: "bull" },
      { name: "Breadth", value: "62% above MA50", signal: "neutral" },
      { name: "MACD", value: "Slight positive", signal: "bull" },
      { name: "Concentration", value: "Top 10 = 48%", signal: "neutral" },
      { name: "VIX", value: "16.2 — Complacent", signal: "neutral" },
    ],
    macroFactors: [
      { name: "AI Capex", note: "Hyperscaler spend driving tech earnings", positive: true },
      { name: "Rates", note: "Fed cuts reduce tech cost of capital", positive: true },
      { name: "Concentration", note: "Top-heavy index = fragile rally", positive: false },
      { name: "Growth", note: "US GDP 2.4% — solid backdrop", positive: true },
    ],
    newsSentiment: { score: 63, label: "Bullish", headlines: ["Big Tech earnings beat estimates broadly", "AI investment driving Nasdaq outperformance", "Nasdaq pulls back but buyers emerge"] },
    riskFactors: ["Highly concentrated — NVDA, AAPL, MSFT dominate", "Any mega-cap earnings miss = index drawdown", "Valuation requires continued earnings growth"],
    invalidation: ["Daily close below 21D EMA at $20,120", "NVDA or MSFT earnings miss materially", "Tech sector rotation into value"],
  },
  {
    id: "s12", symbol: "XAG/USD", name: "Silver", category: "Commodity",
    price: 31.84, priceDecimals: 2, direction: "LONG", probability: 58,
    confidence: "MEDIUM", score: 61, trend: "Bullish", risk: "HIGH",
    entry: 31.50, stopLoss: 30.20, target1: 33.50, target2: 35.80, rr: 1.8,
    timeframe: "1D", updated: "3h ago", change24h: 1.20,
    rationale: "Silver benefits from both its monetary metal status (following gold higher) and industrial demand from the solar panel and EV battery sectors. The gold/silver ratio at 105 is historically high, suggesting silver catch-up potential. However, silver's higher volatility vs gold warrants respect for risk management.",
    modelAgreement: 61,
    technicals: [
      { name: "RSI (14)", value: "54.8", signal: "bull" },
      { name: "Gold/Silver Ratio", value: "105 — historically high", signal: "bull" },
      { name: "EMA 50", value: "Above ($30.40)", signal: "bull" },
      { name: "Pattern", value: "Cup-and-handle forming", signal: "bull" },
      { name: "Volume", value: "Steady accumulation", signal: "bull" },
      { name: "Volatility", value: "High — handle with care", signal: "neutral" },
    ],
    macroFactors: [
      { name: "Gold Rally", note: "Silver typically follows gold with leverage", positive: true },
      { name: "Solar Demand", note: "Silver used in PV panels — structural", positive: true },
      { name: "EV Battery", note: "Increasing industrial silver demand", positive: true },
      { name: "Volatility", note: "2x gold volatility — wide stop needed", positive: false },
    ],
    newsSentiment: { score: 59, label: "Bullish", headlines: ["Silver follows gold to multi-month high", "Solar panel demand boosts silver outlook", "Gold/silver ratio suggests silver undervalued"] },
    riskFactors: ["Much more volatile than gold", "Industrial demand can drop in recession", "Momentum can reverse sharply"],
    invalidation: ["Daily close below $30.20 support", "Gold reverses sharply below $3,300", "Industrial demand data disappoints significantly"],
  },
];

// ─── Helpers ─────────────────────────────────────────────────────────────────

function fmtPrice(price: number, dec: number) {
  if (dec === 0) return price.toLocaleString("en-US");
  return price.toFixed(dec);
}

function spark(seed: number, dir: Direction) {
  return Array.from({ length: 16 }, (_, i) => ({
    v: 100 + Math.sin(i * 0.8 + seed) * 6 + (dir === "LONG" ? i * 0.5 : dir === "SHORT" ? -i * 0.5 : 0),
  }));
}

const catColor: Record<Category, string> = {
  Crypto: "#5B8CFF", Forex: "#F5A524", Commodity: "#16C784", Stock: "#A78BFA", Index: "#8B98A9",
};

const dirConfig = {
  LONG: { label: "▲ LONG", cls: "signal-long" },
  SHORT: { label: "▼ SHORT", cls: "signal-short" },
  NEUTRAL: { label: "◆ NEUTRAL", cls: "signal-neutral" },
};

const confConfig: Record<Confidence, string> = {
  HIGH: "text-bull bg-bull/10 border border-bull/20",
  MEDIUM: "text-warn bg-warn/10 border border-warn/20",
  LOW: "text-text-3 bg-bg-elevated border border-border",
};

const riskConfig: Record<Risk, string> = {
  LOW: "text-bull", MEDIUM: "text-warn", HIGH: "text-bear",
};

function ScoreRing({ score, size = 36 }: { score: number; size?: number }) {
  const r = size * 0.38;
  const circ = 2 * Math.PI * r;
  const color = score >= 75 ? "#16C784" : score >= 55 ? "#F5A524" : "#EA3943";
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#1A2230" strokeWidth="2.5" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="2.5"
          strokeDasharray={circ} strokeDashoffset={circ - (score / 100) * circ} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span style={{ fontSize: size * 0.24, color, fontFamily: "JetBrains Mono", fontWeight: 600 }}>{score}</span>
      </div>
    </div>
  );
}

function ProbBar({ value, dir }: { value: number; dir: Direction }) {
  const c = dir === "LONG" ? "#16C784" : dir === "SHORT" ? "#EA3943" : "#8B98A9";
  return (
    <div className="flex items-center gap-1.5 w-full">
      <div className="flex-1 h-1 rounded-full bg-bg-elevated overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${value}%`, backgroundColor: c }} />
      </div>
      <span className="text-[10px] font-mono font-medium shrink-0" style={{ color: c }}>{value}%</span>
    </div>
  );
}

// ─── Expanded row detail ───────────────────────────────────────────────────────

function ExpandedRow({ sig }: { sig: SignalRow }) {
  const techSignalCls = (s: "bull" | "bear" | "neutral") =>
    s === "bull" ? "text-bull bg-bull/10 border-bull/20" : s === "bear" ? "text-bear bg-bear/10 border-bear/20" : "text-neutral bg-neutral/10 border-neutral/20";

  return (
    <div className="bg-bg-secondary border-t border-border px-6 py-5 grid grid-cols-4 gap-5">
      {/* Why */}
      <div className="col-span-2">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-blue text-xs">✦</span>
          <span className="text-[9px] uppercase tracking-widest text-blue font-semibold">AI Rationale</span>
        </div>
        <p className="text-[11px] text-text-2 leading-relaxed mb-3">{sig.rationale}</p>

        <div className="flex items-center justify-between mb-1.5">
          <span className="text-[9px] uppercase tracking-widest text-text-3">Model Agreement</span>
          <span className="text-[11px] font-mono text-bull font-medium">{sig.modelAgreement}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden mb-4">
          <div className="h-full rounded-full bg-bull" style={{ width: `${sig.modelAgreement}%` }} />
        </div>

        {/* Invalidation */}
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-1.5">Invalidation Conditions</div>
        <div className="flex flex-col gap-1">
          {sig.invalidation.map((cond, i) => (
            <div key={i} className="flex items-start gap-1.5 text-[10px] text-text-2">
              <span className="text-bear shrink-0 mt-0.5">◆</span>{cond}
            </div>
          ))}
        </div>
      </div>

      {/* Technicals */}
      <div>
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Technical Factors</div>
        <div className="flex flex-col gap-1.5">
          {sig.technicals.map((t) => (
            <div key={t.name} className="flex items-center justify-between gap-2">
              <span className="text-[10px] text-text-3 truncate">{t.name}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="text-[9px] text-text-2 font-mono">{t.value}</span>
                <span className={`text-[7px] uppercase tracking-widest px-1 py-0.5 rounded border font-semibold ${techSignalCls(t.signal)}`}>
                  {t.signal === "bull" ? "▲" : t.signal === "bear" ? "▼" : "—"}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-3 text-[9px] uppercase tracking-widest text-text-3 mb-1.5">News Sentiment</div>
        <div className="flex items-center gap-2 mb-2">
          <div className="flex-1 h-1.5 rounded-full bg-bg-elevated overflow-hidden">
            <div className="h-full rounded-full" style={{
              width: `${sig.newsSentiment.score}%`,
              backgroundColor: sig.newsSentiment.score > 60 ? "#16C784" : sig.newsSentiment.score > 40 ? "#F5A524" : "#EA3943"
            }} />
          </div>
          <span className={`text-[10px] font-mono font-medium shrink-0 ${sig.newsSentiment.score > 60 ? "text-bull" : sig.newsSentiment.score > 40 ? "text-warn" : "text-bear"}`}>
            {sig.newsSentiment.score}%
          </span>
        </div>
        {sig.newsSentiment.headlines.map((h, i) => (
          <div key={i} className="text-[9px] text-text-3 py-0.5 border-b border-border/30 truncate">· {h}</div>
        ))}
      </div>

      {/* Macro + Risk */}
      <div>
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Macro Factors</div>
        <div className="flex flex-col gap-2 mb-4">
          {sig.macroFactors.map((m) => (
            <div key={m.name} className="flex items-start gap-2">
              <span className={`text-[9px] shrink-0 mt-0.5 ${m.positive ? "text-bull" : "text-bear"}`}>{m.positive ? "+" : "−"}</span>
              <div>
                <div className="text-[10px] font-medium text-text-1">{m.name}</div>
                <div className="text-[9px] text-text-3">{m.note}</div>
              </div>
            </div>
          ))}
        </div>

        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-1.5 font-semibold">Risk Factors</div>
        <div className="flex flex-col gap-1">
          {sig.riskFactors.map((r, i) => (
            <div key={i} className="flex items-start gap-1.5 text-[9px] text-text-2">
              <span className="text-warn shrink-0 mt-0.5">⚠</span>{r}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ─── Right detail drawer ──────────────────────────────────────────────────────

function DetailDrawer({ sig, onClose }: { sig: SignalRow; onClose: () => void }) {
  const sparkData = useMemo(() => spark(sig.price % 10, sig.direction), [sig.id]);
  const up = sig.direction === "LONG";

  return (
    <div className="w-72 shrink-0 border-l border-border bg-bg-primary flex flex-col overflow-hidden">
      {/* Header */}
      <div className="flex items-start justify-between p-4 border-b border-border">
        <div>
          <div className="flex items-center gap-1.5 mb-1">
            <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: catColor[sig.category] }} />
            <span className="text-[9px] uppercase tracking-widest font-medium" style={{ color: catColor[sig.category] }}>{sig.category}</span>
          </div>
          <div className="text-[14px] font-semibold text-text-1">{sig.symbol}</div>
          <div className="text-[10px] text-text-3">{sig.name}</div>
        </div>
        <button onClick={onClose} className="text-text-3 hover:text-text-1 transition-colors cursor-pointer text-lg leading-none">×</button>
      </div>

      <div className="flex-1 overflow-y-auto">
        {/* Price */}
        <div className="p-4 border-b border-border">
          <div className="text-[19px] font-mono font-semibold text-text-1">${fmtPrice(sig.price, sig.priceDecimals)}</div>
          <div className="flex items-center gap-2 mt-0.5">
            <span className={`text-[11px] font-mono ${sig.change24h >= 0 ? "text-bull" : "text-bear"}`}>
              {sig.change24h >= 0 ? "▲" : "▼"} {Math.abs(sig.change24h).toFixed(2)}%
            </span>
            <span className="text-[9px] text-text-3">24H</span>
          </div>
          <div className="mt-3 h-12">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData}>
                <defs>
                  <linearGradient id={`dsg-${sig.id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={up ? "#16C784" : "#EA3943"} stopOpacity={0.3} />
                    <stop offset="100%" stopColor={up ? "#16C784" : "#EA3943"} stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Area type="monotone" dataKey="v" stroke={up ? "#16C784" : "#EA3943"}
                  strokeWidth={1.5} fill={`url(#dsg-${sig.id})`} dot={false} isAnimationActive={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Signal summary */}
        <div className="p-4 border-b border-border"
          style={{ background: sig.direction === "LONG" ? "rgba(22,199,132,0.03)" : sig.direction === "SHORT" ? "rgba(234,57,67,0.03)" : "transparent" }}>
          <div className="flex items-center justify-between mb-3">
            <span className={`text-[13px] font-semibold ${sig.direction === "LONG" ? "text-bull" : sig.direction === "SHORT" ? "text-bear" : "text-neutral"}`}>
              {dirConfig[sig.direction].label}
            </span>
            <ScoreRing score={sig.score} size={40} />
          </div>
          <div className="mb-2">
            <div className="flex justify-between text-[9px] text-text-3 mb-1">
              <span>Probability</span><span className="font-mono">{sig.probability}%</span>
            </div>
            <ProbBar value={sig.probability} dir={sig.direction} />
          </div>
          <div className="grid grid-cols-3 gap-1.5 mt-3">
            {[
              { l: "Confidence", v: sig.confidence, c: sig.confidence === "HIGH" ? "text-bull" : sig.confidence === "MEDIUM" ? "text-warn" : "text-text-3" },
              { l: "Risk", v: sig.risk, c: riskConfig[sig.risk] },
              { l: "Timeframe", v: sig.timeframe, c: "text-blue" },
            ].map((f) => (
              <div key={f.l} className="bg-bg-elevated rounded-lg p-2 text-center border border-border/50">
                <div className="text-[7px] uppercase tracking-widest text-text-3 mb-0.5">{f.l}</div>
                <div className={`text-[10px] font-mono font-semibold ${f.c}`}>{f.v}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Levels */}
        <div className="p-4 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Signal Levels</div>
          {[
            { l: "Entry", v: sig.entry, c: "text-text-1" },
            { l: "Stop Loss", v: sig.stopLoss, c: "text-bear" },
            { l: "Target 1", v: sig.target1, c: "text-bull" },
            { l: "Target 2", v: sig.target2, c: "text-bull" },
          ].map((f) => (
            <div key={f.l} className="flex items-center justify-between py-1.5 border-b border-border/40">
              <span className="text-[10px] text-text-3">{f.l}</span>
              <span className={`text-[11px] font-mono font-semibold ${f.c}`}>${fmtPrice(f.v, sig.priceDecimals)}</span>
            </div>
          ))}
          <div className="mt-2.5 bg-bg-elevated rounded-lg p-2.5 border border-border/50">
            <div className="flex justify-between text-[10px] mb-1.5">
              <span className="text-text-3">Risk / Reward</span>
              <span className="font-mono font-semibold text-text-1">1 : {sig.rr.toFixed(1)}</span>
            </div>
            <div className="flex h-1.5 rounded-full overflow-hidden gap-px">
              <div className="bg-bear rounded-l-full" style={{ width: `${(1 / (1 + sig.rr)) * 100}%` }} />
              <div className="bg-bull rounded-r-full flex-1" />
            </div>
          </div>
        </div>

        {/* Model agreement */}
        <div className="p-4 border-b border-border">
          <div className="flex justify-between text-[9px] text-text-3 mb-1.5">
            <span className="uppercase tracking-widest font-semibold">Model Agreement</span>
            <span className="font-mono text-bull">{sig.modelAgreement}%</span>
          </div>
          <div className="h-1.5 rounded-full bg-bg-elevated overflow-hidden">
            <div className="h-full rounded-full bg-bull" style={{ width: `${sig.modelAgreement}%` }} />
          </div>
        </div>

        {/* Rationale */}
        <div className="p-4">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-blue text-[10px]">✦</span>
            <span className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">AI Rationale</span>
          </div>
          <p className="text-[11px] text-text-2 leading-relaxed">{sig.rationale}</p>
          <p className="text-[9px] text-text-3 italic mt-3">Probability-based forecast only. Not financial advice.</p>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

type CategoryFilter = "All" | Category;
type TFFilter = "All" | "15m" | "1H" | "4H" | "1D";
type DirFilter = "All" | Direction;
type ConfFilter = "All" | Confidence;

export default function Signals() {
  const [catFilter, setCatFilter] = useState<CategoryFilter>("All");
  const [tfFilter, setTfFilter] = useState<TFFilter>("All");
  const [dirFilter, setDirFilter] = useState<DirFilter>("All");
  const [confFilter, setConfFilter] = useState<ConfFilter>("All");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [sortCol, setSortCol] = useState<string>("score");
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = useMemo(() => {
    let rows = SIGNALS.filter((s) => {
      if (catFilter !== "All" && s.category !== catFilter) return false;
      if (tfFilter !== "All" && s.timeframe !== tfFilter) return false;
      if (dirFilter !== "All" && s.direction !== dirFilter) return false;
      if (confFilter !== "All" && s.confidence !== confFilter) return false;
      return true;
    });
    rows = [...rows].sort((a, b) => {
      const vals: Record<string, number> = {
        score: a.score - b.score,
        probability: a.probability - b.probability,
        risk: ["LOW", "MEDIUM", "HIGH"].indexOf(a.risk) - ["LOW", "MEDIUM", "HIGH"].indexOf(b.risk),
      };
      const diff = vals[sortCol] ?? 0;
      return sortAsc ? diff : -diff;
    });
    return rows;
  }, [catFilter, tfFilter, dirFilter, confFilter, sortCol, sortAsc]);

  const selected = SIGNALS.find((s) => s.id === selectedId) ?? null;

  function toggleSort(col: string) {
    if (sortCol === col) setSortAsc((p) => !p);
    else { setSortCol(col); setSortAsc(false); }
  }

  function SortTh({ col, label, className = "" }: { col: string; label: string; className?: string }) {
    const active = sortCol === col;
    return (
      <th className={`text-left py-2.5 px-3 text-[9px] uppercase tracking-widest font-semibold cursor-pointer select-none hover:text-text-2 transition-colors ${active ? "text-blue" : "text-text-3"} ${className}`}
        onClick={() => toggleSort(col)}>
        {label}{active ? (sortAsc ? " ↑" : " ↓") : ""}
      </th>
    );
  }

  const cats: CategoryFilter[] = ["All", "Crypto", "Forex", "Commodity", "Stock", "Index"];
  const tfs: TFFilter[] = ["All", "15m", "1H", "4H", "1D"];
  const dirs: DirFilter[] = ["All", "LONG", "SHORT", "NEUTRAL"];
  const confs: ConfFilter[] = ["All", "HIGH", "MEDIUM", "LOW"];

  function FilterChips<T extends string>({ label, options, active, onChange }: { label: string; options: T[]; active: T; onChange: (v: T) => void }) {
    return (
      <div className="flex items-center gap-1.5">
        <span className="text-[9px] uppercase tracking-widest text-text-3 font-medium shrink-0">{label}</span>
        <div className="flex gap-0.5 bg-bg-elevated rounded-lg p-0.5">
          {options.map((o) => (
            <button key={o} onClick={() => onChange(o)}
              className={`px-2.5 py-1 rounded-md text-[10px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                active === o ? "bg-bg-secondary text-text-1" : "text-text-3 hover:text-text-2"
              }`}>
              {o}
            </button>
          ))}
        </div>
      </div>
    );
  }

  // Summary counts
  const longCount = filtered.filter((s) => s.direction === "LONG").length;
  const shortCount = filtered.filter((s) => s.direction === "SHORT").length;
  const highConfCount = filtered.filter((s) => s.confidence === "HIGH").length;

  return (
    <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

        {/* ── Page header ── */}
        <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-[20px] font-semibold text-text-1 tracking-tight">AI Signals</h1>
              <p className="text-[12px] text-text-3 mt-0.5 max-w-lg">
                Probabilistic market signals generated from Aureon's multi-model intelligence engine.
                Outputs represent model probability estimates — not guaranteed outcomes.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px]">
              <div className="flex items-center gap-2 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
                <span className="text-text-2 font-mono">{SIGNALS.length} Active Signals</span>
              </div>
              <div className="flex gap-2">
                <span className="px-2.5 py-1.5 bg-bull/10 border border-bull/20 text-bull rounded-lg font-mono text-[11px]">
                  ▲ {longCount} Long
                </span>
                <span className="px-2.5 py-1.5 bg-bear/10 border border-bear/20 text-bear rounded-lg font-mono text-[11px]">
                  ▼ {shortCount} Short
                </span>
                <span className="px-2.5 py-1.5 bg-blue/10 border border-blue/20 text-blue rounded-lg font-mono text-[11px]">
                  ✦ {highConfCount} High conf.
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Filter bar ── */}
        <div className="shrink-0 flex items-center gap-4 px-6 py-3 border-b border-border bg-bg-primary overflow-x-auto">
          <FilterChips label="Market" options={cats} active={catFilter} onChange={setCatFilter} />
          <div className="h-4 w-px bg-border shrink-0" />
          <FilterChips label="Timeframe" options={tfs} active={tfFilter} onChange={setTfFilter} />
          <div className="h-4 w-px bg-border shrink-0" />
          <FilterChips label="Signal" options={dirs} active={dirFilter} onChange={setDirFilter} />
          <div className="h-4 w-px bg-border shrink-0" />
          <FilterChips label="Confidence" options={confs} active={confFilter} onChange={setConfFilter} />
          <div className="ml-auto text-[10px] text-text-3 shrink-0">{filtered.length} result{filtered.length !== 1 ? "s" : ""}</div>
        </div>

        {/* ── Table ── */}
        <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-bg-secondary z-10 border-b border-border">
              <tr>
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold w-8" />
                <SortTh col="symbol" label="Asset" />
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold">Price</th>
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold">Signal</th>
                <SortTh col="probability" label="Probability" />
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold">Confidence</th>
                <SortTh col="score" label="Score" />
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold">Trend</th>
                <SortTh col="risk" label="Risk" />
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold">Entry</th>
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold">Target</th>
                <th className="text-left py-2.5 px-3 text-[9px] uppercase tracking-widest text-text-3 font-semibold">Updated</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={12} className="text-center py-16 text-text-3 text-[12px]">No signals match the current filters</td>
                </tr>
              )}
              {filtered.map((sig) => {
                const isExpanded = expandedId === sig.id;
                const isSelected = selectedId === sig.id;
                const sparkData = spark(sig.price % 10, sig.direction);
                const up = sig.direction === "LONG";
                const dir = dirConfig[sig.direction];

                return (
                  <React.Fragment key={sig.id}>
                  <tr
                      className={`border-b border-border/60 transition-colors cursor-pointer ${isSelected ? "bg-blue/5" : "hover:bg-bg-elevated/60"}`}
                      onClick={() => setSelectedId(isSelected ? null : sig.id)}>

                      {/* Expand toggle */}
                      <td className="py-3 pl-4 pr-1">
                        <button
                          onClick={(e) => { e.stopPropagation(); setExpandedId(isExpanded ? null : sig.id); }}
                          className={`w-5 h-5 rounded flex items-center justify-center text-[10px] transition-all cursor-pointer border ${isExpanded ? "bg-blue/10 border-blue/30 text-blue" : "border-border text-text-3 hover:border-border hover:text-text-2"}`}>
                          {isExpanded ? "−" : "+"}
                        </button>
                      </td>

                      {/* Asset */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-[9px] font-bold text-white"
                            style={{ background: catColor[sig.category] + "30", border: `1px solid ${catColor[sig.category]}40`, color: catColor[sig.category] }}>
                            {sig.symbol.slice(0, 2)}
                          </div>
                          <div>
                            <div className="text-[12px] font-semibold text-text-1">{sig.symbol}</div>
                            <div className="text-[9px] text-text-3">{sig.name} · {sig.timeframe}</div>
                          </div>
                        </div>
                      </td>

                      {/* Price + sparkline */}
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2">
                          <div>
                            <div className="text-[12px] font-mono font-semibold text-text-1">${fmtPrice(sig.price, sig.priceDecimals)}</div>
                            <div className={`text-[9px] font-mono ${sig.change24h >= 0 ? "text-bull" : "text-bear"}`}>
                              {sig.change24h >= 0 ? "+" : ""}{sig.change24h.toFixed(2)}%
                            </div>
                          </div>
                          <div className="w-14 h-7 shrink-0">
                            <ResponsiveContainer width="100%" height="100%">
                              <AreaChart data={sparkData}>
                                <defs>
                                  <linearGradient id={`sg-${sig.id}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor={up ? "#16C784" : "#EA3943"} stopOpacity={0.3} />
                                    <stop offset="100%" stopColor={up ? "#16C784" : "#EA3943"} stopOpacity={0} />
                                  </linearGradient>
                                </defs>
                                <Area type="monotone" dataKey="v" stroke={up ? "#16C784" : "#EA3943"}
                                  strokeWidth={1.5} fill={`url(#sg-${sig.id})`} dot={false} isAnimationActive={false} />
                              </AreaChart>
                            </ResponsiveContainer>
                          </div>
                        </div>
                      </td>

                      {/* Signal */}
                      <td className="py-3 px-3">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[9px] font-mono font-semibold tracking-widest ${dir.cls}`}>
                          {dir.label}
                        </span>
                      </td>

                      {/* Probability */}
                      <td className="py-3 px-3 min-w-[100px]">
                        <ProbBar value={sig.probability} dir={sig.direction} />
                      </td>

                      {/* Confidence */}
                      <td className="py-3 px-3">
                        <span className={`text-[9px] font-mono font-semibold px-1.5 py-0.5 rounded ${confConfig[sig.confidence]}`}>
                          {sig.confidence}
                        </span>
                      </td>

                      {/* Score */}
                      <td className="py-3 px-3">
                        <ScoreRing score={sig.score} size={32} />
                      </td>

                      {/* Trend */}
                      <td className="py-3 px-3">
                        <span className={`text-[10px] font-medium ${sig.trend === "Bullish" ? "text-bull" : sig.trend === "Bearish" ? "text-bear" : "text-neutral"}`}>
                          {sig.trend === "Bullish" ? "▲ " : sig.trend === "Bearish" ? "▼ " : "◆ "}{sig.trend}
                        </span>
                      </td>

                      {/* Risk */}
                      <td className="py-3 px-3">
                        <span className={`text-[10px] font-mono font-semibold uppercase tracking-widest ${riskConfig[sig.risk]}`}>{sig.risk}</span>
                      </td>

                      {/* Entry */}
                      <td className="py-3 px-3">
                        <span className="text-[11px] font-mono text-text-2">${fmtPrice(sig.entry, sig.priceDecimals)}</span>
                      </td>

                      {/* Target */}
                      <td className="py-3 px-3">
                        <div className="text-[11px] font-mono text-bull">${fmtPrice(sig.target1, sig.priceDecimals)}</div>
                        <div className="text-[9px] font-mono text-text-3">R:R 1:{sig.rr.toFixed(1)}</div>
                      </td>

                      {/* Updated */}
                      <td className="py-3 px-3">
                        <span className="text-[10px] text-text-3">{sig.updated}</span>
                      </td>
                    </tr>

                    {/* Expanded row */}
                    {isExpanded && (
                      <tr className="border-b border-border">
                        <td colSpan={12} className="p-0">
                          <ExpandedRow sig={sig} />
                        </td>
                      </tr>
                    )}
                  </React.Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── Right drawer ── */}
      {selected && <DetailDrawer sig={selected} onClose={() => setSelectedId(null)} />}
    </div>
  );
}
