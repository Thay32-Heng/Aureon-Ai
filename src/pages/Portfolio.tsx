import React, { useState, useMemo } from "react";
import {
  AreaChart, Area, PieChart, Pie,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, ReferenceLine, Cell,
} from "recharts";

// ─── Types ────────────────────────────────────────────────────────────────────

interface Position {
  id: string;
  asset: string;
  category: string;
  side: "LONG" | "SHORT";
  qty: number;
  qtyUnit: string;
  entryPrice: number;
  currentPrice: number;
  entryDate: string;
  risk: "low" | "medium" | "high";
}

// ─── Static data ──────────────────────────────────────────────────────────────

const INITIAL_POSITIONS: Position[] = [
  { id:"p1", asset:"BTC/USD",  category:"Crypto",      side:"LONG",  qty:0.50,  qtyUnit:"BTC",   entryPrice:104200, currentPrice:112450, entryDate:"Mar 14, 2026", risk:"medium" },
  { id:"p2", asset:"ETH/USD",  category:"Crypto",      side:"LONG",  qty:2.00,  qtyUnit:"ETH",   entryPrice:3800,   currentPrice:4120,   entryDate:"Apr 02, 2026", risk:"medium" },
  { id:"p3", asset:"XAU/USD",  category:"Commodities", side:"LONG",  qty:10,    qtyUnit:"oz",    entryPrice:3200,   currentPrice:3350,   entryDate:"Jan 08, 2026", risk:"low"    },
  { id:"p4", asset:"NVDA",     category:"Stocks",      side:"LONG",  qty:15,    qtyUnit:"sh",    entryPrice:820,    currentPrice:892.40, entryDate:"Feb 20, 2026", risk:"high"   },
  { id:"p5", asset:"EUR/USD",  category:"Forex",       side:"SHORT", qty:10000, qtyUnit:"EUR",   entryPrice:1.0780, currentPrice:1.0712, entryDate:"May 01, 2026", risk:"low"    },
];

const PIE_DATA = [
  { name:"BTC",   value:44.8, color:"#F7931A" },
  { name:"Gold",  value:26.7, color:"#FFD700" },
  { name:"NVDA",  value:10.7, color:"#76B900" },
  { name:"Cash",  value:11.3, color:"#4B5A6B" },
  { name:"ETH",   value:4.7,  color:"#627EEA" },
  { name:"Other", value:1.8,  color:"#5B8CFF" },
];

const PERF_BREAKDOWN = [
  { label:"Crypto",      allocation:49.5, returnPct:+7.9,  pl:+4765, risk:"medium", color:"#A855F7" },
  { label:"Commodities", allocation:26.7, returnPct:+4.7,  pl:+1500, risk:"low",    color:"#F97316" },
  { label:"Stocks",      allocation:10.7, returnPct:+8.8,  pl:+1086, risk:"high",   color:"#16C784" },
  { label:"Forex",       allocation:5.4,  returnPct:+0.63, pl:+68,   risk:"low",    color:"#22D3EE" },
  { label:"Cash",        allocation:11.3, returnPct:0,     pl:0,     risk:"none",   color:"#4B5A6B" },
];

const CORR_ASSETS = ["BTC","ETH","Gold","NVDA","Cash"];
const CORR_MATRIX = [
  [1.00, 0.82, 0.24, 0.61, 0.00],
  [0.82, 1.00, 0.18, 0.54, 0.00],
  [0.24, 0.18, 1.00, 0.12, 0.00],
  [0.61, 0.54, 0.12, 1.00, 0.00],
  [0.00, 0.00, 0.00, 0.00, 1.00],
];

const STRESS_SCENARIOS = [
  { id:"crash",      label:"Market Crash",    icon:"📉", impact:-32.4, range:[-28,-41], prob:8,  drivers:["Equity -40%","BTC -55%","Gold +12%","DXY +8%"]    },
  { id:"crypto",     label:"Crypto Crash",    icon:"₿",  impact:-28.1, range:[-22,-36], prob:15, drivers:["BTC -60%","ETH -65%","Gold flat","Stocks -8%"]    },
  { id:"usd",        label:"USD Strength",    icon:"💵", impact:-7.8,  range:[-5,-12],  prob:28, drivers:["DXY +8%","Gold -6%","BTC -10%","EUR -5%"]         },
  { id:"inflation",  label:"Inflation Shock", icon:"🔥", impact:-14.2, range:[-10,-19], prob:22, drivers:["Rates +150bps","Bonds -15%","Gold +8%","Stocks -20%"] },
  { id:"ratehike",   label:"Rate Hike",       icon:"📈", impact:-11.8, range:[-8,-16],  prob:18, drivers:["10Y yield +1%","Growth stocks -25%","Gold -5%"]    },
  { id:"riskoff",    label:"Risk-Off",        icon:"🛡",  impact:-18.6, range:[-14,-24], prob:20, drivers:["VIX +80%","DXY +5%","Gold +10%","BTC -30%"]       },
];

// ─── Deterministic chart data generation ─────────────────────────────────────

type Period = "1D" | "1W" | "1M" | "3M" | "6M" | "1Y" | "All";

const PERIOD_CONFIG: Record<Period, { n: number; startValue: number; benchStart: number; labels: string[] }> = {
  "1D":  { n:24, startValue:123140, benchStart:126200, labels: Array.from({length:24},(_,i)=>`${String(i).padStart(2,"0")}:00`) },
  "1W":  { n:7,  startValue:120800, benchStart:121500, labels:["Mon","Tue","Wed","Thu","Fri","Sat","Sun"] },
  "1M":  { n:30, startValue:115200, benchStart:113800, labels: Array.from({length:30},(_,i)=>`Aug ${i+1}`) },
  "3M":  { n:13, startValue:118400, benchStart:116200, labels:["Jun","","","Jul","","","","Aug","","","","","Now"] },
  "6M":  { n:26, startValue:112600, benchStart:108400, labels:["Mar","","Apr","","May","","Jun","","Jul","","Aug","","","","","","","","","","","","","","","Now"] },
  "1Y":  { n:52, startValue:105200, benchStart:98400,  labels: Array.from({length:52},(_,i)=>i%8===0?`W${i+1}`:"") },
  "All": { n:54, startValue:100000, benchStart:100000, labels: Array.from({length:54},(_,i)=>i%9===0?["Feb'25","May'25","Aug'25","Nov'25","Feb'26","May'26","Aug'26"][Math.floor(i/9)]:"") },
};

function genEquityData(period: Period) {
  const { n, startValue, benchStart, labels } = PERIOD_CONFIG[period];
  const endValue = 125480;
  const benchEnd = 163200;

  return Array.from({ length: n }, (_, i) => {
    const t = i / (n - 1);
    const pNoise = Math.sin(i * 1.84 + 0.4) * 400 + Math.sin(i * 4.12) * 180;
    const portfolio = startValue + (endValue - startValue) * t + pNoise;

    const bNoise = Math.sin(i * 2.21 + 1.2) * 900 + Math.sin(i * 5.83 + 0.8) * 450;
    const benchmark = benchStart + (benchEnd - benchStart) * t + bNoise;

    return {
      label: labels[i] ?? "",
      portfolio: Math.round(Math.max(90000, portfolio)),
      benchmark: Math.round(Math.max(80000, benchmark)),
    };
  });
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const riskColor = { low:"#16C784", medium:"#F5A524", high:"#EA3943", none:"#4B5A6B" };

function fmt$(n: number, decimals = 0) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}
function fmtPct(n: number) { return (n >= 0 ? "+" : "") + n.toFixed(2) + "%"; }
function fmtPl(n: number) { return (n >= 0 ? "+" : "") + fmt$(Math.abs(n)); }

function corrColor(v: number) {
  if (v >= 0.9) return "#3730A3";
  if (v >= 0.7) return "#4338CA";
  if (v >= 0.5) return "#4F46E5";
  if (v >= 0.3) return "#6366F1";
  if (v >= 0.1) return "#2a3a4a";
  if (v <= -0.3) return "#7F1D1D";
  return "#1a2235";
}

// ─── Add Position modal ───────────────────────────────────────────────────────

const ASSET_OPTIONS = ["BTC/USD","ETH/USD","SOL/USD","XAU/USD","XAG/USD","WTI","EUR/USD","GBP/USD","USD/JPY","SPX","NDX","NVDA","AAPL","TSLA"];

function AddPositionModal({ onAdd, onClose }: {
  onAdd: (p: Position) => void; onClose: () => void;
}) {
  const [asset,  setAsset]  = useState("BTC/USD");
  const [side,   setSide]   = useState<"LONG" | "SHORT">("LONG");
  const [qty,    setQty]    = useState("");
  const [entry,  setEntry]  = useState("");
  const [date,   setDate]   = useState("2026-08-18");

  function submit() {
    if (!qty || !entry) return;
    onAdd({
      id: "p" + Date.now(),
      asset, category: "Manual",
      side, qty: parseFloat(qty),
      qtyUnit: asset.split("/")[0],
      entryPrice: parseFloat(entry),
      currentPrice: parseFloat(entry) * 1.03,
      entryDate: date, risk: "medium",
    });
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[400px] bg-bg-elevated border border-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-text-1">Add Position</h2>
          <button onClick={onClose} className="text-text-3 hover:text-text-1 cursor-pointer text-lg">×</button>
        </div>
        <div className="px-5 py-4 flex flex-col gap-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Asset</label>
              <select value={asset} onChange={(e) => setAsset(e.target.value)}
                className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none">
                {ASSET_OPTIONS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Side</label>
              <div className="flex gap-1">
                {(["LONG","SHORT"] as const).map((s) => (
                  <button key={s} onClick={() => setSide(s)}
                    className="flex-1 py-2 rounded-lg text-[11px] font-semibold transition-all cursor-pointer border"
                    style={side === s ? { background: s === "LONG" ? "rgba(22,199,132,0.15)" : "rgba(234,57,67,0.15)", color: s === "LONG" ? "#16C784" : "#EA3943", borderColor: s === "LONG" ? "rgba(22,199,132,0.3)" : "rgba(234,57,67,0.3)" } : { background: "transparent", color: "#657286", borderColor: "rgba(255,255,255,0.06)" }}>
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Quantity</label>
              <input type="number" value={qty} onChange={(e) => setQty(e.target.value)} placeholder="0.00"
                className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40" />
            </div>
            <div>
              <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Entry Price</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-3 text-[10px]">$</span>
                <input type="number" value={entry} onChange={(e) => setEntry(e.target.value)} placeholder="0.00"
                  className="w-full bg-bg-secondary border border-border rounded-lg pl-6 pr-3 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40" />
              </div>
            </div>
          </div>
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Entry Date</label>
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)}
              className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40" />
          </div>
          <div className="pt-1 text-[9px] text-text-3 bg-bg-secondary rounded-lg px-3 py-2 border border-border/50">
            This is a <strong className="text-text-2">paper / manual position</strong>. No real trades are executed. Live broker integration coming soon.
          </div>
          <button onClick={submit} disabled={!qty || !entry}
            className="w-full py-2.5 rounded-xl text-[12px] font-semibold transition-all cursor-pointer disabled:opacity-40"
            style={{ background: "#5B8CFF", color: "white" }}>
            Add Position
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Broker connect modal ─────────────────────────────────────────────────────

function BrokerModal({ onClose }: { onClose: () => void }) {
  const brokers = [
    { name:"Coinbase",   logo:"₿", status:"Coming Soon" },
    { name:"Binance",    logo:"⬡", status:"Coming Soon" },
    { name:"Interactive Brokers", logo:"◈", status:"Coming Soon" },
    { name:"Alpaca",     logo:"◎", status:"Coming Soon" },
    { name:"Kraken",     logo:"✦", status:"Coming Soon" },
  ];
  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[420px] bg-bg-elevated border border-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-text-1">Connect Broker</h2>
          <button onClick={onClose} className="text-text-3 hover:text-text-1 cursor-pointer text-lg">×</button>
        </div>
        <div className="px-5 py-4">
          <div className="text-[11px] text-text-3 mb-4 leading-relaxed">Live broker integrations are coming soon. You can track positions manually in the meantime using the paper trading mode.</div>
          <div className="flex flex-col gap-2">
            {brokers.map((b) => (
              <div key={b.name} className="flex items-center justify-between px-3 py-2.5 rounded-xl bg-bg-secondary border border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-bg-elevated flex items-center justify-center text-text-3">{b.logo}</div>
                  <span className="text-[12px] font-medium text-text-2">{b.name}</span>
                </div>
                <span className="text-[9px] px-2 py-0.5 rounded bg-bg-elevated border border-border text-text-3 font-mono">{b.status}</span>
              </div>
            ))}
          </div>
          <button onClick={onClose} className="w-full mt-4 py-2.5 rounded-xl text-[11px] font-medium bg-bg-secondary border border-border text-text-2 hover:text-text-1 transition-colors cursor-pointer">
            Close
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Custom chart tooltip ─────────────────────────────────────────────────────

function PortfolioTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2.5 shadow-xl min-w-[160px]">
      {label && <div className="text-[9px] text-text-3 font-mono mb-2">{label}</div>}
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-6 text-[10px] font-mono mb-1 last:mb-0">
          <span className="text-text-3">{p.name}</span>
          <span className="font-semibold text-text-1">{fmt$(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

// ─── Metric tile ──────────────────────────────────────────────────────────────

function BigTile({ label, main, sub, color, badge }: {
  label: string; main: string; sub?: string; color?: string; badge?: { text: string; color: string; bg: string };
}) {
  return (
    <div className="bg-bg-elevated border border-border rounded-xl p-5 flex flex-col gap-2">
      <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{label}</div>
      <div className="text-[26px] font-mono font-semibold leading-none" style={{ color: color ?? "#F5F7FA" }}>{main}</div>
      <div className="flex items-center gap-2">
        {sub && <span className="text-[10px] font-mono text-text-3">{sub}</span>}
        {badge && <span className="text-[9px] px-2 py-0.5 rounded-md font-semibold" style={{ color: badge.color, background: badge.bg }}>{badge.text}</span>}
      </div>
    </div>
  );
}

// ─── Positions table ──────────────────────────────────────────────────────────

function PositionsTable({ positions, onRemove }: { positions: Position[]; onRemove: (id: string) => void }) {
  return (
    <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div>
          <div className="text-[12px] font-semibold text-text-1">Open Positions</div>
          <div className="text-[9px] text-text-3 font-mono mt-0.5">{positions.length} positions · Paper / Manual tracking</div>
        </div>
        <div className="text-[9px] text-text-3 font-mono flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-warn" />
          Paper Trading Mode
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="border-b border-border">
              {["Asset","Side","Qty","Entry","Current","Mkt Value","P/L","P/L %","Weight","Risk",""].map((col) => (
                <th key={col} className="text-left px-4 py-2.5 text-[8px] uppercase tracking-widest text-text-3 font-semibold whitespace-nowrap">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {positions.map((p) => {
              const mv = p.side === "LONG"
                ? p.qty * p.currentPrice
                : p.qty * (p.entryPrice - p.currentPrice + p.entryPrice);
              const cost = p.qty * p.entryPrice;
              const pl = p.side === "LONG"
                ? p.qty * (p.currentPrice - p.entryPrice)
                : p.qty * (p.entryPrice - p.currentPrice);
              const plPct = (pl / cost) * 100;
              const totalMv = positions.reduce((a, pos) => a + pos.qty * pos.currentPrice, 0);
              const weight = (mv / totalMv) * 100;
              const rc = riskColor[p.risk];
              const isPos = pl >= 0;

              return (
                <tr key={p.id} className="border-b border-border/40 hover:bg-bg-secondary/20 transition-colors group">
                  <td className="px-4 py-3">
                    <div className="text-[12px] font-mono font-semibold text-text-1">{p.asset}</div>
                    <div className="text-[9px] text-text-3">{p.category} · {p.entryDate}</div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[10px] font-semibold px-2 py-0.5 rounded-md"
                      style={{ color: p.side === "LONG" ? "#16C784" : "#EA3943", background: p.side === "LONG" ? "rgba(22,199,132,0.1)" : "rgba(234,57,67,0.1)" }}>
                      {p.side === "LONG" ? "▲" : "▼"} {p.side}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-text-2">{p.qty} {p.qtyUnit}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-text-2">{fmt$(p.entryPrice, p.entryPrice < 10 ? 4 : 0)}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-text-1">{fmt$(p.currentPrice, p.currentPrice < 10 ? 4 : 0)}</td>
                  <td className="px-4 py-3 font-mono text-[12px] font-semibold text-text-1">{fmt$(mv)}</td>
                  <td className="px-4 py-3 font-mono text-[12px] font-semibold" style={{ color: isPos ? "#16C784" : "#EA3943" }}>
                    {fmtPl(pl)}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded-lg"
                      style={{ color: isPos ? "#16C784" : "#EA3943", background: isPos ? "rgba(22,199,132,0.1)" : "rgba(234,57,67,0.1)" }}>
                      {fmtPct(plPct)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1.5">
                      <div className="w-10 h-1.5 rounded-full bg-bg-secondary overflow-hidden">
                        <div className="h-full rounded-full bg-blue/50" style={{ width: `${weight}%` }} />
                      </div>
                      <span className="text-[10px] font-mono text-text-2">{weight.toFixed(1)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-[9px] font-semibold capitalize" style={{ color: rc }}>{p.risk}</span>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => onRemove(p.id)}
                      className="opacity-0 group-hover:opacity-100 text-text-3 hover:text-bear transition-all cursor-pointer text-[11px]">✕</button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ─── Correlation matrix ───────────────────────────────────────────────────────

function CorrelationMatrix() {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2.5">Correlation Matrix</div>
      <div className="overflow-x-auto">
        <table className="border-collapse text-center">
          <thead>
            <tr>
              <th className="w-8" />
              {CORR_ASSETS.map((a) => (
                <th key={a} className="text-[8px] font-mono text-text-3 px-1 pb-1 font-medium w-10">{a}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CORR_MATRIX.map((row, ri) => (
              <tr key={CORR_ASSETS[ri]}>
                <td className="text-[8px] font-mono text-text-3 pr-1 text-right font-medium">{CORR_ASSETS[ri]}</td>
                {row.map((v, ci) => (
                  <td key={ci} className="p-0.5">
                    <div className="w-9 h-9 rounded-md flex items-center justify-center text-[9px] font-mono font-semibold"
                      style={{ background: corrColor(v), color: v >= 0.4 ? "#c7d3e8" : v === 1 ? "#fff" : "#657286" }}>
                      {v.toFixed(2)}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="flex items-center gap-2 mt-2">
          <div className="h-1.5 w-24 rounded-full" style={{ background: "linear-gradient(to right, #1a2235, #4338CA)" }} />
          <div className="flex justify-between w-24 text-[8px] text-text-3 font-mono">
            <span>0.0</span><span>1.0</span>
          </div>
          <span className="text-[8px] text-text-3">Positive correlation</span>
        </div>
      </div>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Portfolio() {
  const [positions,     setPositions]     = useState<Position[]>(INITIAL_POSITIONS);
  const [period,        setPeriod]        = useState<Period>("6M");
  const [showAddPos,    setShowAddPos]    = useState(false);
  const [showBroker,    setShowBroker]    = useState(false);
  const [activeStress,  setActiveStress]  = useState<string | null>(null);
  const [toast,         setToast]         = useState<string | null>(null);
  const [analysisTab,   setAnalysisTab]   = useState<"overview"|"risk"|"diversify"|"stress">("overview");

  const chartData = useMemo(() => genEquityData(period), [period]);
  const ticks = useMemo(() => chartData.filter((d) => d.label !== "").map((d) => d.label).slice(0, 7), [chartData]);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  const totalPl   = positions.reduce((a, p) => a + p.qty * (p.side === "LONG" ? p.currentPrice - p.entryPrice : p.entryPrice - p.currentPrice), 0);
  const totalMv   = positions.reduce((a, p) => a + p.qty * p.currentPrice, 0) + 14129;
  const todayPl   = +2340;
  const todayPct  = +1.90;
  const totalRet  = +25.48;

  const activeScenario = STRESS_SCENARIOS.find((s) => s.id === activeStress);

  const AI_INSIGHTS: Record<string, string> = {
    overview: "Your portfolio is moderately concentrated in crypto assets, with BTC representing 44.8% of total value. The mixed allocation across Gold, equities, and cash provides partial hedging, though overall portfolio beta remains elevated at approximately 0.68 relative to BTC. Correlation between BTC and ETH has increased to 0.82 over the past 30 days, reducing the diversification benefit of holding both.",
    risk: "Portfolio volatility is estimated at 18.4% annualized, driven primarily by the BTC position which contributes ~44% of total portfolio risk. The current allocation implies a 5% Value-at-Risk of approximately $6,100 on a daily basis. Maximum historical drawdown since inception is -9.2%. Gold (26.7% weight) acts as the primary risk buffer, with a -0.24 correlation to BTC providing meaningful downside protection.",
    diversify: "Potential diversification opportunities include: (1) Reducing BTC concentration from 44.8% to 35% would lower portfolio volatility by an estimated 3.2pp while preserving upside exposure. (2) Adding a small allocation to USD/JPY or other low-correlation forex pairs (ρ < 0.1 vs BTC) would improve the Sharpe ratio. (3) Increasing cash buffer from 11.3% to 15% would reduce max drawdown risk. These are estimates based on historical correlations and may not reflect future market behavior.",
    stress: "Under a Crypto Crash scenario (-60% BTC, -65% ETH), the estimated portfolio impact is -28% to -36%, with Gold providing the primary buffer. The NVDA and EUR/USD SHORT positions would partially offset crypto losses. Under a Market Crash scenario, the portfolio would experience broader pressure across all risk assets, with only Gold and the EUR/USD SHORT likely to gain. Scenario estimates are probabilistic and should not be treated as forecasts.",
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

      {/* ── Header ── */}
      <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">Portfolio</h1>
            <p className="text-[12px] text-text-3 mt-0.5">Monitor performance, exposure and portfolio risk.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-[10px]">
              <span className="w-1.5 h-1.5 rounded-full bg-warn animate-pulse" />
              <span className="text-warn font-mono">Paper Trading</span>
            </div>
            <button onClick={() => setShowBroker(true)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:border-blue/30 hover:text-text-1 transition-all cursor-pointer">
              ⊙ Connect Broker
            </button>
            <button onClick={() => showToast("Import feature coming soon — use Add Position for now")}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:border-blue/30 hover:text-text-1 transition-all cursor-pointer">
              ↑ Import Portfolio
            </button>
            <button onClick={() => setShowAddPos(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-semibold cursor-pointer hover:opacity-90 transition-opacity"
              style={{ background: "#5B8CFF", color: "white" }}>
              + Add Position
            </button>
          </div>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        <div className="p-6 flex flex-col gap-6">

          {/* ── Portfolio summary tiles ── */}
          <div className="grid grid-cols-4 gap-4">
            <BigTile label="Total Portfolio Value" main={fmt$(totalMv)} sub="Updated · 09:42 UTC" color="#F5F7FA" />
            <BigTile label="Today's P/L" main={fmtPl(todayPl)} sub={`${fmtPct(todayPct)} today`} color="#16C784" />
            <BigTile label="Total Return" main={fmtPct(totalRet)} sub={`${fmtPl(totalPl)} since inception`} color="#16C784" />
            <BigTile label="Portfolio Risk" main="MEDIUM"
              badge={{ text:"Volatility 18.4%", color:"#F5A524", bg:"rgba(245,165,36,0.1)" }}
              color="#F5A524" />
          </div>

          {/* ── Performance chart ── */}
          <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-border flex items-center justify-between">
              <div>
                <div className="text-[12px] font-semibold text-text-1">Portfolio Performance</div>
                <div className="text-[9px] text-text-3 font-mono mt-0.5">vs BTC Buy-and-Hold benchmark</div>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 text-[9px]">
                  <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 rounded" style={{ background: "#5B8CFF" }} /><span className="text-text-3">Portfolio</span></div>
                  <div className="flex items-center gap-1.5"><div className="w-4 h-0.5 rounded" style={{ background: "rgba(245,165,36,0.5)" }} /><span className="text-text-3">BTC Benchmark</span></div>
                </div>
                {/* Period selector */}
                <div className="flex gap-0.5 bg-bg-secondary border border-border rounded-lg p-0.5">
                  {(["1D","1W","1M","3M","6M","1Y","All"] as Period[]).map((p) => (
                    <button key={p} onClick={() => setPeriod(p)}
                      className="px-2.5 py-1 rounded-md text-[10px] font-mono font-medium transition-all cursor-pointer"
                      style={period === p ? { background: "#5B8CFF", color: "white" } : { color: "#657286" }}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ height: 240 }}>
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={chartData} margin={{ top: 12, right: 20, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="portGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.2} />
                      <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0.01} />
                    </linearGradient>
                    <linearGradient id="benchGrad2" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#F5A524" stopOpacity={0.1} />
                      <stop offset="100%" stopColor="#F5A524" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                  <XAxis dataKey="label" ticks={ticks} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                  <YAxis tickFormatter={(v) => `$${(v/1000).toFixed(0)}K`} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={44} />
                  <Tooltip content={<PortfolioTooltip />} />
                  <Area type="monotone" dataKey="benchmark" name="Benchmark" stroke="rgba(245,165,36,0.5)" strokeWidth={1.5} fill="url(#benchGrad2)" dot={false} />
                  <Area type="monotone" dataKey="portfolio" name="Portfolio" stroke="#5B8CFF" strokeWidth={2.5} fill="url(#portGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* ── Performance breakdown + allocation + risk row ── */}
          <div className="grid grid-cols-3 gap-4">

            {/* Performance breakdown */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <div className="text-[11px] font-semibold text-text-1">Asset Class Breakdown</div>
                <div className="text-[9px] text-text-3 mt-0.5">Allocation, return and P/L by category</div>
              </div>
              <div className="p-4 flex flex-col gap-3">
                {PERF_BREAKDOWN.map((pb) => (
                  <div key={pb.label}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: pb.color }} />
                        <span className="text-[11px] font-medium text-text-1">{pb.label}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[10px] font-mono text-text-3">{pb.allocation.toFixed(1)}%</span>
                        <span className="text-[10px] font-mono font-semibold" style={{ color: pb.returnPct >= 0 ? "#16C784" : "#EA3943" }}>{fmtPct(pb.returnPct)}</span>
                        <span className="text-[10px] font-mono font-semibold w-20 text-right" style={{ color: pb.pl >= 0 ? "#16C784" : "#EA3943" }}>{pb.pl === 0 ? "—" : fmtPl(pb.pl)}</span>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-bg-secondary overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${pb.allocation}%`, backgroundColor: pb.color, opacity: 0.7 }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Asset allocation donut */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <div className="text-[11px] font-semibold text-text-1">Asset Allocation</div>
                <div className="text-[9px] text-text-3 mt-0.5">Portfolio composition by market value</div>
              </div>
              <div className="flex flex-col items-center p-4 gap-3">
                <div style={{ height: 160, width: "100%" }}>
                  <ResponsiveContainer width="100%" height={160}>
                    <PieChart>
                      <Pie data={PIE_DATA} cx="50%" cy="50%" innerRadius={48} outerRadius={70}
                        dataKey="value" paddingAngle={2} startAngle={90} endAngle={450}>
                        {PIE_DATA.map((entry, i) => (
                          <Cell key={`cell-${i}`} fill={entry.color} strokeWidth={0} fillOpacity={0.85} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(v: number) => [`${v.toFixed(1)}%`, "Allocation"]}
                        contentStyle={{ background: "#0F1520", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 10 }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="grid grid-cols-3 gap-x-4 gap-y-1.5 w-full">
                  {PIE_DATA.map((d) => (
                    <div key={d.name} className="flex items-center gap-1.5">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                      <span className="text-[9px] text-text-3">{d.name}</span>
                      <span className="text-[9px] font-mono text-text-2 ml-auto">{d.value}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Risk analysis */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <div className="text-[11px] font-semibold text-text-1">Risk Analysis</div>
                <div className="text-[9px] text-text-3 mt-0.5">Portfolio-level risk metrics</div>
              </div>
              <div className="p-4 flex flex-col gap-3">
                {/* Overall risk */}
                <div className="bg-bg-secondary rounded-xl border border-border p-3 flex items-center justify-between">
                  <span className="text-[10px] text-text-2">Overall Risk</span>
                  <span className="text-[14px] font-mono font-semibold text-warn">MEDIUM</span>
                </div>
                {/* Risk metrics */}
                {[
                  { label:"Volatility (Ann.)",  value:"18.4%",  color:"#F5A524" },
                  { label:"Max Drawdown",        value:"−9.2%",  color:"#EA3943" },
                  { label:"Concentration",       value:"MEDIUM", color:"#F5A524" },
                  { label:"Liquidity",           value:"HIGH",   color:"#16C784" },
                  { label:"Beta vs BTC",         value:"0.68",   color:"#5B8CFF" },
                  { label:"Daily VaR (5%)",      value:"~$6,100",color:"#EA3943" },
                ].map(({ label, value, color }) => (
                  <div key={label} className="flex justify-between items-center py-0.5">
                    <span className="text-[10px] text-text-3">{label}</span>
                    <span className="text-[11px] font-mono font-semibold" style={{ color }}>{value}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-3">
                  <div className="text-[8px] uppercase tracking-widest text-text-3 font-semibold mb-2">Risk Contribution</div>
                  {[
                    { asset:"BTC/USD", pct:44, color:"#F7931A" },
                    { asset:"NVDA",    pct:22, color:"#76B900" },
                    { asset:"ETH/USD", pct:18, color:"#627EEA" },
                    { asset:"EUR/USD", pct:10, color:"#22D3EE" },
                    { asset:"Gold",    pct:6,  color:"#FFD700" },
                  ].map(({ asset, pct, color }) => (
                    <div key={asset} className="flex items-center gap-2 mb-1.5">
                      <span className="text-[9px] text-text-3 w-16 shrink-0">{asset}</span>
                      <div className="flex-1 h-1 rounded-full bg-bg-secondary overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: color, opacity: 0.7 }} />
                      </div>
                      <span className="text-[9px] font-mono text-text-3 w-8 text-right">{pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* ── Correlation matrix ── */}
          <div className="bg-bg-elevated border border-border rounded-xl p-5">
            <div className="flex items-start justify-between mb-4">
              <div>
                <div className="text-[12px] font-semibold text-text-1 mb-0.5">Holdings Correlation Matrix</div>
                <div className="text-[9px] text-text-3 font-mono">30-day rolling correlation · Higher values = less diversification benefit</div>
              </div>
              <div className="text-[9px] text-text-3 italic">Correlation above 0.7 represents significant co-movement risk</div>
            </div>
            <CorrelationMatrix />
          </div>

          {/* ── Positions table ── */}
          <PositionsTable positions={positions} onRemove={(id) => { setPositions((p) => p.filter((x) => x.id !== id)); showToast("Position removed"); }} />

          {/* ── AI Portfolio Analyst + Stress Test ── */}
          <div className="grid grid-cols-2 gap-4">

            {/* AI Analyst */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-border flex items-center gap-2">
                <span className="text-[12px] text-blue">✦</span>
                <div className="text-[12px] font-semibold text-text-1">Aureon Portfolio Analyst</div>
                <span className="ml-auto text-[9px] px-1.5 py-0.5 rounded bg-bg-secondary border border-border font-mono text-text-3">Aureon-7B-Fin</span>
              </div>
              {/* Tab selector */}
              <div className="flex gap-0 border-b border-border px-4">
                {([["overview","Overview"],["risk","Risk"],["diversify","Diversify"],["stress","Stress"]] as const).map(([id, label]) => (
                  <button key={id} onClick={() => setAnalysisTab(id)}
                    className="px-3 py-2.5 text-[10px] font-medium transition-all cursor-pointer border-b-2 -mb-px"
                    style={analysisTab === id ? { color:"#5B8CFF", borderColor:"#5B8CFF" } : { color:"#657286", borderColor:"transparent" }}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="p-4">
                <p className="text-[11px] text-text-2 leading-relaxed mb-4">{AI_INSIGHTS[analysisTab]}</p>
                <div className="flex flex-wrap gap-2">
                  {[["Analyze Portfolio","overview"],["Explain Risk","risk"],["Find Diversification Opportunities","diversify"],["Stress Test Portfolio","stress"]].map(([label, tab]) => (
                    <button key={label} onClick={() => setAnalysisTab(tab as typeof analysisTab)}
                      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-[10px] transition-all cursor-pointer"
                      style={analysisTab === tab
                        ? { background:"rgba(91,140,255,0.12)", borderColor:"rgba(91,140,255,0.3)", color:"#5B8CFF" }
                        : { background:"transparent", borderColor:"rgba(255,255,255,0.07)", color:"#8B98A9" }}>
                      {label}
                    </button>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-border/50 text-[9px] text-text-3 italic leading-relaxed">
                  ⚠ AI portfolio analysis is based on historical data and probabilistic models. It does not constitute financial advice and should not be used as the sole basis for investment decisions. Past portfolio characteristics do not guarantee future results.
                </div>
              </div>
            </div>

            {/* Stress Test */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-border">
                <div className="text-[12px] font-semibold text-text-1">Stress Test — Scenario Analysis</div>
                <div className="text-[9px] text-text-3 mt-0.5">Estimated portfolio impact under hypothetical market scenarios</div>
              </div>
              <div className="p-4">
                {/* Scenario buttons */}
                <div className="grid grid-cols-3 gap-2 mb-4">
                  {STRESS_SCENARIOS.map((s) => {
                    const isActive = activeStress === s.id;
                    const severe = s.impact < -25;
                    return (
                      <button key={s.id} onClick={() => setActiveStress(isActive ? null : s.id)}
                        className="flex flex-col items-center gap-1 px-3 py-2.5 rounded-xl border text-center transition-all cursor-pointer"
                        style={isActive
                          ? { background:severe?"rgba(234,57,67,0.1)":"rgba(245,165,36,0.1)", borderColor:severe?"rgba(234,57,67,0.3)":"rgba(245,165,36,0.3)", color:severe?"#EA3943":"#F5A524" }
                          : { background:"rgba(255,255,255,0.02)", borderColor:"rgba(255,255,255,0.07)", color:"#8B98A9" }}>
                        <span className="text-[14px]">{s.icon}</span>
                        <span className="text-[9px] font-medium leading-tight">{s.label}</span>
                        <span className="text-[10px] font-mono font-semibold" style={{ color: isActive ? (severe?"#EA3943":"#F5A524") : "#EA3943" }}>
                          {s.impact.toFixed(1)}%
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Scenario detail */}
                {activeScenario ? (
                  <div className="bg-bg-secondary rounded-xl border border-border p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-2 mb-0.5">
                          <span className="text-[13px]">{activeScenario.icon}</span>
                          <span className="text-[12px] font-semibold text-text-1">{activeScenario.label}</span>
                        </div>
                        <div className="text-[9px] text-text-3 font-mono">Historical probability: ~{activeScenario.prob}% per year</div>
                      </div>
                      <div className="text-right">
                        <div className="text-[9px] text-text-3 mb-0.5">Estimated impact</div>
                        <div className="text-[18px] font-mono font-semibold text-bear">{activeScenario.impact.toFixed(1)}%</div>
                        <div className="text-[9px] font-mono text-text-3">Range: {activeScenario.range[0]}% to {activeScenario.range[1]}%</div>
                      </div>
                    </div>
                    <div className="mb-3">
                      <div className="text-[8px] uppercase tracking-widest text-text-3 font-semibold mb-1.5">Key Scenario Drivers</div>
                      <div className="flex flex-wrap gap-1.5">
                        {activeScenario.drivers.map((d) => (
                          <span key={d} className="text-[9px] px-2 py-0.5 rounded-md bg-bg-elevated border border-border font-mono text-text-2">{d}</span>
                        ))}
                      </div>
                    </div>
                    <div className="text-[8px] text-text-3 leading-relaxed bg-bg-elevated rounded-lg px-3 py-2 border border-border/50">
                      <strong className="text-warn">Disclaimer:</strong> Scenario impacts are probabilistic estimates based on historical precedents. They are not forecasts or guaranteed outcomes. Actual portfolio behavior may differ materially from these estimates.
                    </div>
                  </div>
                ) : (
                  <div className="bg-bg-secondary rounded-xl border border-border px-4 py-6 text-center">
                    <p className="text-[11px] text-text-3">Select a scenario above to see the estimated impact on your portfolio.</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Disclaimer footer */}
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-border bg-bg-elevated/40">
            <span className="text-text-3 text-[14px] shrink-0 mt-0.5">⊙</span>
            <p className="text-[10px] text-text-3 leading-relaxed">
              <strong className="text-text-2">Portfolio Disclaimer: </strong>
              This page reflects manual / paper portfolio tracking only. No real trades are executed. AI-generated portfolio insights, risk estimates, and stress test scenarios are based on probabilistic models and historical data — they are not financial advice and do not guarantee future performance. Correlation, volatility, and scenario estimates are approximations and may differ materially from actual market outcomes.
            </p>
          </div>

        </div>
      </div>

      {/* ── Modals ── */}
      {showAddPos && (
        <AddPositionModal
          onAdd={(p) => { setPositions((prev) => [...prev, p]); showToast("Position added"); }}
          onClose={() => setShowAddPos(false)}
        />
      )}
      {showBroker && <BrokerModal onClose={() => setShowBroker(false)} />}

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-bg-elevated border border-border shadow-2xl text-[11px] text-text-1 font-medium flex items-center gap-2">
          <span className="text-bull text-[10px]">✓</span>{toast}
        </div>
      )}
    </div>
  );
}
