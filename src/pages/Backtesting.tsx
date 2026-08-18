import React, { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from "recharts";

// ─── Static trade data ────────────────────────────────────────────────────────

interface Trade {
  id: number;
  date: string;
  direction: "LONG" | "SHORT";
  entry: number;
  exit: number;
  size: number;
  pl: number;
  plPct: number;
  rr: string;
  result: "Win" | "Loss";
  duration: string;
  signal: string;
}

const TRADES: Trade[] = [
  { id: 1,  date: "Aug 14, 2026", direction: "LONG",  entry: 109840, exit: 112560, size: 0.091, pl: 247.52,  plPct: 2.48,  rr: "1:2.6", result: "Win",  duration: "16h",  signal: "Ensemble LONG 84" },
  { id: 2,  date: "Aug 09, 2026", direction: "SHORT", entry: 111200, exit: 109450, size: 0.090, pl: 157.50,  plPct: 1.58,  rr: "1:1.9", result: "Win",  duration: "8h",   signal: "Ensemble SHORT 71" },
  { id: 3,  date: "Aug 05, 2026", direction: "LONG",  entry: 108300, exit: 106100, size: 0.092, pl: -202.40, plPct: -2.03, rr: "1:0.0", result: "Loss", duration: "12h",  signal: "Ensemble LONG 66" },
  { id: 4,  date: "Aug 01, 2026", direction: "LONG",  entry: 105400, exit: 108700, size: 0.095, pl: 313.50,  plPct: 3.13,  rr: "1:3.1", result: "Win",  duration: "28h",  signal: "Ensemble LONG 79" },
  { id: 5,  date: "Jul 28, 2026", direction: "SHORT", entry: 108900, exit: 110200, size: 0.091, pl: -118.30, plPct: -1.19, rr: "1:0.0", result: "Loss", duration: "6h",   signal: "Ensemble SHORT 68" },
  { id: 6,  date: "Jul 22, 2026", direction: "LONG",  entry: 104200, exit: 108400, size: 0.096, pl: 403.20,  plPct: 4.03,  rr: "1:4.0", result: "Win",  duration: "48h",  signal: "Ensemble LONG 88" },
  { id: 7,  date: "Jul 15, 2026", direction: "LONG",  entry: 102800, exit: 101100, size: 0.097, pl: -164.90, plPct: -1.65, rr: "1:0.0", result: "Loss", duration: "10h",  signal: "Ensemble LONG 63" },
  { id: 8,  date: "Jul 10, 2026", direction: "SHORT", entry: 103600, exit: 101800, size: 0.096, pl: 172.80,  plPct: 1.73,  rr: "1:2.1", result: "Win",  duration: "14h",  signal: "Ensemble SHORT 74" },
  { id: 9,  date: "Jun 30, 2026", direction: "LONG",  entry: 98400,  exit: 101900, size: 0.101, pl: 353.50,  plPct: 3.54,  rr: "1:3.5", result: "Win",  duration: "36h",  signal: "Ensemble LONG 82" },
  { id: 10, date: "Jun 22, 2026", direction: "LONG",  entry: 96200,  exit: 94800,  size: 0.104, pl: -145.60, plPct: -1.46, rr: "1:0.0", result: "Loss", duration: "8h",   signal: "Ensemble LONG 61" },
  { id: 11, date: "Jun 16, 2026", direction: "SHORT", entry: 97800,  exit: 95400,  size: 0.102, pl: 244.80,  plPct: 2.45,  rr: "1:2.4", result: "Win",  duration: "20h",  signal: "Ensemble SHORT 77" },
  { id: 12, date: "Jun 08, 2026", direction: "LONG",  entry: 93100,  exit: 96500,  size: 0.107, pl: 363.80,  plPct: 3.65,  rr: "1:3.5", result: "Win",  duration: "32h",  signal: "Ensemble LONG 85" },
  { id: 13, date: "May 28, 2026", direction: "LONG",  entry: 91200,  exit: 90000,  size: 0.110, pl: -132.00, plPct: -1.32, rr: "1:0.0", result: "Loss", duration: "6h",   signal: "Ensemble LONG 59" },
  { id: 14, date: "May 20, 2026", direction: "SHORT", entry: 92400,  exit: 90100,  size: 0.108, pl: 248.40,  plPct: 2.49,  rr: "1:2.5", result: "Win",  duration: "18h",  signal: "Ensemble SHORT 76" },
  { id: 15, date: "May 12, 2026", direction: "LONG",  entry: 88600,  exit: 92100,  size: 0.113, pl: 395.50,  plPct: 3.95,  rr: "1:3.8", result: "Win",  duration: "40h",  signal: "Ensemble LONG 86" },
  { id: 16, date: "Apr 30, 2026", direction: "LONG",  entry: 85400,  exit: 88900,  size: 0.117, pl: 409.50,  plPct: 4.10,  rr: "1:3.9", result: "Win",  duration: "44h",  signal: "Ensemble LONG 83" },
  { id: 17, date: "Apr 18, 2026", direction: "SHORT", entry: 88100,  exit: 89800,  size: 0.113, pl: -192.10, plPct: -1.93, rr: "1:0.0", result: "Loss", duration: "12h",  signal: "Ensemble SHORT 62" },
  { id: 18, date: "Apr 08, 2026", direction: "LONG",  entry: 82700,  exit: 86200,  size: 0.121, pl: 423.50,  plPct: 4.23,  rr: "1:4.1", result: "Win",  duration: "52h",  signal: "Ensemble LONG 87" },
  { id: 19, date: "Mar 25, 2026", direction: "SHORT", entry: 84300,  exit: 82100,  size: 0.119, pl: 261.80,  plPct: 2.61,  rr: "1:2.6", result: "Win",  duration: "22h",  signal: "Ensemble SHORT 78" },
  { id: 20, date: "Mar 10, 2026", direction: "LONG",  entry: 80200,  exit: 84100,  size: 0.125, pl: 487.50,  plPct: 4.87,  rr: "1:4.6", result: "Win",  duration: "56h",  signal: "Ensemble LONG 89" },
];

// ─── Chart data (deterministic) ───────────────────────────────────────────────

// Key equity curve waypoints [t (0-1), equity]
const WAYPOINTS: [number, number][] = [
  [0.00, 100000],
  [0.08, 97200],   // Early 2022 pullback
  [0.18, 90800],   // 2022 bear market
  [0.25, 88600],   // 2022 bottom (Jun)
  [0.32, 94200],   // Recovery
  [0.40, 101400],  // Early 2023 breakout
  [0.50, 112800],  // 2023 bull
  [0.60, 124600],  // 2024 continuation
  [0.66, 139200],  // 2024 local peak (pre-drawdown)
  [0.72, 120560],  // Max drawdown trough (-13.4% from 139200)
  [0.80, 132400],  // Recovery
  [0.88, 142800],  // 2025 highs
  [0.95, 146200],  // Late 2025
  [1.00, 148200],  // Final Aug 2026
];

function lerpWaypoints(t: number): number {
  for (let i = 0; i < WAYPOINTS.length - 1; i++) {
    const [t0, v0] = WAYPOINTS[i];
    const [t1, v1] = WAYPOINTS[i + 1];
    if (t >= t0 && t <= t1) {
      const u = (t - t0) / (t1 - t0);
      return v0 + u * (v1 - v0);
    }
  }
  return WAYPOINTS[WAYPOINTS.length - 1][1];
}

const MONTH_LABELS = [
  "Jan","Feb","Mar","Apr","May","Jun",
  "Jul","Aug","Sep","Oct","Nov","Dec",
];

const START_YEAR = 2022;
const MONTHLY_RETURNS = [
  // 2022 (bear market)
  -2.1, -8.4, -1.5, 3.2, -14.2, -3.1, -4.5, 7.8, -5.2, 3.4, -1.2, -2.8,
  // 2023 (recovery / bull)
  10.2, 5.4, -1.8, 4.2, 6.8, -2.1, 8.4, 3.2, -1.5, 8.6, 4.2, 7.8,
  // 2024 (bull continuation)
  5.2, 9.4, 3.8, -2.4, 7.6, 4.2, -1.8, 3.4, -4.2, 6.8, 5.4, 3.2,
  // 2025 (mixed)
  8.4, -3.2, 5.6, 3.8, -2.1, 4.8, 6.2, -1.8, 3.4, 5.6, -2.4, 4.2,
  // 2026 Jan–Aug
  3.8, 5.2, -1.4, 4.6, 2.8, 3.1, 4.8, 2.4,
];

const WIN_LOSS_BINS = [
  { range: "< −3%", count: 8,  type: "loss" },
  { range: "−3–2%", count: 24, type: "loss" },
  { range: "−2–1%", count: 51, type: "loss" },
  { range: "−1–0%", count: 80, type: "loss" },
  { range: "0–1%",  count: 62, type: "win"  },
  { range: "1–2%",  count: 88, type: "win"  },
  { range: "2–3%",  count: 74, type: "win"  },
  { range: "> 3%",  count: 41, type: "win"  },
];

const ASSETS = ["BTC/USD", "ETH/USD", "XAU/USD", "EUR/USD", "SPX", "NVDA", "SOL/USD"];
const TIMEFRAMES = ["15m", "1H", "4H", "1D", "1W"];
const STRATEGIES = ["Aureon Ensemble", "Aureon Trend", "Aureon Mean-Rev", "Aureon Momentum", "Custom"];

// ─── Custom tooltips ──────────────────────────────────────────────────────────

function EquityTooltip({ active, payload }: { active?: boolean; payload?: { value: number; name: string }[] }) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-bg-elevated border border-border rounded-lg px-3 py-2 shadow-xl">
      <div className="text-[9px] text-text-3 font-mono">{payload[0].name}</div>
      <div className="text-[13px] font-mono font-semibold text-text-1">${v.toLocaleString("en-US", { maximumFractionDigits: 0 })}</div>
    </div>
  );
}

function DrawdownTooltip({ active, payload }: { active?: boolean; payload?: { value: number }[] }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-lg px-3 py-2 shadow-xl">
      <div className="text-[11px] font-mono font-semibold text-bear">{payload[0].value.toFixed(1)}%</div>
    </div>
  );
}

function MonthlyTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  const v = payload[0].value;
  return (
    <div className="bg-bg-elevated border border-border rounded-lg px-3 py-2 shadow-xl">
      <div className="text-[9px] text-text-3 font-mono mb-0.5">{label}</div>
      <div className="text-[12px] font-mono font-semibold" style={{ color: v >= 0 ? "#16C784" : "#EA3943" }}>{v >= 0 ? "+" : ""}{v.toFixed(1)}%</div>
    </div>
  );
}

// ─── Stat card ────────────────────────────────────────────────────────────────

function MetricTile({ label, value, sub, color }: { label: string; value: string; sub?: string; color?: string }) {
  return (
    <div className="bg-bg-elevated border border-border rounded-xl p-4 flex flex-col gap-1">
      <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{label}</div>
      <div className="text-[22px] font-mono font-semibold leading-none" style={{ color: color ?? "#F5F7FA" }}>{value}</div>
      {sub && <div className="text-[9px] text-text-3 font-mono">{sub}</div>}
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Backtesting() {
  const [asset, setAsset] = useState("BTC/USD");
  const [timeframe, setTimeframe] = useState("4H");
  const [strategy, setStrategy] = useState("Aureon Ensemble");
  const [capital, setCapital] = useState("100000");
  const [risk, setRisk] = useState("1");
  const [fees, setFees] = useState("0.1");
  const [slippage, setSlippage] = useState("0.05");
  const [dateFrom, setDateFrom] = useState("2022");
  const [dateTo, setDateTo] = useState("2026");
  const [isRunning, setIsRunning] = useState(false);
  const [hasRun, setHasRun] = useState(true);
  const [progress, setProgress] = useState(100);
  const [showAllTrades, setShowAllTrades] = useState(false);

  function runBacktest() {
    setIsRunning(true);
    setHasRun(false);
    setProgress(0);
    const start = Date.now();
    const duration = 1800;
    const tick = () => {
      const p = Math.min(100, ((Date.now() - start) / duration) * 100);
      setProgress(p);
      if (p < 100) requestAnimationFrame(tick);
      else { setIsRunning(false); setHasRun(true); }
    };
    requestAnimationFrame(tick);
  }

  // ── Equity curve ──
  const equityCurve = useMemo(() => {
    const pts: { date: string; equity: number; benchmark: number }[] = [];
    const N = 120;
    const totalDays = 1691; // Jan 1 2022 → Aug 18 2026

    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const base = lerpWaypoints(t);
      const noise = Math.sin(i * 2.37) * 600 + Math.sin(i * 5.11 + 1.4) * 280 + Math.sin(i * 11.3 + 2.1) * 120;
      const equity = Math.max(82000, base + noise);

      // BTC buy-and-hold benchmark (starts $100K, ends ~$210K with 2022 crash)
      const btcT = t;
      const btcNoise = Math.sin(btcT * 18.4) * 4000 + Math.sin(btcT * 7.2 + 2) * 6000;
      const btcWaypoints: [number, number][] = [
        [0, 100000], [0.1, 72000], [0.25, 44000], [0.4, 62000],
        [0.55, 108000], [0.7, 142000], [0.8, 98000], [1.0, 210000],
      ];
      let btcBase = 44000;
      for (let j = 0; j < btcWaypoints.length - 1; j++) {
        const [t0, v0] = btcWaypoints[j];
        const [t1, v1] = btcWaypoints[j + 1];
        if (btcT >= t0 && btcT <= t1) {
          const u = (btcT - t0) / (t1 - t0);
          btcBase = v0 + u * (v1 - v0);
          break;
        }
      }
      const benchmark = Math.max(30000, btcBase + btcNoise);

      const dayNum = Math.round(t * totalDays);
      const d = new Date(2022, 0, 1 + dayNum);
      const label = `${MONTH_LABELS[d.getMonth()]} '${String(d.getFullYear()).slice(2)}`;
      pts.push({ date: label, equity, benchmark });
    }
    return pts;
  }, []);

  // ── Drawdown ──
  const drawdownCurve = useMemo(() => {
    let peak = equityCurve[0].equity;
    return equityCurve.map(({ date, equity }) => {
      if (equity > peak) peak = equity;
      const dd = ((equity - peak) / peak) * 100;
      return { date, drawdown: parseFloat(dd.toFixed(2)) };
    });
  }, [equityCurve]);

  // ── Monthly returns ──
  const monthlyData = useMemo(() => {
    return MONTHLY_RETURNS.map((ret, i) => {
      const year = START_YEAR + Math.floor(i / 12);
      const month = i % 12;
      return { label: `${MONTH_LABELS[month]} '${String(year).slice(2)}`, ret, year };
    });
  }, []);

  const displayedTrades = showAllTrades ? TRADES : TRADES.slice(0, 10);
  const visibleTicks = equityCurve.filter((_, i) => i % 15 === 0).map((p) => p.date);

  return (
    <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>

      {/* ── Left config panel ── */}
      <div className="w-52 shrink-0 border-r border-border bg-bg-primary flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-0.5">Configuration</div>
          <div className="text-[10px] text-text-3">Backtest parameters</div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {/* Asset */}
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Asset</label>
            <select value={asset} onChange={(e) => setAsset(e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded-lg px-2.5 py-2 text-[11px] font-mono text-text-1 outline-none cursor-pointer">
              {ASSETS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>

          {/* Timeframe */}
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Timeframe</label>
            <div className="flex gap-1 flex-wrap">
              {TIMEFRAMES.map((tf) => (
                <button key={tf} onClick={() => setTimeframe(tf)}
                  className="flex-1 py-1.5 rounded-lg text-[10px] font-mono font-medium transition-all cursor-pointer"
                  style={timeframe === tf ? { background: "rgba(91,140,255,0.2)", color: "#5B8CFF", border: "1px solid rgba(91,140,255,0.3)" } : { background: "transparent", color: "#8B98A9", border: "1px solid rgba(255,255,255,0.06)" }}>
                  {tf}
                </button>
              ))}
            </div>
          </div>

          {/* Strategy */}
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Strategy</label>
            <select value={strategy} onChange={(e) => setStrategy(e.target.value)}
              className="w-full bg-bg-elevated border border-border rounded-lg px-2.5 py-2 text-[11px] text-text-1 outline-none cursor-pointer">
              {STRATEGIES.map((s) => <option key={s}>{s}</option>)}
            </select>
          </div>

          {/* Date Range */}
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Date Range</label>
            <div className="flex items-center gap-1.5">
              <input type="text" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
                className="flex-1 bg-bg-elevated border border-border rounded-lg px-2 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40 text-center" />
              <span className="text-text-3 text-[10px]">—</span>
              <input type="text" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
                className="flex-1 bg-bg-elevated border border-border rounded-lg px-2 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40 text-center" />
            </div>
          </div>

          {/* Capital */}
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Initial Capital</label>
            <div className="relative">
              <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-text-3 text-[11px]">$</span>
              <input type="text" value={capital} onChange={(e) => setCapital(e.target.value)}
                className="w-full bg-bg-elevated border border-border rounded-lg pl-6 pr-2.5 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40" />
            </div>
          </div>

          {/* Risk / Fees / Slippage */}
          {[
            { label: "Risk Per Trade", value: risk, set: setRisk, suffix: "%" },
            { label: "Fees", value: fees, set: setFees, suffix: "%" },
            { label: "Slippage", value: slippage, set: setSlippage, suffix: "%" },
          ].map(({ label, value, set, suffix }) => (
            <div key={label}>
              <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">{label}</label>
              <div className="relative">
                <input type="text" value={value} onChange={(e) => set(e.target.value)}
                  className="w-full bg-bg-elevated border border-border rounded-lg px-2.5 pr-7 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40" />
                <span className="absolute right-2.5 top-1/2 -translate-y-1/2 text-text-3 text-[11px]">{suffix}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Run button */}
        <div className="p-4 border-t border-border">
          {isRunning && (
            <div className="mb-3">
              <div className="flex justify-between text-[9px] font-mono text-text-3 mb-1">
                <span>Running backtest...</span>
                <span>{Math.round(progress)}%</span>
              </div>
              <div className="h-1 rounded-full bg-bg-elevated overflow-hidden">
                <div className="h-full rounded-full transition-all" style={{ width: `${progress}%`, background: "#5B8CFF" }} />
              </div>
            </div>
          )}
          <button
            onClick={runBacktest}
            disabled={isRunning}
            className="w-full py-2.5 rounded-xl text-[11px] font-semibold tracking-widest uppercase transition-all cursor-pointer disabled:opacity-60"
            style={{ background: isRunning ? "rgba(91,140,255,0.15)" : "#5B8CFF", color: "white" }}
          >
            {isRunning ? "Running..." : "Run Backtest"}
          </button>
        </div>
      </div>

      {/* ── Main area ── */}
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

        {/* Header */}
        <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
          <div className="flex items-start justify-between">
            <div>
              <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">Strategy Lab</h1>
              <p className="text-[12px] text-text-3 mt-0.5">Test Aureon signals against historical market data.</p>
            </div>
            {hasRun && (
              <div className="flex items-center gap-2 text-[10px] shrink-0">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-bull" />
                  <span className="text-text-2 font-mono">{asset} · {timeframe} · {strategy}</span>
                </div>
                <div className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-text-3 font-mono">{dateFrom} — {dateTo}</div>
              </div>
            )}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
          {!hasRun && !isRunning ? (
            <div className="flex-1 flex items-center justify-center h-full">
              <div className="text-center">
                <div className="text-4xl mb-4 opacity-20">↺</div>
                <p className="text-[14px] text-text-3">Configure parameters and click Run Backtest</p>
              </div>
            </div>
          ) : (
            <div className="p-6 flex flex-col gap-6">

              {/* ── Metrics row ── */}
              <div className="grid grid-cols-6 gap-3">
                <MetricTile label="Net Return" value="+48.2%" sub="$100K → $148.2K" color="#16C784" />
                <MetricTile label="Win Rate" value="61.8%" sub="264W / 164L" color="#5B8CFF" />
                <MetricTile label="Profit Factor" value="1.73" sub="Gross P / Gross L" color="#F5A524" />
                <MetricTile label="Max Drawdown" value="−13.4%" sub="Peak: $139.2K" color="#EA3943" />
                <MetricTile label="Sharpe Ratio" value="1.48" sub="Risk-adjusted return" color="#16C784" />
                <MetricTile label="Total Trades" value="428" sub="Avg 8.6 / month" />
              </div>

              {/* ── Secondary metrics ── */}
              <div className="grid grid-cols-6 gap-3">
                {[
                  { label: "Avg Win", value: "+$312", color: "#16C784" },
                  { label: "Avg Loss", value: "−$180", color: "#EA3943" },
                  { label: "Best Trade", value: "+$812", color: "#16C784" },
                  { label: "Worst Trade", value: "−$421", color: "#EA3943" },
                  { label: "Avg Hold Time", value: "18.4h", color: undefined },
                  { label: "Calmar Ratio", value: "3.59", color: "#5B8CFF" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="bg-bg-elevated/50 border border-border/60 rounded-xl p-3">
                    <div className="text-[8px] uppercase tracking-widest text-text-3 font-medium mb-1">{label}</div>
                    <div className="text-[14px] font-mono font-semibold" style={{ color: color ?? "#F5F7FA" }}>{value}</div>
                  </div>
                ))}
              </div>

              {/* ── Equity curve ── */}
              <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-semibold text-text-1">Portfolio Equity Curve</div>
                    <div className="text-[9px] text-text-3 font-mono mt-0.5">{dateFrom} — {dateTo} · {asset} · {timeframe}</div>
                  </div>
                  <div className="flex items-center gap-4 text-[9px]">
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-0.5 rounded" style={{ background: "#5B8CFF" }} />
                      <span className="text-text-3">Aureon Strategy</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <div className="w-6 h-0.5 rounded" style={{ background: "rgba(245,165,36,0.5)" }} />
                      <span className="text-text-3">BTC Buy &amp; Hold</span>
                    </div>
                  </div>
                </div>
                <div style={{ height: 240 }}>
                  <ResponsiveContainer width="100%" height={240}>
                    <AreaChart data={equityCurve} margin={{ top: 12, right: 20, bottom: 0, left: 0 }}>
                      <defs>
                        <linearGradient id="equityGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.25} />
                          <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0.01} />
                        </linearGradient>
                        <linearGradient id="benchGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#F5A524" stopOpacity={0.12} />
                          <stop offset="100%" stopColor="#F5A524" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                      <XAxis dataKey="date" ticks={visibleTicks} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={(v) => `$${(v / 1000).toFixed(0)}K`} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={46} />
                      <Tooltip content={<EquityTooltip />} />
                      <ReferenceLine y={100000} stroke="rgba(255,255,255,0.1)" strokeDasharray="4 4" />
                      <Area type="monotone" dataKey="benchmark" name="BTC Buy & Hold" stroke="rgba(245,165,36,0.45)" strokeWidth={1.5} fill="url(#benchGrad)" dot={false} />
                      <Area type="monotone" dataKey="equity" name="Aureon Strategy" stroke="#5B8CFF" strokeWidth={2} fill="url(#equityGrad)" dot={false} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* ── Secondary charts row ── */}
              <div className="grid grid-cols-3 gap-4">

                {/* Drawdown */}
                <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-border">
                    <div className="text-[10px] font-semibold text-text-1">Drawdown</div>
                    <div className="text-[8px] text-text-3 font-mono">Max: −13.4%</div>
                  </div>
                  <div style={{ height: 120 }}>
                    <ResponsiveContainer width="100%" height={120}>
                      <AreaChart data={drawdownCurve} margin={{ top: 8, right: 12, bottom: 0, left: 0 }}>
                        <defs>
                          <linearGradient id="ddGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#EA3943" stopOpacity={0.3} />
                            <stop offset="100%" stopColor="#EA3943" stopOpacity={0.02} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.03)" vertical={false} />
                        <XAxis dataKey="date" hide />
                        <YAxis tickFormatter={(v) => `${v.toFixed(0)}%`} tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={36} />
                        <Tooltip content={<DrawdownTooltip />} />
                        <Area type="monotone" dataKey="drawdown" stroke="#EA3943" strokeWidth={1.5} fill="url(#ddGrad)" dot={false} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Monthly returns */}
                <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-border">
                    <div className="text-[10px] font-semibold text-text-1">Monthly Returns</div>
                    <div className="text-[8px] text-text-3 font-mono">{monthlyData.filter((m) => m.ret > 0).length} positive / {monthlyData.filter((m) => m.ret < 0).length} negative months</div>
                  </div>
                  <div style={{ height: 120 }}>
                    <ResponsiveContainer width="100%" height={120}>
                      <BarChart data={monthlyData} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                        <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.03)" vertical={false} />
                        <XAxis dataKey="label" hide />
                        <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={32} />
                        <Tooltip content={<MonthlyTooltip />} />
                        <ReferenceLine y={0} stroke="rgba(255,255,255,0.1)" />
                        <Bar dataKey="ret" radius={[2, 2, 0, 0]} maxBarSize={8}>
                          {monthlyData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.ret >= 0 ? "#16C784" : "#EA3943"} fillOpacity={0.8} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Win/Loss distribution */}
                <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-border">
                    <div className="text-[10px] font-semibold text-text-1">P&amp;L Distribution</div>
                    <div className="text-[8px] text-text-3 font-mono">Trade return buckets · 428 total</div>
                  </div>
                  <div style={{ height: 120 }}>
                    <ResponsiveContainer width="100%" height={120}>
                      <BarChart data={WIN_LOSS_BINS} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                        <CartesianGrid strokeDasharray="2 4" stroke="rgba(255,255,255,0.03)" vertical={false} />
                        <XAxis dataKey="range" tick={{ fill: "#657286", fontSize: 7, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                        <YAxis tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={24} />
                        <Tooltip formatter={(v: number, _: string, props: { payload: { range: string } }) => [v, props.payload.range]} contentStyle={{ background: "#0F1520", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 8, fontSize: 10 }} labelStyle={{ display: "none" }} />
                        <Bar dataKey="count" radius={[2, 2, 0, 0]}>
                          {WIN_LOSS_BINS.map((entry, index) => (
                            <Cell key={`dist-${index}`} fill={entry.type === "win" ? "#16C784" : "#EA3943"} fillOpacity={0.75} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              {/* ── Trade history ── */}
              <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
                <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                  <div>
                    <div className="text-[11px] font-semibold text-text-1">Trade History</div>
                    <div className="text-[9px] text-text-3 font-mono mt-0.5">Most recent {showAllTrades ? TRADES.length : 10} of 428 trades</div>
                  </div>
                  <button onClick={() => setShowAllTrades(!showAllTrades)}
                    className="text-[10px] text-blue hover:underline cursor-pointer font-mono">
                    {showAllTrades ? "Show fewer" : "Show all sample trades"}
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        {["Date", "Direction", "Entry", "Exit", "P/L ($)", "P/L (%)", "R:R", "Duration", "Signal", "Result"].map((col) => (
                          <th key={col} className="text-left px-4 py-2.5 text-[8px] uppercase tracking-widest text-text-3 font-semibold whitespace-nowrap">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {displayedTrades.map((trade) => (
                        <tr key={trade.id} className="border-b border-border/40 hover:bg-bg-secondary/30 transition-colors">
                          <td className="px-4 py-2.5 text-[10px] font-mono text-text-3 whitespace-nowrap">{trade.date}</td>
                          <td className="px-4 py-2.5">
                            <span className="text-[10px] font-semibold font-mono" style={{ color: trade.direction === "LONG" ? "#16C784" : "#EA3943" }}>
                              {trade.direction === "LONG" ? "▲ " : "▼ "}{trade.direction}
                            </span>
                          </td>
                          <td className="px-4 py-2.5 text-[10px] font-mono text-text-2">${trade.entry.toLocaleString()}</td>
                          <td className="px-4 py-2.5 text-[10px] font-mono text-text-2">${trade.exit.toLocaleString()}</td>
                          <td className="px-4 py-2.5 text-[10px] font-mono font-semibold" style={{ color: trade.pl >= 0 ? "#16C784" : "#EA3943" }}>
                            {trade.pl >= 0 ? "+" : ""}${trade.pl.toFixed(0)}
                          </td>
                          <td className="px-4 py-2.5 text-[10px] font-mono font-semibold" style={{ color: trade.plPct >= 0 ? "#16C784" : "#EA3943" }}>
                            {trade.plPct >= 0 ? "+" : ""}{trade.plPct.toFixed(2)}%
                          </td>
                          <td className="px-4 py-2.5 text-[10px] font-mono text-text-2">{trade.rr}</td>
                          <td className="px-4 py-2.5 text-[10px] font-mono text-text-3">{trade.duration}</td>
                          <td className="px-4 py-2.5 text-[9px] text-text-3 whitespace-nowrap">{trade.signal}</td>
                          <td className="px-4 py-2.5">
                            <span className="text-[9px] px-2 py-0.5 rounded font-semibold" style={trade.result === "Win"
                              ? { background: "rgba(22,199,132,0.1)", color: "#16C784", border: "1px solid rgba(22,199,132,0.2)" }
                              : { background: "rgba(234,57,67,0.1)", color: "#EA3943", border: "1px solid rgba(234,57,67,0.2)" }}>
                              {trade.result}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Disclaimer */}
              <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-warn/20 bg-warn/5">
                <span className="text-warn text-[14px] shrink-0 mt-0.5">⚠</span>
                <p className="text-[10px] text-text-3 leading-relaxed">
                  <strong className="text-warn font-semibold">Disclaimer: </strong>
                  Backtested performance results are hypothetical and do not reflect actual trading. Past performance does not guarantee future results. Backtests are subject to look-ahead bias, survivorship bias, and overfitting. Results assume no market impact from position sizing. All figures shown are for research and educational purposes only and do not constitute financial advice or a solicitation to trade.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Right info panel ── */}
      <div className="w-52 shrink-0 border-l border-border bg-bg-primary flex flex-col overflow-hidden">
        <div className="px-4 py-3 border-b border-border">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">Model Info</div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">

          {/* Model */}
          <div>
            <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Active Model</div>
            <div className="bg-bg-elevated border border-border rounded-xl p-3">
              <div className="flex items-center gap-1.5 mb-2">
                <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
                <span className="text-[11px] font-semibold text-blue">Aureon Ensemble</span>
              </div>
              <div className="text-[9px] font-mono text-text-3 mb-1">Version 0.8</div>
              <p className="text-[9px] text-text-3 leading-relaxed">7-model ensemble combining technical, macro, on-chain, and sentiment signals with stacked generalization.</p>
            </div>
          </div>

          {/* Periods */}
          <div>
            <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Periods</div>
            <div className="flex flex-col gap-1.5">
              {[
                { label: "Training Period", value: "2022 — 2025", color: "#5B8CFF" },
                { label: "Test Period",     value: "2026 (YTD)",  color: "#16C784" },
              ].map(({ label, value, color }) => (
                <div key={label} className="bg-bg-elevated border border-border rounded-lg p-2.5">
                  <div className="text-[8px] text-text-3 uppercase tracking-widest font-medium mb-1">{label}</div>
                  <div className="text-[11px] font-mono font-semibold" style={{ color }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Walk-forward */}
          <div>
            <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Walk-Forward</div>
            <div className="bg-bg-elevated border border-border rounded-lg p-2.5">
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] text-text-2">Status</span>
                <span className="text-[9px] px-2 py-0.5 rounded font-semibold" style={{ background: "rgba(22,199,132,0.1)", color: "#16C784", border: "1px solid rgba(22,199,132,0.2)" }}>Enabled</span>
              </div>
              <div className="text-[9px] text-text-3 leading-relaxed">3-month rolling windows with 1-month forward test, optimized quarterly.</div>
            </div>
          </div>

          {/* Model components */}
          <div>
            <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Ensemble Components</div>
            <div className="flex flex-col gap-1.5">
              {[
                { name: "Technical Model",   weight: 28 },
                { name: "Macro Model",       weight: 22 },
                { name: "On-Chain Model",    weight: 20 },
                { name: "Sentiment NLP",     weight: 15 },
                { name: "Regime Classifier", weight: 15 },
              ].map(({ name, weight }) => (
                <div key={name}>
                  <div className="flex justify-between text-[9px] mb-0.5">
                    <span className="text-text-3">{name}</span>
                    <span className="text-text-2 font-mono">{weight}%</span>
                  </div>
                  <div className="h-1 rounded-full bg-bg-secondary overflow-hidden">
                    <div className="h-full rounded-full bg-blue/50" style={{ width: `${weight * 3}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Signal stats */}
          <div>
            <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Signal Quality</div>
            <div className="flex flex-col gap-0 divide-y divide-border/50">
              {[
                { label: "Avg Score",      value: "74.2" },
                { label: "Score > 80",     value: "31%" },
                { label: "Avg Prob",       value: "67.4%" },
                { label: "Model Agreement", value: "4.2/5" },
              ].map(({ label, value }) => (
                <div key={label} className="flex justify-between py-2 text-[10px]">
                  <span className="text-text-3">{label}</span>
                  <span className="font-mono text-text-2">{value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
