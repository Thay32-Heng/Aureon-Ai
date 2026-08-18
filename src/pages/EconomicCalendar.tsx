import React, { useState, useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Impact = "high" | "medium" | "low";
type Surprise = "beat" | "miss" | "inline" | null;

interface AssetImpact {
  asset: string;
  direction: "bullish" | "bearish" | "neutral";
  note?: string;
}

interface HistoricalRelease {
  date: string;
  actual: string;
  forecast: string;
  surprise: Surprise;
}

interface CalendarEvent {
  id: string;
  time: string;
  country: string;
  flag: string;
  event: string;
  category: string;
  previous: string;
  forecast: string;
  actual: string | null;
  surprise: string | null;
  surpriseType: Surprise;
  impact: Impact;
  affectedAssets: string[];
  aiImpact: AssetImpact[];
  description: string;
  historicalImportance: string;
  currentPositioning: string;
  aureonInterpretation: string;
  historicalReleases: HistoricalRelease[];
  historicalReaction: { asset: string; reaction: string; direction: "up" | "down" | "flat" }[];
  day: "today" | "tomorrow" | "week";
}

// ─── Data ─────────────────────────────────────────────────────────────────────

const EVENTS: CalendarEvent[] = [
  {
    id: "cpi-aug",
    time: "08:30",
    country: "US",
    flag: "🇺🇸",
    event: "Consumer Price Index (CPI) YoY",
    category: "Inflation",
    previous: "3.1%",
    forecast: "3.0%",
    actual: "3.4%",
    surprise: "+0.4%",
    surpriseType: "miss",
    impact: "high",
    affectedAssets: ["USD", "Gold", "Stocks", "BTC", "Bonds"],
    aiImpact: [
      { asset: "USD", direction: "bullish", note: "Hot print supports Fed hawkishness" },
      { asset: "Gold", direction: "bearish", note: "Higher rates reduce gold appeal" },
      { asset: "Stocks", direction: "bearish", note: "Rate cut hopes diminished" },
      { asset: "BTC", direction: "bearish", note: "Risk-off pressure from tighter policy" },
      { asset: "Bonds", direction: "bearish", note: "Yields rise on hot inflation" },
    ],
    description: "The Consumer Price Index measures the change in prices paid by consumers for a basket of goods and services. It is the most widely followed inflation indicator and the Fed's primary input when setting interest rate policy.",
    historicalImportance: "CPI is the single most market-moving US data release. Deviations from consensus even as small as 0.1% frequently trigger 1–3% moves in equities and 0.5–1% moves in the dollar. The Fed's 2% target makes this report a direct read on the pace and timing of future rate decisions.",
    currentPositioning: "Markets had priced a 68% probability of a September rate cut ahead of this release. The 0.4% upside surprise has collapsed cut expectations — CME FedWatch now shows September cut probability at 34%, down from 68%. Dollar longs and equity shorts are the dominant positioning shifts.",
    aureonInterpretation: "The 3.4% print vs. 3.0% forecast is a significant hawkish surprise. The shelter component remains sticky at 5.2% and core services ex-shelter is re-accelerating at 4.1%. This data does not support near-term Fed easing. Aureon model updates: USD bullish probability +12%, gold bearish -8%, BTC bearish -9%. Expect 2–5 sessions of repricing as markets digest the implications.",
    historicalReleases: [
      { date: "Jul 2026", actual: "3.1%", forecast: "3.2%", surprise: "beat" },
      { date: "Jun 2026", actual: "3.3%", forecast: "3.1%", surprise: "miss" },
      { date: "May 2026", actual: "3.5%", forecast: "3.4%", surprise: "miss" },
      { date: "Apr 2026", actual: "3.6%", forecast: "3.5%", surprise: "miss" },
      { date: "Mar 2026", actual: "3.4%", forecast: "3.6%", surprise: "beat" },
      { date: "Feb 2026", actual: "3.2%", forecast: "3.3%", surprise: "beat" },
    ],
    historicalReaction: [
      { asset: "DXY", reaction: "+0.6%", direction: "up" },
      { asset: "Gold", reaction: "−$28", direction: "down" },
      { asset: "S&P 500", reaction: "−1.4%", direction: "down" },
      { asset: "BTC", reaction: "−3.2%", direction: "down" },
      { asset: "10Y Yield", reaction: "+12bps", direction: "up" },
    ],
    day: "today",
  },
  {
    id: "fomc-aug",
    time: "14:00",
    country: "US",
    flag: "🇺🇸",
    event: "FOMC Rate Decision & Statement",
    category: "Central Bank",
    previous: "5.25–5.50%",
    forecast: "5.25–5.50%",
    actual: null,
    surprise: null,
    surpriseType: null,
    impact: "high",
    affectedAssets: ["USD", "Gold", "Stocks", "BTC", "All Markets"],
    aiImpact: [
      { asset: "USD", direction: "bullish", note: "Hold + hawkish tone strengthens USD" },
      { asset: "Gold", direction: "bearish", note: "Delayed cuts weigh on gold" },
      { asset: "Stocks", direction: "neutral", note: "Hold expected; tone is the key" },
      { asset: "BTC", direction: "neutral", note: "Press conference tone will drive move" },
    ],
    description: "The Federal Open Market Committee announces its benchmark interest rate decision, accompanied by a formal policy statement and a press conference with Chair Powell. This is the most influential single event in global financial markets.",
    historicalImportance: "FOMC decisions move every major asset class. The statement language and Powell's press conference tone often matter more than the rate decision itself — markets will be scrutinizing every word for signals about the pace and timing of future rate cuts given the hot CPI print earlier today.",
    currentPositioning: "With this morning's CPI miss, the market has significantly de-priced a September cut. Attention now shifts to whether the Fed signals any concern about the re-acceleration of inflation, or whether they maintain their data-dependent stance without explicitly closing the door to 2026 cuts.",
    aureonInterpretation: "Given this morning's CPI upside surprise, Aureon expects the FOMC to hold rates and adopt a more hawkish tone in the statement. The primary market-moving variable will be Powell's press conference. A hawkish hold (closing the door to near-term cuts) would further pressure equities and gold. A neutral hold (maintaining optionality) would provide partial relief to risk assets.",
    historicalReleases: [
      { date: "Jun 2026", actual: "5.25%", forecast: "5.25%", surprise: "inline" },
      { date: "May 2026", actual: "5.25%", forecast: "5.25%", surprise: "inline" },
      { date: "Mar 2026", actual: "5.25%", forecast: "5.25%", surprise: "inline" },
      { date: "Jan 2026", actual: "5.25%", forecast: "5.00%", surprise: "miss" },
      { date: "Dec 2025", actual: "5.25%", forecast: "5.25%", surprise: "inline" },
    ],
    historicalReaction: [
      { asset: "DXY", reaction: "±0.8%", direction: "flat" },
      { asset: "Gold", reaction: "±$30", direction: "flat" },
      { asset: "S&P 500", reaction: "±1.8%", direction: "flat" },
      { asset: "BTC", reaction: "±4.5%", direction: "flat" },
      { asset: "10Y Yield", reaction: "±15bps", direction: "flat" },
    ],
    day: "today",
  },
  {
    id: "ppi-aug",
    time: "08:30",
    country: "US",
    flag: "🇺🇸",
    event: "Producer Price Index (PPI) MoM",
    category: "Inflation",
    previous: "0.1%",
    forecast: "0.2%",
    actual: "0.3%",
    surprise: "+0.1%",
    surpriseType: "miss",
    impact: "medium",
    affectedAssets: ["USD", "Gold", "Stocks"],
    aiImpact: [
      { asset: "USD", direction: "bullish", note: "Supports Fed hold narrative" },
      { asset: "Gold", direction: "bearish", note: "Pipeline inflation pressures" },
      { asset: "Stocks", direction: "bearish", note: "Margin compression risk" },
    ],
    description: "PPI measures the average change in selling prices received by domestic producers for their output. It is a leading indicator of consumer inflation as producer costs eventually pass through to consumers.",
    historicalImportance: "PPI is the leading edge of the inflation pipeline. A sustained upside in PPI typically translates into CPI pressure 1–3 months later, making it an important forward indicator for Fed policy.",
    currentPositioning: "Combined with this morning's hot CPI, a high PPI print would further cement the narrative that inflation re-acceleration is supply-side driven and persistent — the most hawkish possible read.",
    aureonInterpretation: "The PPI miss compounds the CPI upside surprise. Pipeline inflation is clearly re-accelerating. This data materially reduces the probability of any Fed rate cut in 2026, shifting Aureon's baseline scenario from 'one cut by December' to 'on hold through year-end' (probability increased from 38% to 61%).",
    historicalReleases: [
      { date: "Jul 2026", actual: "0.1%", forecast: "0.1%", surprise: "inline" },
      { date: "Jun 2026", actual: "0.2%", forecast: "0.3%", surprise: "beat" },
      { date: "May 2026", actual: "0.4%", forecast: "0.2%", surprise: "miss" },
      { date: "Apr 2026", actual: "0.3%", forecast: "0.2%", surprise: "miss" },
    ],
    historicalReaction: [
      { asset: "DXY", reaction: "+0.3%", direction: "up" },
      { asset: "Gold", reaction: "−$12", direction: "down" },
      { asset: "S&P 500", reaction: "−0.6%", direction: "down" },
    ],
    day: "today",
  },
  {
    id: "initial-claims",
    time: "08:30",
    country: "US",
    flag: "🇺🇸",
    event: "Initial Jobless Claims",
    category: "Labor Market",
    previous: "219K",
    forecast: "222K",
    actual: "218K",
    surprise: "−4K",
    surpriseType: "beat",
    impact: "medium",
    affectedAssets: ["USD", "Stocks"],
    aiImpact: [
      { asset: "USD", direction: "bullish", note: "Strong labor market supports USD" },
      { asset: "Stocks", direction: "neutral", note: "Good news is bad news in this environment" },
    ],
    description: "Weekly jobless claims measure the number of individuals filing for unemployment insurance for the first time. It is the most timely labor market indicator, released every Thursday.",
    historicalImportance: "Claims below 250K signal a healthy labor market. Sustained readings above 300K historically precede recessions. In a rate-sensitive environment, a strong labor market reduces the urgency for Fed cuts.",
    currentPositioning: "A beat on claims, combined with today's hot CPI, reinforces the 'no landing' narrative — the economy remains resilient while inflation re-accelerates, reducing the Fed's ability to ease.",
    aureonInterpretation: "The labor market beat combined with today's inflation data is a stagflationary cocktail — the worst possible scenario for rate-sensitive assets. Strong employment means the Fed cannot justify cuts despite any growth slowdown.",
    historicalReleases: [
      { date: "Aug 13", actual: "219K", forecast: "220K", surprise: "beat" },
      { date: "Aug 6", actual: "230K", forecast: "225K", surprise: "miss" },
      { date: "Jul 30", actual: "218K", forecast: "222K", surprise: "beat" },
    ],
    historicalReaction: [
      { asset: "DXY", reaction: "+0.2%", direction: "up" },
      { asset: "S&P 500", reaction: "−0.3%", direction: "down" },
    ],
    day: "today",
  },
  {
    id: "nfp-sep",
    time: "08:30",
    country: "US",
    flag: "🇺🇸",
    event: "Non-Farm Payrolls (NFP)",
    category: "Labor Market",
    previous: "206K",
    forecast: "185K",
    actual: null,
    surprise: null,
    surpriseType: null,
    impact: "high",
    affectedAssets: ["USD", "Gold", "Stocks", "BTC", "All Markets"],
    aiImpact: [
      { asset: "USD", direction: "bullish", note: "Strong NFP expected to support USD" },
      { asset: "Gold", direction: "bearish", note: "Robust employment delays rate cuts" },
      { asset: "Stocks", direction: "neutral", note: "In-line print may provide relief" },
      { asset: "BTC", direction: "neutral", note: "Tone set by deviation from forecast" },
    ],
    description: "Non-Farm Payrolls measures the number of new jobs created in the previous month, excluding farm workers, government employees, private household employees, and non-profit employees. It is the most anticipated US economic release.",
    historicalImportance: "NFP is the biggest monthly macro event for global markets. Surprises of 50K+ above or below consensus regularly trigger 1% moves in equities and 0.5–1% DXY moves within minutes of release.",
    currentPositioning: "Following this week's hot CPI and PPI prints, a strong NFP would further cement the hawkish narrative. Markets are currently bracing for a resilient number — the consensus of 185K would be a deceleration from 206K but still solid. Aureon assigns 60% probability to an above-consensus print.",
    aureonInterpretation: "Aureon's labor market model, incorporating ADP data, jobless claims trends, and leading employment indicators, projects a 192K print — above the 185K consensus. If confirmed, this would represent the third consecutive month of above-forecast employment and would eliminate any remaining probability of a near-term Fed cut.",
    historicalReleases: [
      { date: "Jul 2026", actual: "206K", forecast: "180K", surprise: "miss" },
      { date: "Jun 2026", actual: "147K", forecast: "190K", surprise: "beat" },
      { date: "May 2026", actual: "272K", forecast: "185K", surprise: "miss" },
      { date: "Apr 2026", actual: "165K", forecast: "240K", surprise: "beat" },
      { date: "Mar 2026", actual: "303K", forecast: "200K", surprise: "miss" },
    ],
    historicalReaction: [
      { asset: "DXY", reaction: "+0.8%", direction: "up" },
      { asset: "Gold", reaction: "−$35", direction: "down" },
      { asset: "S&P 500", reaction: "±1.2%", direction: "flat" },
      { asset: "BTC", reaction: "±3.8%", direction: "flat" },
      { asset: "10Y Yield", reaction: "+14bps", direction: "up" },
    ],
    day: "tomorrow",
  },
  {
    id: "gdp-us",
    time: "08:30",
    country: "US",
    flag: "🇺🇸",
    event: "GDP Growth Rate QoQ (Advance)",
    category: "Growth",
    previous: "1.6%",
    forecast: "2.0%",
    actual: null,
    surprise: null,
    surpriseType: null,
    impact: "high",
    affectedAssets: ["USD", "Stocks", "BTC"],
    aiImpact: [
      { asset: "USD", direction: "bullish", note: "Above-trend growth supports dollar" },
      { asset: "Stocks", direction: "bullish", note: "Revenue growth underpins earnings" },
      { asset: "BTC", direction: "bullish", note: "Risk-on if growth confirms" },
    ],
    description: "The advance estimate of US GDP measures the total monetary value of all finished goods and services produced within the country in a quarter. This is the first of three GDP estimates and typically causes the largest market reaction.",
    historicalImportance: "GDP is the broadest measure of economic health. An above-2% print signals that the economy is growing above its long-run trend, complicating the Fed's rate-cut calculus but supporting corporate earnings.",
    currentPositioning: "With the soft CPI of earlier months and improving consumer confidence, growth estimates have been revised up. Markets are positioned for a Goldilocks scenario — 2% growth with decelerating inflation — though this week's CPI and PPI data complicate the picture.",
    aureonInterpretation: "Aureon's growth model projects 1.8% — slightly below consensus but still solid. Key components to watch: government spending contribution, consumer spending trajectory, and inventory investment. A number near 2% would strongly support risk assets in the medium term despite the inflationary complications.",
    historicalReleases: [
      { date: "Q1 2026", actual: "1.6%", forecast: "2.5%", surprise: "beat" },
      { date: "Q4 2025", actual: "3.4%", forecast: "2.0%", surprise: "miss" },
      { date: "Q3 2025", actual: "4.9%", forecast: "4.2%", surprise: "miss" },
      { date: "Q2 2025", actual: "2.1%", forecast: "2.0%", surprise: "miss" },
    ],
    historicalReaction: [
      { asset: "DXY", reaction: "+0.5%", direction: "up" },
      { asset: "S&P 500", reaction: "+0.8%", direction: "up" },
      { asset: "Gold", reaction: "−$15", direction: "down" },
      { asset: "BTC", reaction: "+2.1%", direction: "up" },
    ],
    day: "tomorrow",
  },
  {
    id: "ecb-rate",
    time: "13:45",
    country: "EU",
    flag: "🇪🇺",
    event: "ECB Interest Rate Decision",
    category: "Central Bank",
    previous: "4.00%",
    forecast: "3.75%",
    actual: null,
    surprise: null,
    surpriseType: null,
    impact: "high",
    affectedAssets: ["EUR/USD", "EUR crosses", "European Equities", "Bunds"],
    aiImpact: [
      { asset: "EUR/USD", direction: "bearish", note: "Rate cut widens ECB-Fed differential" },
      { asset: "European Equities", direction: "bullish", note: "Lower rates boost equity valuations" },
      { asset: "Bunds", direction: "bullish", note: "Lower policy rate supports bonds" },
    ],
    description: "The European Central Bank announces its benchmark refinancing rate decision, followed by a press conference with President Lagarde. The ECB's policy divergence from the Fed makes this a major FX market catalyst.",
    historicalImportance: "ECB decisions are the primary driver of EUR/USD and European financial markets. A rate cut while the Fed holds creates policy divergence that structurally weakens the euro.",
    currentPositioning: "Markets are pricing an 82% probability of a 25bp cut to 3.75%. Lagarde has telegraphed this move in recent speeches. The key question is whether the ECB signals further cuts in September or pauses to assess the impact of the US inflation data.",
    aureonInterpretation: "Aureon expects the 25bp cut to be delivered with a cautious forward guidance — one cut now, pause to reassess. EUR/USD model: If confirmed, the ECB-Fed divergence widens to 150bps, supporting a move toward 1.06–1.07 on EUR/USD. A surprise hold would be strongly EUR bullish.",
    historicalReleases: [
      { date: "Jun 2026", actual: "4.00%", forecast: "4.00%", surprise: "inline" },
      { date: "Apr 2026", actual: "4.25%", forecast: "4.25%", surprise: "inline" },
      { date: "Mar 2026", actual: "4.50%", forecast: "4.25%", surprise: "miss" },
      { date: "Jan 2026", actual: "4.50%", forecast: "4.50%", surprise: "inline" },
    ],
    historicalReaction: [
      { asset: "EUR/USD", reaction: "−0.9%", direction: "down" },
      { asset: "DAX", reaction: "+1.2%", direction: "up" },
      { asset: "Bunds", reaction: "+0.8%", direction: "up" },
    ],
    day: "week",
  },
  {
    id: "retail-sales",
    time: "08:30",
    country: "US",
    flag: "🇺🇸",
    event: "Retail Sales MoM",
    category: "Consumer",
    previous: "0.4%",
    forecast: "0.3%",
    actual: null,
    surprise: null,
    surpriseType: null,
    impact: "medium",
    affectedAssets: ["USD", "Stocks", "Consumer Sector"],
    aiImpact: [
      { asset: "USD", direction: "neutral", note: "Directional bias from deviation" },
      { asset: "Consumer Stocks", direction: "bullish", note: "Strong spending supports retail" },
    ],
    description: "Retail Sales measures the total receipts at stores that sell merchandise and related services. It is the primary gauge of consumer spending, which accounts for approximately 70% of US GDP.",
    historicalImportance: "Consumer spending drives 70% of the US economy. Sustained retail sales growth above 0.3% MoM indicates healthy household balance sheets and spending capacity.",
    currentPositioning: "Consumer spending data has been robust in 2026, even as savings rates decline. Markets expect continued resilience despite higher borrowing costs. A beat would further challenge the rate-cut narrative.",
    aureonInterpretation: "Aureon consumer model projects a 0.4% print — a slight beat. Credit card spending data and restaurant reservations indicators support above-consensus consumer activity. Watch for the control group (ex-autos, gas, building materials) which is the Fed's preferred measure.",
    historicalReleases: [
      { date: "Jul 2026", actual: "0.4%", forecast: "0.3%", surprise: "miss" },
      { date: "Jun 2026", actual: "0.0%", forecast: "0.2%", surprise: "beat" },
      { date: "May 2026", actual: "0.3%", forecast: "0.4%", surprise: "beat" },
    ],
    historicalReaction: [
      { asset: "DXY", reaction: "+0.2%", direction: "up" },
      { asset: "S&P 500", reaction: "+0.4%", direction: "up" },
    ],
    day: "week",
  },
  {
    id: "uk-cpi",
    time: "07:00",
    country: "UK",
    flag: "🇬🇧",
    event: "UK Inflation Rate (CPI) YoY",
    category: "Inflation",
    previous: "2.3%",
    forecast: "2.1%",
    actual: "2.0%",
    surprise: "−0.1%",
    surpriseType: "beat",
    impact: "medium",
    affectedAssets: ["GBP/USD", "GBP crosses", "UK Gilts"],
    aiImpact: [
      { asset: "GBP/USD", direction: "bearish", note: "Lower CPI opens door to BoE cuts" },
      { asset: "UK Gilts", direction: "bullish", note: "Softer inflation = lower yield expectations" },
    ],
    description: "UK Consumer Price Index measures inflation across a basket of consumer goods. With inflation now approaching the Bank of England's 2% target, this report has direct implications for BoE rate policy.",
    historicalImportance: "UK CPI hitting the 2% target was a key condition the Bank of England specified before beginning its rate-cutting cycle. Today's print reaching exactly 2% may accelerate the pace of BoE cuts.",
    currentPositioning: "Markets are pricing 3 additional BoE cuts in 2026. This data print supports that trajectory and may even bring forward the timing of the next cut from November to September.",
    aureonInterpretation: "UK inflation reaching the 2% target is a significant milestone. The BoE has effectively achieved its mandate. Aureon expects GBP/USD near-term weakness as rate cut expectations are brought forward, but longer-term this supports UK financial stability.",
    historicalReleases: [
      { date: "Jul 2026", actual: "2.3%", forecast: "2.4%", surprise: "beat" },
      { date: "Jun 2026", actual: "2.0%", forecast: "2.1%", surprise: "beat" },
      { date: "May 2026", actual: "2.3%", forecast: "2.3%", surprise: "inline" },
    ],
    historicalReaction: [
      { asset: "GBP/USD", reaction: "−0.5%", direction: "down" },
      { asset: "UK Gilts", reaction: "+0.6%", direction: "up" },
    ],
    day: "today",
  },
];

// ─── Helpers ──────────────────────────────────────────────────────────────────

const impactConfig = {
  high:   { color: "#EA3943", bg: "rgba(234,57,67,0.12)",   border: "rgba(234,57,67,0.25)",   label: "High" },
  medium: { color: "#F5A524", bg: "rgba(245,165,36,0.12)",  border: "rgba(245,165,36,0.25)",  label: "Med" },
  low:    { color: "#4B5A6B", bg: "rgba(75,90,107,0.12)",   border: "rgba(75,90,107,0.25)",   label: "Low" },
};

const directionConfig = {
  bullish: { text: "#16C784", bg: "rgba(22,199,132,0.1)", label: "Bullish" },
  bearish: { text: "#EA3943", bg: "rgba(234,57,67,0.1)",  label: "Bearish" },
  neutral: { text: "#8B98A9", bg: "rgba(139,152,169,0.1)", label: "Neutral" },
};

const surpriseConfig = {
  beat:   { text: "#16C784", label: "Beat" },
  miss:   { text: "#EA3943", label: "Miss" },
  inline: { text: "#8B98A9", label: "In-line" },
};

const categoryColors: Record<string, string> = {
  "Inflation":    "#F5A524",
  "Central Bank": "#5B8CFF",
  "Labor Market": "#16C784",
  "Growth":       "#A855F7",
  "Consumer":     "#22D3EE",
};

// ─── Detail Panel ─────────────────────────────────────────────────────────────

function DetailPanel({ event, onClose }: { event: CalendarEvent; onClose: () => void }) {
  const imp = impactConfig[event.impact];

  return (
    <div className="w-80 border-l border-border bg-bg-primary flex flex-col overflow-hidden shrink-0">
      {/* Header */}
      <div className="px-4 py-3 border-b border-border flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-base">{event.flag}</span>
            <span className="text-[9px] uppercase tracking-widest font-medium" style={{ color: categoryColors[event.category] ?? "#5B8CFF" }}>{event.category}</span>
          </div>
          <h3 className="text-[12px] font-semibold text-text-1 leading-tight">{event.event}</h3>
          <div className="flex items-center gap-2 mt-1.5">
            <span className="text-[9px] font-mono text-text-3">{event.time} UTC · {event.country}</span>
            <span className="text-[8px] px-1.5 py-0.5 rounded font-medium" style={{ color: imp.color, background: imp.bg, border: `1px solid ${imp.border}` }}>{imp.label} Impact</span>
          </div>
        </div>
        <button onClick={onClose} className="text-text-3 hover:text-text-1 transition-colors cursor-pointer shrink-0 w-6 h-6 flex items-center justify-center rounded hover:bg-bg-elevated text-sm">×</button>
      </div>

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto">

        {/* Release data */}
        <div className="px-4 pt-4 pb-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2.5 font-semibold">Release Data</div>
          <div className="grid grid-cols-3 gap-2 mb-3">
            {[
              { label: "Previous", value: event.previous, color: "text-text-2" },
              { label: "Forecast", value: event.forecast, color: "text-blue" },
              { label: "Actual", value: event.actual ?? "Pending", color: event.actual ? (event.surpriseType === "beat" ? "text-bull" : event.surpriseType === "miss" ? "text-bear" : "text-text-1") : "text-text-3" },
            ].map((d) => (
              <div key={d.label} className="bg-bg-elevated rounded-lg p-2.5 border border-border text-center">
                <div className="text-[8px] uppercase tracking-widest text-text-3 mb-1">{d.label}</div>
                <div className={`text-[13px] font-mono font-semibold ${d.color}`}>{d.value}</div>
              </div>
            ))}
          </div>
          {event.surprise && event.surpriseType && (
            <div className="flex items-center justify-between p-2.5 rounded-lg border" style={{
              background: event.surpriseType === "beat" ? "rgba(22,199,132,0.06)" : "rgba(234,57,67,0.06)",
              borderColor: event.surpriseType === "beat" ? "rgba(22,199,132,0.2)" : "rgba(234,57,67,0.2)",
            }}>
              <span className="text-[10px] text-text-3">Surprise</span>
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-mono font-semibold" style={{ color: surpriseConfig[event.surpriseType].text }}>{event.surprise}</span>
                <span className="text-[9px] px-1.5 py-0.5 rounded font-medium" style={{ color: surpriseConfig[event.surpriseType].text, background: event.surpriseType === "beat" ? "rgba(22,199,132,0.15)" : "rgba(234,57,67,0.15)" }}>{surpriseConfig[event.surpriseType].label}</span>
              </div>
            </div>
          )}
        </div>

        {/* AI Interpretation */}
        <div className="px-4 pt-3 pb-3 border-b border-border">
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-[10px]">✦</span>
            <div className="text-[9px] uppercase tracking-widest text-blue font-semibold">Aureon AI Interpretation</div>
          </div>
          <p className="text-[11px] text-text-2 leading-relaxed">{event.aureonInterpretation}</p>
        </div>

        {/* AI Impact by asset */}
        <div className="px-4 pt-3 pb-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2.5 font-semibold">AI Impact Assessment</div>
          <div className="flex flex-col gap-1.5">
            {event.aiImpact.map((imp) => {
              const d = directionConfig[imp.direction];
              return (
                <div key={imp.asset} className="flex items-center justify-between gap-2 p-2 rounded-lg" style={{ background: d.bg }}>
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-[11px] font-mono font-semibold text-text-1 shrink-0">{imp.asset}</span>
                    {imp.note && <span className="text-[9px] text-text-3 truncate">{imp.note}</span>}
                  </div>
                  <span className="text-[10px] font-semibold shrink-0" style={{ color: d.text }}>{d.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Description */}
        <div className="px-4 pt-3 pb-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">About This Event</div>
          <p className="text-[11px] text-text-2 leading-relaxed">{event.description}</p>
        </div>

        {/* Historical importance */}
        <div className="px-4 pt-3 pb-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Historical Importance</div>
          <p className="text-[11px] text-text-2 leading-relaxed">{event.historicalImportance}</p>
        </div>

        {/* Current positioning */}
        <div className="px-4 pt-3 pb-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Market Positioning</div>
          <p className="text-[11px] text-text-2 leading-relaxed">{event.currentPositioning}</p>
        </div>

        {/* Historical reaction */}
        <div className="px-4 pt-3 pb-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2.5 font-semibold">Avg Historical Reaction</div>
          <div className="flex flex-col gap-1.5">
            {event.historicalReaction.map((r) => (
              <div key={r.asset} className="flex items-center justify-between">
                <span className="text-[11px] font-mono text-text-2">{r.asset}</span>
                <span className="text-[11px] font-mono font-semibold" style={{ color: r.direction === "up" ? "#16C784" : r.direction === "down" ? "#EA3943" : "#8B98A9" }}>{r.reaction}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Previous releases */}
        <div className="px-4 pt-3 pb-5">
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2.5 font-semibold">Previous Releases</div>
          <div className="flex flex-col gap-0 divide-y divide-border/50">
            {event.historicalReleases.map((r) => (
              <div key={r.date} className="flex items-center justify-between py-2">
                <span className="text-[10px] font-mono text-text-3">{r.date}</span>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-text-3 font-mono">F: {r.forecast}</span>
                  <span className="text-[10px] font-mono font-semibold" style={{ color: r.surprise === "beat" ? "#16C784" : r.surprise === "miss" ? "#EA3943" : "#8B98A9" }}>A: {r.actual}</span>
                  {r.surprise && r.surprise !== "inline" && (
                    <span className="text-[8px] px-1 py-0.5 rounded font-medium" style={{ color: surpriseConfig[r.surprise].text, background: r.surprise === "beat" ? "rgba(22,199,132,0.1)" : "rgba(234,57,67,0.1)" }}>
                      {surpriseConfig[r.surprise].label}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const DATE_TABS = ["today", "tomorrow", "week"] as const;
type DateTab = typeof DATE_TABS[number];
const DATE_LABELS: Record<DateTab, string> = { today: "Today", tomorrow: "Tomorrow", week: "This Week" };

const COUNTRIES = ["All", "US", "EU", "UK", "JP", "CN"];
const IMPACTS: (Impact | "all")[] = ["all", "high", "medium", "low"];
const CATEGORIES = ["All", "Inflation", "Central Bank", "Labor Market", "Growth", "Consumer"];

export default function EconomicCalendar() {
  const [activeDate, setActiveDate] = useState<DateTab>("today");
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(EVENTS[0]);
  const [filterCountry, setFilterCountry] = useState("All");
  const [filterImpact, setFilterImpact] = useState<Impact | "all">("all");
  const [filterCategory, setFilterCategory] = useState("All");

  const filtered = useMemo(() => {
    return EVENTS.filter((e) => {
      if (activeDate !== "week" && e.day !== activeDate) return false;
      if (filterCountry !== "All" && e.country !== filterCountry) return false;
      if (filterImpact !== "all" && e.impact !== filterImpact) return false;
      if (filterCategory !== "All" && e.category !== filterCategory) return false;
      return true;
    }).sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      if (order[a.impact] !== order[b.impact]) return order[a.impact] - order[b.impact];
      return a.time.localeCompare(b.time);
    });
  }, [activeDate, filterCountry, filterImpact, filterCategory]);

  const highCount = filtered.filter((e) => e.impact === "high").length;
  const medCount = filtered.filter((e) => e.impact === "medium").length;
  const releasedCount = filtered.filter((e) => e.actual !== null).length;

  return (
    <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

        {/* ── Header ── */}
        <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">Economic Calendar</h1>
              <p className="text-[12px] text-text-3 mt-0.5">Monitor macroeconomic events that can move global markets.</p>
            </div>
            <div className="flex items-center gap-2 text-[11px] shrink-0">
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg">
                <span className="w-1.5 h-1.5 rounded-full bg-bear" />
                <span className="text-bear font-mono font-medium">{highCount} High Impact</span>
              </div>
              <div className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-text-3 font-mono">{releasedCount} Released</div>
              <div className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-text-3 font-mono">{filtered.length - releasedCount} Pending</div>
            </div>
          </div>
        </div>

        {/* ── Controls ── */}
        <div className="shrink-0 px-6 py-3 border-b border-border bg-bg-primary flex items-center gap-4 flex-wrap">
          {/* Date tabs */}
          <div className="flex items-center gap-1 bg-bg-elevated border border-border rounded-lg p-1">
            {DATE_TABS.map((tab) => (
              <button key={tab} onClick={() => setActiveDate(tab)}
                className="px-3 py-1.5 rounded-md text-[11px] font-medium transition-all cursor-pointer"
                style={activeDate === tab ? { background: "#5B8CFF", color: "white" } : { color: "#8B98A9" }}>
                {DATE_LABELS[tab]}
              </button>
            ))}
            <button className="px-3 py-1.5 rounded-md text-[11px] font-medium text-text-3 hover:text-text-2 transition-colors cursor-pointer">Custom ▾</button>
          </div>

          <div className="w-px h-5 bg-border" />

          {/* Filters */}
          <div className="flex items-center gap-2">
            {/* Country */}
            <div className="flex items-center gap-1 text-[11px]">
              <span className="text-text-3">Country</span>
              <div className="flex gap-0.5 bg-bg-elevated border border-border rounded-lg p-0.5">
                {COUNTRIES.map((c) => (
                  <button key={c} onClick={() => setFilterCountry(c)}
                    className="px-2 py-1 rounded-md text-[10px] font-mono font-medium transition-all cursor-pointer"
                    style={filterCountry === c ? { background: "rgba(91,140,255,0.2)", color: "#5B8CFF" } : { color: "#8B98A9" }}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            {/* Impact */}
            <div className="flex items-center gap-1 text-[11px]">
              <span className="text-text-3">Impact</span>
              <div className="flex gap-0.5 bg-bg-elevated border border-border rounded-lg p-0.5">
                {IMPACTS.map((i) => {
                  const cfg = i === "all" ? null : impactConfig[i];
                  return (
                    <button key={i} onClick={() => setFilterImpact(i)}
                      className="px-2 py-1 rounded-md text-[10px] font-medium transition-all cursor-pointer capitalize"
                      style={filterImpact === i ? { background: cfg ? cfg.bg : "rgba(91,140,255,0.2)", color: cfg ? cfg.color : "#5B8CFF" } : { color: "#8B98A9" }}>
                      {i === "all" ? "All" : cfg!.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Category */}
            <div className="flex items-center gap-1 text-[11px]">
              <span className="text-text-3">Category</span>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-bg-elevated border border-border rounded-lg px-2.5 py-1.5 text-[10px] text-text-2 cursor-pointer outline-none"
              >
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* ── Table ── */}
        <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
          <table className="w-full border-collapse">
            <thead className="sticky top-0 z-10 bg-bg-base">
              <tr>
                {["Time", "Country", "Event", "Previous", "Forecast", "Actual", "Surprise", "Impact", "AI Impact", "Affected Assets"].map((col) => (
                  <th key={col} className="text-left px-4 py-2.5 text-[9px] uppercase tracking-widest text-text-3 font-semibold border-b border-border whitespace-nowrap">
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={10} className="text-center py-16 text-[12px] text-text-3">No events match your filters.</td>
                </tr>
              )}
              {filtered.map((ev) => {
                const imp = impactConfig[ev.impact];
                const isSelected = selectedEvent?.id === ev.id;
                const isReleased = ev.actual !== null;

                return (
                  <tr
                    key={ev.id}
                    onClick={() => setSelectedEvent(isSelected ? null : ev)}
                    className="cursor-pointer border-b border-border/50 transition-colors"
                    style={{ background: isSelected ? "rgba(91,140,255,0.06)" : undefined }}
                    onMouseEnter={(e) => { if (!isSelected) (e.currentTarget as HTMLTableRowElement).style.background = "rgba(255,255,255,0.02)"; }}
                    onMouseLeave={(e) => { if (!isSelected) (e.currentTarget as HTMLTableRowElement).style.background = ""; }}
                  >
                    {/* Time */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {/* Impact dot */}
                        <div className="w-1.5 h-8 rounded-full shrink-0" style={{ background: imp.color, opacity: ev.impact === "low" ? 0.4 : 1 }} />
                        <div>
                          <div className="text-[11px] font-mono font-semibold text-text-1">{ev.time}</div>
                          <div className="text-[9px] text-text-3 font-mono">UTC</div>
                        </div>
                      </div>
                    </td>

                    {/* Country */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <span className="text-sm">{ev.flag}</span>
                        <span className="text-[11px] font-mono text-text-2">{ev.country}</span>
                      </div>
                    </td>

                    {/* Event */}
                    <td className="px-4 py-3 min-w-[200px]">
                      <div className="text-[12px] font-medium text-text-1 leading-tight">{ev.event}</div>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[9px] px-1.5 py-0.5 rounded-md font-medium" style={{ color: categoryColors[ev.category] ?? "#8B98A9", background: (categoryColors[ev.category] ?? "#8B98A9") + "15" }}>
                          {ev.category}
                        </span>
                        {!isReleased && (
                          <span className="text-[9px] text-text-3 italic">Upcoming</span>
                        )}
                      </div>
                    </td>

                    {/* Previous */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-[12px] font-mono text-text-3">{ev.previous}</span>
                    </td>

                    {/* Forecast */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <span className="text-[12px] font-mono text-blue">{ev.forecast}</span>
                    </td>

                    {/* Actual */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {ev.actual ? (
                        <span className="text-[12px] font-mono font-semibold" style={{ color: ev.surpriseType === "beat" ? "#16C784" : ev.surpriseType === "miss" ? "#EA3943" : "#F5F7FA" }}>
                          {ev.actual}
                        </span>
                      ) : (
                        <span className="text-[11px] text-text-3 font-mono italic">—</span>
                      )}
                    </td>

                    {/* Surprise */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      {ev.surprise && ev.surpriseType ? (
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-mono font-semibold" style={{ color: surpriseConfig[ev.surpriseType].text }}>{ev.surprise}</span>
                          <span className="text-[8px] px-1.5 py-0.5 rounded font-semibold" style={{ color: surpriseConfig[ev.surpriseType].text, background: ev.surpriseType === "beat" ? "rgba(22,199,132,0.12)" : "rgba(234,57,67,0.12)" }}>
                            {surpriseConfig[ev.surpriseType].label}
                          </span>
                        </div>
                      ) : (
                        <span className="text-[11px] text-text-3">—</span>
                      )}
                    </td>

                    {/* Impact */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: imp.color }} />
                        <span className="text-[11px] font-medium" style={{ color: imp.color }}>{imp.label}</span>
                      </div>
                    </td>

                    {/* AI Impact */}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {ev.aiImpact.slice(0, 3).map((ai) => {
                          const d = directionConfig[ai.direction];
                          return (
                            <div key={ai.asset} className="flex items-center gap-1 px-1.5 py-0.5 rounded-md" style={{ background: d.bg }}>
                              <span className="text-[9px] font-mono text-text-2">{ai.asset}:</span>
                              <span className="text-[9px] font-semibold" style={{ color: d.text }}>{d.label}</span>
                            </div>
                          );
                        })}
                        {ev.aiImpact.length > 3 && (
                          <span className="text-[9px] text-text-3 self-center">+{ev.aiImpact.length - 3}</span>
                        )}
                      </div>
                    </td>

                    {/* Affected assets */}
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {ev.affectedAssets.slice(0, 4).map((a) => (
                          <span key={a} className="text-[9px] px-1.5 py-0.5 rounded bg-bg-elevated border border-border font-mono text-text-3">{a}</span>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Legend */}
        <div className="shrink-0 px-6 py-2.5 border-t border-border flex items-center gap-5 text-[9px] text-text-3">
          <span className="uppercase tracking-widest font-medium">Impact</span>
          {(["high", "medium", "low"] as Impact[]).map((lvl) => {
            const c = impactConfig[lvl];
            return (
              <div key={lvl} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ backgroundColor: c.color }} />
                <span className="capitalize">{lvl}</span>
              </div>
            );
          })}
          <div className="w-px h-3 bg-border mx-1" />
          <span className="uppercase tracking-widest font-medium">Surprise</span>
          {(["beat", "miss", "inline"] as const).map((s) => (
            <div key={s} className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full" style={{ backgroundColor: surpriseConfig[s].text }} />
              <span className="capitalize">{surpriseConfig[s].label}</span>
            </div>
          ))}
          <div className="flex-1" />
          <span className="font-mono">Click any row to view AI analysis</span>
        </div>
      </div>

      {/* ── Detail Panel ── */}
      {selectedEvent && (
        <DetailPanel event={selectedEvent} onClose={() => setSelectedEvent(null)} />
      )}
    </div>
  );
}
