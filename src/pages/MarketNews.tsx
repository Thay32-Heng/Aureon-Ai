import React, { useState, useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Sentiment = "bullish" | "bearish" | "neutral";
type ImpactLevel = "high" | "medium" | "low";
type Category = "markets" | "macro" | "crypto" | "forex" | "stocks" | "commodities";

interface AffectedAsset {
  symbol: string;
  direction: "up" | "down" | "flat";
  note: string;
}

interface NewsItem {
  id: string;
  headline: string;
  source: string;
  author?: string;
  timestamp: string;
  minutesAgo: number;
  category: Category;
  sentiment: Sentiment;
  impact: ImpactLevel;
  aiSummary: string;
  whyItMatters: string;
  affectedAssets: AffectedAsset[];
  tags: string[];
  readTime: number;
  breaking?: boolean;
}

// ─── News data ────────────────────────────────────────────────────────────────

const NEWS: NewsItem[] = [
  {
    id: "n1",
    headline: "Fed Chair Powell Signals Rates Will Stay Higher for Longer After Surprise CPI Beat",
    source: "Reuters",
    author: "Howard Schneider",
    timestamp: "09:42 UTC",
    minutesAgo: 18,
    category: "macro",
    sentiment: "bearish",
    impact: "high",
    aiSummary: "Federal Reserve Chair Jerome Powell indicated at a press conference that interest rates will remain elevated for an extended period following this morning's stronger-than-expected CPI print of 3.4%. Powell emphasized the Fed's commitment to returning inflation to the 2% target and explicitly stated that a September rate cut is no longer the base case. He noted that two additional months of cooling inflation data would be required before the committee would consider easing.",
    whyItMatters: "The statement increases the probability of tighter monetary policy expectations, which may support the USD and pressure rate-sensitive assets including equities, gold, and long-duration bonds. The explicit removal of September from consideration is more hawkish than market consensus had expected, triggering an immediate repricing across asset classes.",
    affectedAssets: [
      { symbol: "USD", direction: "up", note: "Higher-for-longer supports dollar" },
      { symbol: "Gold", direction: "down", note: "Delayed cuts reduce gold appeal" },
      { symbol: "S&P 500", direction: "down", note: "Rate cut hopes diminished" },
      { symbol: "10Y Yield", direction: "up", note: "Yields rise on hawkish Fed" },
      { symbol: "BTC", direction: "down", note: "Risk-off, tighter liquidity" },
    ],
    tags: ["FOMC", "Fed", "Interest Rates", "CPI", "Powell"],
    readTime: 4,
    breaking: true,
  },
  {
    id: "n2",
    headline: "Bitcoin ETF Inflows Hit $520M in Single Day — Highest Since March Launch",
    source: "Bloomberg",
    author: "Olga Kharif",
    timestamp: "09:15 UTC",
    minutesAgo: 45,
    category: "crypto",
    sentiment: "bullish",
    impact: "high",
    aiSummary: "US spot Bitcoin ETFs recorded combined net inflows of $520 million on Tuesday, the highest single-day figure since the products launched in January. BlackRock's IBIT led with $290M in inflows, followed by Fidelity's FBTC at $140M. The inflow surge coincided with BTC breaking above the $112,000 level, suggesting that institutional demand is accelerating at higher price levels rather than abating.",
    whyItMatters: "Record ETF inflows signal accelerating institutional adoption. The $520M daily inflow represents approximately 4,600 BTC removed from liquid supply at current prices. Sustained inflows at this pace — combined with already-depleted exchange reserves — create a structural supply squeeze that historically precedes significant upward price moves.",
    affectedAssets: [
      { symbol: "BTC", direction: "up", note: "Direct demand driver, supply squeeze" },
      { symbol: "ETH", direction: "up", note: "Crypto risk appetite broadening" },
      { symbol: "COIN", direction: "up", note: "ETF volumes boost Coinbase revenue" },
      { symbol: "MSTR", direction: "up", note: "BTC proxy benefits from momentum" },
    ],
    tags: ["Bitcoin", "ETF", "BlackRock", "Institutional", "Inflows"],
    readTime: 3,
    breaking: true,
  },
  {
    id: "n3",
    headline: "ECB Rate Decision Preview: Markets Price 82% Probability of 25bp Cut Thursday",
    source: "Financial Times",
    author: "Martin Arnold",
    timestamp: "08:50 UTC",
    minutesAgo: 67,
    category: "forex",
    sentiment: "bearish",
    impact: "high",
    aiSummary: "Markets are pricing an 82% probability that the European Central Bank will cut its benchmark refinancing rate by 25 basis points to 3.75% at Thursday's policy meeting. The expected cut follows weaker-than-anticipated Eurozone GDP growth and declining core inflation. ECB President Christine Lagarde's recent communications have strongly signaled a rate cut, with the primary uncertainty now being the forward guidance for subsequent meetings.",
    whyItMatters: "A confirmed ECB rate cut while the Fed holds creates a meaningful policy divergence of 150bps between the two central banks. This differential is the primary structural driver for EUR/USD downside. The key for markets is not the cut itself — which is priced — but the tone of Lagarde's forward guidance, which will determine the pace of subsequent easing and the magnitude of the EUR/USD move.",
    affectedAssets: [
      { symbol: "EUR/USD", direction: "down", note: "ECB-Fed divergence widens" },
      { symbol: "DAX", direction: "up", note: "Lower rates boost equities" },
      { symbol: "Bunds", direction: "up", note: "Rate cut compresses yields" },
      { symbol: "GBP/EUR", direction: "up", note: "EUR weakness boosts cross" },
    ],
    tags: ["ECB", "EUR/USD", "Rate Cut", "Lagarde", "Eurozone"],
    readTime: 5,
  },
  {
    id: "n4",
    headline: "Gold Falls $32 After Hot CPI Print Slashes September Rate Cut Expectations",
    source: "Kitco News",
    timestamp: "08:38 UTC",
    minutesAgo: 79,
    category: "commodities",
    sentiment: "bearish",
    impact: "high",
    aiSummary: "Spot gold dropped $32 to $3,268/oz in the 30 minutes following this morning's hotter-than-expected US CPI release, as markets rapidly repriced Federal Reserve rate cut expectations. The CME FedWatch tool now shows September cut probability collapsed from 68% to 34%. Gold remains technically supported above the key $3,250 level but faces near-term headwinds as real yields spike and the dollar strengthens.",
    whyItMatters: "Gold's inverse relationship with real yields means that any sustained upward revision to rate expectations structurally pressures the metal. However, the sell-off may be contained by strong central bank demand (still running at 5-year highs) and geopolitical safe-haven flows, which provide a structural floor that was not present in previous rate cycles.",
    affectedAssets: [
      { symbol: "Gold", direction: "down", note: "Directly pressured by higher real yields" },
      { symbol: "Silver", direction: "down", note: "Industrial metal follows gold lower" },
      { symbol: "GDX", direction: "down", note: "Gold miners leveraged to spot price" },
      { symbol: "USD", direction: "up", note: "Inverse driver of gold weakness" },
    ],
    tags: ["Gold", "XAU", "CPI", "Real Yields", "Fed"],
    readTime: 3,
  },
  {
    id: "n5",
    headline: "NVIDIA Posts Record $36B Quarter, Beats Estimates by 8% — Stock Up 6% Pre-Market",
    source: "CNBC",
    author: "Kate Rooney",
    timestamp: "07:55 UTC",
    minutesAgo: 122,
    category: "stocks",
    sentiment: "bullish",
    impact: "high",
    aiSummary: "NVIDIA reported second-quarter revenue of $36.0 billion, surpassing analyst expectations of $33.3 billion by approximately 8%. Data Center segment revenue reached $30.8B, growing 154% year-over-year. CEO Jensen Huang guided Q3 revenue to $37.5B ± 2%, above the Street estimate of $35.8B. The company also announced an incremental $50B share buyback program. Gross margins of 75.1% exceeded the 74.5% consensus estimate.",
    whyItMatters: "NVIDIA's results confirm that enterprise AI infrastructure spending remains robust despite broader macroeconomic uncertainty. As the primary supplier of AI accelerator chips, NVIDIA's performance is a leading indicator of the health of the broader AI investment cycle. Strong guidance implies no slowdown in hyperscaler capex — a positive read-through for cloud infrastructure plays including MSFT Azure, Amazon AWS, and Google Cloud.",
    affectedAssets: [
      { symbol: "NVDA", direction: "up", note: "Direct: 8% beat + strong guidance" },
      { symbol: "AMD", direction: "up", note: "Rising AI tide, sector halo" },
      { symbol: "SMH", direction: "up", note: "Semiconductor ETF benefits" },
      { symbol: "QQQ", direction: "up", note: "NVDA is top QQQ holding" },
      { symbol: "MSFT", direction: "up", note: "Azure AI demand validation" },
    ],
    tags: ["NVDA", "Earnings", "AI", "Semiconductors", "Data Center"],
    readTime: 4,
  },
  {
    id: "n6",
    headline: "China Manufacturing PMI Falls to 49.4, Below the 50-Point Expansion Threshold",
    source: "Wall Street Journal",
    timestamp: "06:30 UTC",
    minutesAgo: 192,
    category: "macro",
    sentiment: "bearish",
    impact: "medium",
    aiSummary: "China's official National Bureau of Statistics Manufacturing PMI fell to 49.4 in August, below both the 50.0 expansion threshold and the 49.8 analyst consensus. This marks the fourth consecutive month of contraction in Chinese manufacturing activity. New export orders fell to 47.2, the weakest reading since January 2023, suggesting external demand for Chinese goods is weakening as global trade uncertainty persists.",
    whyItMatters: "China is the world's largest consumer of industrial metals and a primary driver of global commodity demand. A sustained sub-50 PMI reading typically correlates with declining copper, iron ore, and oil demand. The data also raises questions about the effectiveness of Beijing's recent stimulus measures and may prompt additional policy support, which could provide a medium-term floor for commodity prices.",
    affectedAssets: [
      { symbol: "Copper", direction: "down", note: "China is world's largest Cu consumer" },
      { symbol: "Iron Ore", direction: "down", note: "Steel demand proxy falls" },
      { symbol: "AUD/USD", direction: "down", note: "Australia's China trade exposure" },
      { symbol: "Oil", direction: "down", note: "Growth proxy weakens" },
    ],
    tags: ["China", "PMI", "Manufacturing", "Commodities", "EM"],
    readTime: 3,
  },
  {
    id: "n7",
    headline: "Bank of Japan Minutes Show Officials Debating Faster Pace of Rate Hikes",
    source: "Nikkei Asia",
    timestamp: "05:15 UTC",
    minutesAgo: 267,
    category: "forex",
    sentiment: "bullish",
    impact: "medium",
    aiSummary: "Bank of Japan meeting minutes released Tuesday revealed that multiple board members argued for a faster pace of interest rate normalization than the consensus view currently projects. Two officials explicitly discussed the possibility of a rate hike at the September meeting, citing sustained wage growth and above-target inflation. The current BoJ rate of 0.25% represents a 17-year high following the July 2024 hike.",
    whyItMatters: "A BoJ rate hike accelerates the unwinding of the yen carry trade — a structural position in which investors borrow cheaply in yen to fund investments in higher-yielding assets globally. A September BoJ rate hike combined with Fed on-hold would compress the US-Japan rate differential and trigger forced carry trade unwinds, which historically cause sharp USD/JPY moves and correlated spikes in global asset volatility.",
    affectedAssets: [
      { symbol: "JPY", direction: "up", note: "Rate hike expectations strengthen yen" },
      { symbol: "USD/JPY", direction: "down", note: "Carry trade unwind pressure" },
      { symbol: "Nikkei", direction: "down", note: "Stronger yen hurts exporters" },
      { symbol: "Gold", direction: "up", note: "Volatility supports safe havens" },
    ],
    tags: ["BoJ", "JPY", "USD/JPY", "Carry Trade", "Japan"],
    readTime: 4,
  },
  {
    id: "n8",
    headline: "Ethereum Staking Yield Rises to 4.8% as Network Activity Surges to 2024 Highs",
    source: "CoinDesk",
    timestamp: "04:10 UTC",
    minutesAgo: 331,
    category: "crypto",
    sentiment: "bullish",
    impact: "medium",
    aiSummary: "Ethereum network activity has surged to levels not seen since early 2024, driving staking yields to 4.8% annualized — the highest since the Shanghai upgrade. Daily active addresses rose to 520,000, up 34% from the 30-day average. Total transaction fees burned reached $8.2M in 24 hours, increasing ETH's net deflationary pressure. Layer-2 activity on Base, Arbitrum, and Optimism also hit record highs, suggesting the DeFi ecosystem is experiencing genuine demand growth.",
    whyItMatters: "Rising staking yields make ETH staking competitively attractive vs. traditional fixed income, especially as US Treasury yields face downward pressure in the medium term. Combined with deflationary fee burning, a high-activity environment creates a triple tailwind: yield return, supply reduction, and network value growth. This strengthens the ETH bull case and may attract further institutional capital rotation from BTC into ETH.",
    affectedAssets: [
      { symbol: "ETH", direction: "up", note: "Direct: yield + deflation + activity" },
      { symbol: "LDO", direction: "up", note: "Lido staking protocol benefits" },
      { symbol: "ARB", direction: "up", note: "L2 activity surge" },
      { symbol: "BTC", direction: "flat", note: "Rotation risk but limited" },
    ],
    tags: ["Ethereum", "Staking", "DeFi", "Layer-2", "ETH"],
    readTime: 3,
  },
  {
    id: "n9",
    headline: "US 10-Year Treasury Yield Spikes to 4.62% — Highest Level Since November 2023",
    source: "Bloomberg",
    timestamp: "09:05 UTC",
    minutesAgo: 55,
    category: "markets",
    sentiment: "bearish",
    impact: "high",
    aiSummary: "The US 10-Year Treasury yield surged 16 basis points to 4.62% following this morning's hot CPI print, reaching its highest level since November 2023. The move reflects a rapid repricing of Federal Reserve policy expectations. The 2-Year yield jumped to 5.02%, steepening the yield curve inversion. Real 10-Year yields (TIPS) now stand at 2.18% — the highest in two decades — materially increasing the opportunity cost of holding non-yielding assets.",
    whyItMatters: "Spiking real yields represent a tightening of financial conditions independent of Fed action. At 2.18% real yields, the hurdle rate for risk assets increases dramatically — every equity DCF model and crypto asset must now compete with a guaranteed 2.18% real return from Treasuries. Historically, real yields above 2% have been associated with multiple compression in equities and gold price weakness.",
    affectedAssets: [
      { symbol: "TLT", direction: "down", note: "Long bonds fall as yields spike" },
      { symbol: "Gold", direction: "down", note: "High real yields reduce gold appeal" },
      { symbol: "Stocks", direction: "down", note: "Higher discount rate = lower valuations" },
      { symbol: "USD", direction: "up", note: "Yield differential attracts flows" },
      { symbol: "BTC", direction: "down", note: "Risk-free rate competition" },
    ],
    tags: ["Treasuries", "Yields", "10Y", "Real Yields", "Fixed Income"],
    readTime: 4,
    breaking: true,
  },
  {
    id: "n10",
    headline: "Oil Steadies Near $82 as OPEC+ Signals Possible Output Cut Extension",
    source: "Reuters",
    timestamp: "06:00 UTC",
    minutesAgo: 222,
    category: "commodities",
    sentiment: "bullish",
    impact: "medium",
    aiSummary: "Crude oil prices stabilized around $82/barrel after Saudi Arabia and Russia indicated they are considering extending the existing 1Mb/d voluntary output reduction beyond the current September deadline. The OPEC+ Joint Ministerial Monitoring Committee meets next week. Sources within the group suggest an extension is the preferred option given concerns about demand weakness from China and the potential impact of elevated interest rates on global growth.",
    whyItMatters: "OPEC+ production discipline has been the primary bullish driver for oil in 2024–2026. An extension of cuts would tighten the supply-demand balance through Q4, providing a floor for oil prices and potential upside toward $85–88. This has direct implications for energy sector equities and inflation expectations — persistent oil above $80 complicates the Fed's path to 2% inflation.",
    affectedAssets: [
      { symbol: "WTI", direction: "up", note: "Supply cut supports floor price" },
      { symbol: "Brent", direction: "up", note: "Global benchmark follows WTI" },
      { symbol: "XOM", direction: "up", note: "Energy sector benefits" },
      { symbol: "XLE", direction: "up", note: "Energy ETF momentum" },
    ],
    tags: ["Oil", "OPEC+", "WTI", "Saudi Arabia", "Energy"],
    readTime: 3,
  },
  {
    id: "n11",
    headline: "Dollar Index (DXY) Surges 0.8% to 3-Month High After CPI Surprise",
    source: "Investing.com",
    timestamp: "08:45 UTC",
    minutesAgo: 72,
    category: "forex",
    sentiment: "bullish",
    impact: "high",
    aiSummary: "The US Dollar Index (DXY) surged 0.8% to 104.8 in early trading, reaching its strongest level since May, following the hotter-than-expected CPI release. EUR/USD fell 0.7% to 1.071, GBP/USD dropped 0.6% to 1.255, and USD/JPY rose 0.9% to 149.2. The broad-based dollar rally reflects a rapid unwinding of short-USD positioning that had built up in anticipation of September Fed rate cuts.",
    whyItMatters: "The DXY breaking above its 200-day moving average is a technically significant development that could attract further momentum buying. Dollar strength creates a global headwind: it tightens financial conditions for emerging market economies with dollar-denominated debt, pressures commodity prices (priced in USD), and reduces earnings from overseas operations for US multinationals.",
    affectedAssets: [
      { symbol: "DXY", direction: "up", note: "Hot CPI drives repricing" },
      { symbol: "EUR/USD", direction: "down", note: "1.071, below 200D MA" },
      { symbol: "EM FX", direction: "down", note: "Dollar strength hurts EM" },
      { symbol: "Gold", direction: "down", note: "Inverse USD correlation" },
    ],
    tags: ["DXY", "EUR/USD", "Forex", "Dollar", "FX"],
    readTime: 3,
  },
  {
    id: "n12",
    headline: "Solana Network Processes Record 65M Daily Transactions as Memecoin Activity Accelerates",
    source: "The Block",
    timestamp: "03:30 UTC",
    minutesAgo: 389,
    category: "crypto",
    sentiment: "bullish",
    impact: "low",
    aiSummary: "The Solana network processed a record 65 million transactions in a single day, driven by a surge in memecoin trading activity and DeFi protocol usage. Network fees generated over $4M in 24 hours. Validator rewards hit record levels as both staking yields and MEV opportunities expanded. The surge demonstrates Solana's capacity to handle high-throughput retail activity without significant congestion.",
    whyItMatters: "High transaction volumes validate Solana's technical infrastructure and attract developer attention. However, the concentration of activity in memecoins rather than productive DeFi applications raises questions about the sustainability and quality of the demand. Short-term bullish for SOL price momentum, but structural concerns about network use case quality remain.",
    affectedAssets: [
      { symbol: "SOL", direction: "up", note: "Network activity drives fee burn" },
      { symbol: "JUP", direction: "up", note: "Jupiter DEX volume benefits" },
      { symbol: "BONK", direction: "up", note: "Memecoin activity surge" },
    ],
    tags: ["Solana", "SOL", "DeFi", "NFT", "Network"],
    readTime: 2,
  },
];

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES: { key: Category | "all"; label: string }[] = [
  { key: "all",         label: "All" },
  { key: "markets",     label: "Markets" },
  { key: "macro",       label: "Macro" },
  { key: "crypto",      label: "Crypto" },
  { key: "forex",       label: "Forex" },
  { key: "stocks",      label: "Stocks" },
  { key: "commodities", label: "Commodities" },
];

const sentimentCfg: Record<Sentiment, { text: string; bg: string; border: string; label: string; icon: string }> = {
  bullish: { text: "#16C784", bg: "rgba(22,199,132,0.1)",  border: "rgba(22,199,132,0.2)",  label: "Bullish",  icon: "▲" },
  bearish: { text: "#EA3943", bg: "rgba(234,57,67,0.1)",   border: "rgba(234,57,67,0.2)",   label: "Bearish",  icon: "▼" },
  neutral: { text: "#8B98A9", bg: "rgba(139,152,169,0.08)", border: "rgba(139,152,169,0.2)", label: "Neutral",  icon: "◆" },
};

const impactCfg: Record<ImpactLevel, { text: string; bg: string; border: string; label: string }> = {
  high:   { text: "#EA3943", bg: "rgba(234,57,67,0.1)",   border: "rgba(234,57,67,0.2)",   label: "High" },
  medium: { text: "#F5A524", bg: "rgba(245,165,36,0.1)",  border: "rgba(245,165,36,0.2)",  label: "Medium" },
  low:    { text: "#4B5A6B", bg: "rgba(75,90,107,0.1)",   border: "rgba(75,90,107,0.2)",   label: "Low" },
};

const catColors: Record<Category, string> = {
  markets:     "#5B8CFF",
  macro:       "#F5A524",
  crypto:      "#A855F7",
  forex:       "#22D3EE",
  stocks:      "#16C784",
  commodities: "#F97316",
};

const dirArrow = { up: "▲", down: "▼", flat: "◆" };
const dirColor = { up: "#16C784", down: "#EA3943", flat: "#8B98A9" };

// ─── Market Impact Sidebar ─────────────────────────────────────────────────────

function MarketImpactPanel({ items }: { items: NewsItem[] }) {
  // Aggregate asset impacts from visible news
  const assetMap = useMemo(() => {
    const map: Record<string, { up: number; down: number; flat: number; notes: string[] }> = {};
    items.forEach((item) => {
      item.affectedAssets.forEach((a) => {
        if (!map[a.symbol]) map[a.symbol] = { up: 0, down: 0, flat: 0, notes: [] };
        map[a.symbol][a.direction]++;
        if (map[a.symbol].notes.length < 2) map[a.symbol].notes.push(a.note);
      });
    });
    return Object.entries(map)
      .map(([symbol, data]) => {
        const total = data.up + data.down + data.flat;
        const net = (data.up - data.down) / total;
        const direction: "up" | "down" | "flat" = data.up > data.down ? "up" : data.down > data.up ? "down" : "flat";
        return { symbol, direction, net, mentions: total, notes: data.notes };
      })
      .sort((a, b) => b.mentions - a.mentions)
      .slice(0, 10);
  }, [items]);

  const highImpact = items.filter((i) => i.impact === "high");
  const breaking = items.filter((i) => i.breaking);

  return (
    <div className="w-72 shrink-0 border-l border-border bg-bg-primary flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-0.5 font-semibold">Market Impact</div>
        <div className="text-[11px] text-text-2">Aggregated asset signals from current news</div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">

        {/* Breaking alerts */}
        {breaking.length > 0 && (
          <div>
            <div className="flex items-center gap-1.5 mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-bear animate-pulse" />
              <div className="text-[9px] uppercase tracking-widest text-bear font-semibold">Breaking</div>
            </div>
            <div className="flex flex-col gap-1.5">
              {breaking.slice(0, 3).map((item) => (
                <div key={item.id} className="p-2.5 rounded-lg border border-bear/20 bg-bear/5">
                  <p className="text-[10px] text-text-1 leading-snug font-medium line-clamp-2">{item.headline}</p>
                  <div className="text-[9px] text-bear font-mono mt-1">{item.source} · {item.timestamp}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Asset impact table */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2.5 font-semibold">Asset Signals</div>
          <div className="flex flex-col gap-0 divide-y divide-border/50">
            {assetMap.map((a) => {
              const bullPct = Math.round(((a.net + 1) / 2) * 100);
              return (
                <div key={a.symbol} className="py-2.5">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-[11px] font-mono font-semibold text-text-1">{a.symbol}</span>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[10px]" style={{ color: dirColor[a.direction] }}>{dirArrow[a.direction]}</span>
                      <span className="text-[10px] font-semibold" style={{ color: dirColor[a.direction] }}>
                        {a.direction === "up" ? "Bullish" : a.direction === "down" ? "Bearish" : "Neutral"}
                      </span>
                      <span className="text-[9px] text-text-3 font-mono">({a.mentions})</span>
                    </div>
                  </div>
                  {/* Signal bar */}
                  <div className="h-1 rounded-full bg-bg-elevated overflow-hidden">
                    <div className="h-full rounded-full" style={{
                      width: `${bullPct}%`,
                      background: a.direction === "up" ? "#16C784" : a.direction === "down" ? "#EA3943" : "#8B98A9",
                    }} />
                  </div>
                  {a.notes[0] && (
                    <p className="text-[9px] text-text-3 mt-1 leading-snug">{a.notes[0]}</p>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Sentiment breakdown */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2.5 font-semibold">News Sentiment Mix</div>
          {(["bullish", "bearish", "neutral"] as Sentiment[]).map((s) => {
            const count = items.filter((i) => i.sentiment === s).length;
            const pct = items.length ? Math.round((count / items.length) * 100) : 0;
            const cfg = sentimentCfg[s];
            return (
              <div key={s} className="flex items-center gap-2 mb-2">
                <span className="text-[9px] font-medium w-12 shrink-0" style={{ color: cfg.text }}>{cfg.label}</span>
                <div className="flex-1 h-1.5 rounded-full bg-bg-elevated overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, backgroundColor: cfg.text }} />
                </div>
                <span className="text-[9px] font-mono text-text-3 w-8 text-right">{pct}%</span>
              </div>
            );
          })}
        </div>

        {/* High impact count */}
        <div className="bg-bg-elevated rounded-xl border border-border p-3">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-medium">Session Summary</div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div>
              <div className="text-[15px] font-mono font-semibold text-bear">{highImpact.length}</div>
              <div className="text-[8px] text-text-3 uppercase tracking-wide mt-0.5">High</div>
            </div>
            <div>
              <div className="text-[15px] font-mono font-semibold text-text-1">{items.length}</div>
              <div className="text-[8px] text-text-3 uppercase tracking-wide mt-0.5">Stories</div>
            </div>
            <div>
              <div className="text-[15px] font-mono font-semibold text-bull">
                {items.filter((i) => i.sentiment === "bullish").length}
              </div>
              <div className="text-[8px] text-text-3 uppercase tracking-wide mt-0.5">Bullish</div>
            </div>
          </div>
        </div>

        {/* Sources active */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Sources Active</div>
          <div className="flex flex-wrap gap-1.5">
            {Array.from(new Set(items.map((i) => i.source))).slice(0, 8).map((s) => (
              <span key={s} className="text-[9px] px-2 py-1 rounded-lg bg-bg-elevated border border-border text-text-3 font-mono">{s}</span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── News Card ─────────────────────────────────────────────────────────────────

function NewsCard({ item, saved, onToggleSave, expanded, onToggle }: {
  item: NewsItem;
  saved: boolean;
  onToggleSave: () => void;
  expanded: boolean;
  onToggle: () => void;
}) {
  const s = sentimentCfg[item.sentiment];
  const imp = impactCfg[item.impact];
  const catColor = catColors[item.category];

  return (
    <div
      className="rounded-xl border transition-all cursor-pointer"
      style={{
        background: expanded ? "rgba(91,140,255,0.03)" : "transparent",
        borderColor: expanded ? "rgba(91,140,255,0.25)" : "rgba(255,255,255,0.06)",
      }}
    >
      {/* Main row */}
      <div className="p-4" onClick={onToggle}>
        <div className="flex items-start gap-3">
          {/* Left impact bar */}
          <div className="w-1 self-stretch rounded-full shrink-0 mt-1" style={{ backgroundColor: imp.text, opacity: item.impact === "low" ? 0.4 : 0.85 }} />

          <div className="flex-1 min-w-0">
            {/* Meta row */}
            <div className="flex items-center gap-2 mb-2 flex-wrap">
              {item.breaking && (
                <span className="text-[8px] px-1.5 py-0.5 rounded font-semibold tracking-widest uppercase animate-pulse" style={{ background: "rgba(234,57,67,0.15)", color: "#EA3943", border: "1px solid rgba(234,57,67,0.3)" }}>Breaking</span>
              )}
              <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: catColor }}>{item.category}</span>
              <span className="text-text-3 text-[9px]">·</span>
              <span className="text-[9px] font-mono text-text-3">{item.source}</span>
              {item.author && <><span className="text-text-3 text-[9px]">·</span><span className="text-[9px] text-text-3">{item.author}</span></>}
              <span className="text-text-3 text-[9px]">·</span>
              <span className="text-[9px] text-text-3 font-mono">{item.minutesAgo < 60 ? `${item.minutesAgo}m ago` : `${Math.floor(item.minutesAgo / 60)}h ${item.minutesAgo % 60}m ago`}</span>
            </div>

            {/* Headline */}
            <h3 className="text-[13px] font-semibold text-text-1 leading-snug mb-2.5">{item.headline}</h3>

            {/* AI Summary preview */}
            <p className="text-[11px] text-text-2 leading-relaxed line-clamp-2 mb-3">{item.aiSummary}</p>

            {/* Tags + badges */}
            <div className="flex items-center gap-2 flex-wrap">
              {/* Sentiment */}
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border" style={{ background: s.bg, borderColor: s.border }}>
                <span className="text-[9px]" style={{ color: s.text }}>{s.icon}</span>
                <span className="text-[9px] font-semibold" style={{ color: s.text }}>{s.label}</span>
              </div>
              {/* Impact */}
              <div className="flex items-center gap-1 px-2 py-1 rounded-lg border" style={{ background: imp.bg, borderColor: imp.border }}>
                <span className="text-[9px] font-semibold" style={{ color: imp.text }}>{imp.label} Impact</span>
              </div>
              {/* Affected assets */}
              {item.affectedAssets.slice(0, 3).map((a) => (
                <span key={a.symbol} className="flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-bg-elevated border border-border">
                  <span style={{ color: dirColor[a.direction] }}>{dirArrow[a.direction]}</span>
                  <span className="font-mono text-text-2">{a.symbol}</span>
                </span>
              ))}
              {item.affectedAssets.length > 3 && (
                <span className="text-[9px] text-text-3">+{item.affectedAssets.length - 3}</span>
              )}
              <div className="flex-1" />
              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                <span className="text-[9px] text-text-3 font-mono">{item.readTime}m read</span>
                <button
                  onClick={onToggleSave}
                  className="ml-1 p-1.5 rounded-lg hover:bg-bg-elevated transition-colors cursor-pointer"
                  title={saved ? "Unsave" : "Save"}
                >
                  <span className="text-[11px]" style={{ color: saved ? "#5B8CFF" : "#4B5A6B" }}>{saved ? "★" : "☆"}</span>
                </button>
                <button className="p-1.5 rounded-lg hover:bg-bg-elevated transition-colors cursor-pointer text-text-3 hover:text-text-2 text-[11px]">↗</button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Expanded content */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-border/50 pt-4" onClick={(e) => e.stopPropagation()}>
          <div className="grid grid-cols-2 gap-4">
            {/* Full AI Summary */}
            <div className="col-span-2">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="text-[10px]">✦</span>
                <span className="text-[9px] uppercase tracking-widest font-semibold text-blue">AI Summary</span>
              </div>
              <p className="text-[11px] text-text-2 leading-relaxed">{item.aiSummary}</p>
            </div>

            {/* Why it matters */}
            <div className="col-span-2 bg-bg-elevated rounded-xl border border-border p-3">
              <div className="text-[9px] uppercase tracking-widest text-warn font-semibold mb-1.5">Why it matters</div>
              <p className="text-[11px] text-text-2 leading-relaxed">{item.whyItMatters}</p>
            </div>

            {/* Affected assets */}
            <div>
              <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2">Affected Markets</div>
              <div className="flex flex-col gap-1.5">
                {item.affectedAssets.map((a) => (
                  <div key={a.symbol} className="flex items-start gap-2">
                    <span className="font-mono text-[10px] font-semibold w-12 shrink-0 mt-0.5" style={{ color: dirColor[a.direction] }}>
                      {dirArrow[a.direction]} {a.symbol}
                    </span>
                    <span className="text-[10px] text-text-3 leading-snug">{a.note}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div>
              <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2">Tags</div>
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((t) => (
                  <span key={t} className="text-[9px] px-2 py-1 rounded-lg bg-bg-secondary border border-border/50 text-text-3 font-mono">{t}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MarketNews() {
  const [activeCategory, setActiveCategory] = useState<Category | "all">("all");
  const [activeSentiment, setActiveSentiment] = useState<Sentiment | "all">("all");
  const [activeImpact, setActiveImpact] = useState<ImpactLevel | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set(["n2", "n5"]));
  const [expandedId, setExpandedId] = useState<string | null>("n1");
  const [showSavedOnly, setShowSavedOnly] = useState(false);

  const filtered = useMemo(() => {
    return NEWS.filter((item) => {
      if (activeCategory !== "all" && item.category !== activeCategory) return false;
      if (activeSentiment !== "all" && item.sentiment !== activeSentiment) return false;
      if (activeImpact !== "all" && item.impact !== activeImpact) return false;
      if (showSavedOnly && !savedIds.has(item.id)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        if (!item.headline.toLowerCase().includes(q) &&
            !item.aiSummary.toLowerCase().includes(q) &&
            !item.tags.some((t) => t.toLowerCase().includes(q)) &&
            !item.source.toLowerCase().includes(q)) return false;
      }
      return true;
    }).sort((a, b) => {
      const impOrd = { high: 0, medium: 1, low: 2 };
      if (a.breaking && !b.breaking) return -1;
      if (!a.breaking && b.breaking) return 1;
      if (impOrd[a.impact] !== impOrd[b.impact]) return impOrd[a.impact] - impOrd[b.impact];
      return a.minutesAgo - b.minutesAgo;
    });
  }, [activeCategory, activeSentiment, activeImpact, searchQuery, showSavedOnly, savedIds]);

  function toggleSave(id: string) {
    setSavedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  return (
    <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

        {/* ── Header ── */}
        <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">Market Intelligence</h1>
              <p className="text-[12px] text-text-3 mt-0.5">AI-filtered financial news and market impact.</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {/* Search */}
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-3 text-[11px]">⌕</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search news, tags, sources..."
                  className="bg-bg-elevated border border-border rounded-lg pl-8 pr-3 py-2 text-[11px] text-text-1 placeholder:text-text-3 outline-none focus:border-blue/40 transition-colors w-56 font-mono"
                />
              </div>
              {/* Saved toggle */}
              <button
                onClick={() => setShowSavedOnly(!showSavedOnly)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg border text-[11px] font-medium transition-all cursor-pointer"
                style={showSavedOnly
                  ? { background: "rgba(91,140,255,0.12)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                  : { background: "transparent", borderColor: "rgba(255,255,255,0.08)", color: "#8B98A9" }}
              >
                <span>{showSavedOnly ? "★" : "☆"}</span>
                <span>Saved {savedIds.size > 0 ? `(${savedIds.size})` : ""}</span>
              </button>
              {/* Live indicator */}
              <div className="flex items-center gap-1.5 px-3 py-2 bg-bg-elevated border border-border rounded-lg text-[11px]">
                <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
                <span className="text-text-2 font-mono">Live · {NEWS.length} stories</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Filter bar ── */}
        <div className="shrink-0 px-6 py-3 border-b border-border bg-bg-primary flex items-center gap-4 flex-wrap">
          {/* Category pills */}
          <div className="flex gap-1">
            {CATEGORIES.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => setActiveCategory(key)}
                className="px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer"
                style={activeCategory === key
                  ? { background: key === "all" ? "rgba(91,140,255,0.2)" : catColors[key as Category] + "20", color: key === "all" ? "#5B8CFF" : catColors[key as Category], border: `1px solid ${key === "all" ? "rgba(91,140,255,0.3)" : catColors[key as Category] + "40"}` }
                  : { background: "transparent", color: "#8B98A9", border: "1px solid transparent" }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="w-px h-5 bg-border" />

          {/* Sentiment filter */}
          <div className="flex items-center gap-1 text-[11px]">
            <span className="text-text-3 text-[9px] uppercase tracking-widest font-medium">Sentiment</span>
            <div className="flex gap-0.5 bg-bg-elevated border border-border rounded-lg p-0.5 ml-1">
              {(["all", "bullish", "bearish", "neutral"] as const).map((s) => {
                const cfg = s !== "all" ? sentimentCfg[s] : null;
                return (
                  <button key={s} onClick={() => setActiveSentiment(s)}
                    className="px-2.5 py-1 rounded-md text-[10px] font-medium transition-all cursor-pointer capitalize"
                    style={activeSentiment === s ? { background: cfg ? cfg.bg : "rgba(91,140,255,0.15)", color: cfg ? cfg.text : "#5B8CFF" } : { color: "#8B98A9" }}>
                    {s === "all" ? "All" : sentimentCfg[s].label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Impact filter */}
          <div className="flex items-center gap-1 text-[11px]">
            <span className="text-text-3 text-[9px] uppercase tracking-widest font-medium">Impact</span>
            <div className="flex gap-0.5 bg-bg-elevated border border-border rounded-lg p-0.5 ml-1">
              {(["all", "high", "medium", "low"] as const).map((imp) => {
                const cfg = imp !== "all" ? impactCfg[imp] : null;
                return (
                  <button key={imp} onClick={() => setActiveImpact(imp)}
                    className="px-2.5 py-1 rounded-md text-[10px] font-medium transition-all cursor-pointer capitalize"
                    style={activeImpact === imp ? { background: cfg ? cfg.bg : "rgba(91,140,255,0.15)", color: cfg ? cfg.text : "#5B8CFF" } : { color: "#8B98A9" }}>
                    {imp === "all" ? "All" : impactCfg[imp].label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1" />
          <span className="text-[10px] text-text-3 font-mono shrink-0">{filtered.length} of {NEWS.length} stories</span>
        </div>

        {/* ── News feed ── */}
        <div className="flex-1 overflow-y-auto px-6 py-4 flex flex-col gap-3" style={{ minHeight: 0 }}>
          {filtered.length === 0 ? (
            <div className="flex-1 flex items-center justify-center">
              <div className="text-center">
                <div className="text-2xl mb-3 opacity-30">≡</div>
                <p className="text-[13px] text-text-3">No stories match your filters.</p>
                <button onClick={() => { setActiveCategory("all"); setActiveSentiment("all"); setActiveImpact("all"); setSearchQuery(""); setShowSavedOnly(false); }}
                  className="mt-3 text-[11px] text-blue hover:underline cursor-pointer">Clear filters</button>
              </div>
            </div>
          ) : (
            filtered.map((item) => (
              <NewsCard
                key={item.id}
                item={item}
                saved={savedIds.has(item.id)}
                onToggleSave={() => toggleSave(item.id)}
                expanded={expandedId === item.id}
                onToggle={() => setExpandedId(expandedId === item.id ? null : item.id)}
              />
            ))
          )}
        </div>
      </div>

      {/* ── Right sidebar ── */}
      <MarketImpactPanel items={filtered} />
    </div>
  );
}
