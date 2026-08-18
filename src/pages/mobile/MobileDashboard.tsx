import { useMemo } from "react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";

// ─── Helpers ──────────────────────────────────────────────────────────────────

function genSparkline(seed: number, up: boolean): number[] {
  return Array.from({ length: 14 }, (_, i) => {
    const trend = up ? i * 1.2 : -i * 1.2;
    return 50 + trend + Math.sin(i * seed + seed) * 7 + Math.cos(i * seed * 0.7) * 4;
  });
}

function Sparkline({ data, color }: { data: number[]; color: string }) {
  const min = Math.min(...data), max = Math.max(...data);
  const W = 56, H = 28;
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / (max - min || 1)) * H;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  return (
    <svg width={W} height={H} className="shrink-0">
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5}
        strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// ─── Market cards data ────────────────────────────────────────────────────────

const MARKETS = [
  { symbol:"BTC/USD", price:"$112,450", change:"+1.82%", up:true,  seed:1.4 },
  { symbol:"ETH/USD", price:"$4,120",   change:"+2.14%", up:true,  seed:2.1 },
  { symbol:"XAU/USD", price:"$3,350",   change:"-0.31%", up:false, seed:3.7 },
  { symbol:"EUR/USD", price:"1.0712",   change:"-0.12%", up:false, seed:4.2 },
  { symbol:"SPX",     price:"5,840",    change:"+0.76%", up:true,  seed:5.1 },
  { symbol:"NVDA",    price:"$892.40",  change:"+5.82%", up:true,  seed:6.5 },
];

const TOP_SIGNALS = [
  { asset:"BTC/USD", dir:"LONG",  prob:79, conf:84, tf:"4H",  regime:"Bullish" },
  { asset:"XAU/USD", dir:"LONG",  prob:72, conf:71, tf:"1D",  regime:"Neutral" },
  { asset:"EUR/USD", dir:"SHORT", prob:65, conf:68, tf:"4H",  regime:"Bearish" },
];

const EVENTS = [
  { time:"14:30", name:"US CPI YoY",      impact:"high",   exp:"+3.2%", prev:"+3.0%" },
  { time:"16:00", name:"Fed Powell Speech", impact:"high",  exp:"—",     prev:"—"     },
  { time:"20:00", name:"FOMC Minutes",     impact:"medium", exp:"—",     prev:"—"     },
];

const NEWS = [
  { source:"Reuters",  age:"12m", headline:"Bitcoin surges past $112K as institutional inflows accelerate ahead of ETF rebalancing.", sentiment:"bull" },
  { source:"Bloomberg",age:"34m", headline:"Federal Reserve signals data-dependent approach; markets price in 72% chance of September cut.", sentiment:"neutral" },
];

// ─── Portfolio mini chart ─────────────────────────────────────────────────────

export default function MobileDashboard() {
  const portfolioData = useMemo(() =>
    Array.from({ length: 30 }, (_, i) => ({
      v: 120000 + i * 180 + Math.sin(i * 0.8) * 800 + Math.sin(i * 2.1) * 300,
    })), []);

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#080B12" }}>

      {/* ── Sticky header ── */}
      <div className="sticky top-0 z-20 flex items-center justify-between px-4 pt-3 pb-3"
        style={{ background: "rgba(8,11,18,0.95)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[10px] text-white font-bold"
            style={{ background: "linear-gradient(135deg,#5B8CFF,#A855F7)" }}>A</div>
          <span className="text-[15px] font-semibold text-white tracking-tight">Aureon AI</span>
        </div>
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2 py-1 rounded-full text-[9px] font-semibold"
            style={{ background: "rgba(22,199,132,0.12)", color: "#16C784" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
            Bullish Trend
          </div>
          <button className="w-8 h-8 rounded-full flex items-center justify-center text-[14px] text-text-3"
            style={{ background: "rgba(255,255,255,0.05)" }}>◇</button>
        </div>
      </div>

      {/* ── Market cards horizontal scroll ── */}
      <div className="px-4 pt-4 pb-2">
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2.5">Markets</div>
        <div className="flex gap-2.5 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          {MARKETS.map((m) => {
            const spark = genSparkline(m.seed, m.up);
            const col = m.up ? "#16C784" : "#EA3943";
            return (
              <div key={m.symbol} className="shrink-0 rounded-xl border border-border p-3 flex flex-col gap-2"
                style={{ minWidth: 130, background: "rgba(15,21,32,0.8)" }}>
                <div className="flex items-start justify-between gap-2">
                  <span className="text-[10px] font-mono font-semibold text-text-2">{m.symbol}</span>
                  <span className="text-[9px] font-mono font-semibold" style={{ color: col }}>{m.change}</span>
                </div>
                <div className="text-[14px] font-mono font-bold text-white leading-none">{m.price}</div>
                <Sparkline data={spark} color={col} />
              </div>
            );
          })}
        </div>
      </div>

      {/* ── Portfolio summary ── */}
      <div className="mx-4 mt-2 rounded-2xl border border-border overflow-hidden"
        style={{ background: "linear-gradient(135deg,rgba(91,140,255,0.08),rgba(168,85,247,0.05))" }}>
        <div className="px-4 pt-4 pb-0 flex items-start justify-between">
          <div>
            <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1">Portfolio Value</div>
            <div className="text-[26px] font-mono font-bold text-white leading-none">$125,480</div>
            <div className="flex items-center gap-1.5 mt-1.5">
              <span className="text-[11px] font-mono font-semibold text-bull">+$2,340</span>
              <span className="text-[10px] font-mono text-bull bg-bull/10 px-1.5 py-0.5 rounded-md">+1.90%</span>
              <span className="text-[9px] text-text-3">today</span>
            </div>
          </div>
          <div className="text-right">
            <div className="text-[9px] text-text-3 mb-0.5">Total Return</div>
            <div className="text-[16px] font-mono font-bold text-bull">+25.48%</div>
          </div>
        </div>
        <div style={{ height: 64, marginTop: 12 }}>
          <ResponsiveContainer width="100%" height={64}>
            <AreaChart data={portfolioData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="mobPortGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <Tooltip contentStyle={{ display: "none" }} />
              <Area type="monotone" dataKey="v" stroke="#5B8CFF" strokeWidth={2} fill="url(#mobPortGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Top Signals ── */}
      <div className="px-4 mt-5">
        <div className="flex items-center justify-between mb-2.5">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">Top Signals</div>
          <span className="text-[9px] text-blue">View all</span>
        </div>
        <div className="flex flex-col gap-2">
          {TOP_SIGNALS.map((s) => (
            <div key={s.asset} className="flex items-center gap-3 px-3 py-3 rounded-xl border border-border"
              style={{ background: "rgba(15,21,32,0.8)" }}>
              <div className="flex flex-col gap-0.5 flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12px] font-mono font-semibold text-white">{s.asset}</span>
                  <span className="text-[8px] font-mono text-text-3">{s.tf}</span>
                </div>
                <div className="flex items-center gap-1.5 text-[9px] text-text-3">
                  <span>Conf {s.conf}%</span><span>·</span><span>{s.regime}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-lg"
                  style={{ color: s.dir === "LONG" ? "#16C784" : "#EA3943", background: s.dir === "LONG" ? "rgba(22,199,132,0.1)" : "rgba(234,57,67,0.1)" }}>
                  {s.dir === "LONG" ? "▲" : "▼"} {s.dir}
                </span>
                <div className="flex flex-col items-end">
                  <span className="text-[11px] font-mono font-bold text-white">{s.prob}%</span>
                  <span className="text-[8px] text-text-3">prob</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Economic Events ── */}
      <div className="px-4 mt-5">
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2.5">Events Today</div>
        <div className="rounded-xl border border-border overflow-hidden" style={{ background: "rgba(15,21,32,0.8)" }}>
          {EVENTS.map((ev, i) => (
            <div key={ev.name} className="flex items-center gap-3 px-3 py-2.5"
              style={{ borderTop: i === 0 ? "none" : "1px solid rgba(255,255,255,0.05)" }}>
              <span className="text-[9px] font-mono text-text-3 w-10 shrink-0">{ev.time}</span>
              <div className="w-1.5 h-1.5 rounded-full shrink-0"
                style={{ background: ev.impact === "high" ? "#EA3943" : "#F5A524" }} />
              <span className="text-[11px] font-medium text-text-1 flex-1 truncate">{ev.name}</span>
              <div className="text-right shrink-0">
                <div className="text-[9px] font-mono text-text-3">Exp: <span className="text-text-2">{ev.exp}</span></div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── News ── */}
      <div className="px-4 mt-5 pb-6">
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2.5">Breaking News</div>
        <div className="flex flex-col gap-2.5">
          {NEWS.map((n) => (
            <div key={n.headline} className="rounded-xl border border-border p-3"
              style={{ background: "rgba(15,21,32,0.8)" }}>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="text-[8px] font-semibold text-text-3 uppercase tracking-wide">{n.source}</span>
                <span className="text-[8px] text-text-3">{n.age} ago</span>
                <span className="ml-auto text-[8px] px-1.5 py-0.5 rounded-sm font-semibold"
                  style={n.sentiment === "bull" ? { background: "rgba(22,199,132,0.12)", color: "#16C784" } : { background: "rgba(255,255,255,0.05)", color: "#8B98A9" }}>
                  {n.sentiment === "bull" ? "BULLISH" : "NEUTRAL"}
                </span>
              </div>
              <p className="text-[11px] text-text-1 leading-relaxed">{n.headline}</p>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
