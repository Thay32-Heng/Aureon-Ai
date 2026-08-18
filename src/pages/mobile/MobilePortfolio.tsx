import { useMemo } from "react";
import { AreaChart, Area, ResponsiveContainer, Tooltip } from "recharts";

const POSITIONS = [
  { asset:"BTC/USD", cat:"Crypto",      side:"LONG",  qty:"0.50 BTC",  entry:"$104,200", current:"$112,450", mv:"$56,225",  pl:"+$4,125", plPct:"+7.9%", weight:44.8, risk:"medium", up:true  },
  { asset:"ETH/USD", cat:"Crypto",      side:"LONG",  qty:"2.00 ETH",  entry:"$3,800",   current:"$4,120",   mv:"$8,240",   pl:"+$640",   plPct:"+8.4%", weight:6.6,  risk:"medium", up:true  },
  { asset:"XAU/USD", cat:"Commodities", side:"LONG",  qty:"10 oz",     entry:"$3,200",   current:"$3,350",   mv:"$33,500",  pl:"+$1,500", plPct:"+4.7%", weight:26.7, risk:"low",    up:true  },
  { asset:"NVDA",    cat:"Stocks",      side:"LONG",  qty:"15 sh",     entry:"$820.00",  current:"$892.40",  mv:"$13,386",  pl:"+$1,086", plPct:"+8.8%", weight:10.7, risk:"high",   up:true  },
  { asset:"EUR/USD", cat:"Forex",       side:"SHORT", qty:"10,000 EUR",entry:"1.0780",   current:"1.0712",   mv:"$7,000",   pl:"+$68",    plPct:"+0.6%", weight:5.6,  risk:"low",    up:true  },
];

const ALLOCATION = [
  { name:"BTC",   pct:44.8, color:"#F7931A" },
  { name:"Gold",  pct:26.7, color:"#FFD700" },
  { name:"NVDA",  pct:10.7, color:"#76B900" },
  { name:"Cash",  pct:11.3, color:"#4B5A6B" },
  { name:"ETH",   pct:4.7,  color:"#627EEA" },
  { name:"Other", pct:1.8,  color:"#5B8CFF" },
];

const riskColor: Record<string, string> = { low:"#16C784", medium:"#F5A524", high:"#EA3943" };

export default function MobilePortfolio() {
  const chartData = useMemo(() =>
    Array.from({ length: 60 }, (_, i) => ({
      v: 112000 + i * 224 + Math.sin(i * 0.9) * 900 + Math.sin(i * 2.8 + 1) * 400,
    })), []);

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#080B12" }}>
      {/* Sticky header */}
      <div className="sticky top-0 z-20 px-4 pt-3 pb-3"
        style={{ background: "rgba(8,11,18,0.96)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-between">
          <h1 className="text-[17px] font-semibold text-white">Portfolio</h1>
          <span className="text-[9px] px-2 py-0.5 rounded-full font-semibold" style={{ background: "rgba(245,165,36,0.12)", color: "#F5A524", border: "1px solid rgba(245,165,36,0.2)" }}>
            Paper Trading
          </span>
        </div>
      </div>

      {/* Value hero */}
      <div className="px-4 pt-4 pb-0">
        <div className="rounded-2xl border border-border overflow-hidden"
          style={{ background: "linear-gradient(160deg,rgba(91,140,255,0.07),rgba(168,85,247,0.04),rgba(15,21,32,0))" }}>
          <div className="px-4 pt-4 pb-3">
            <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1">Total Portfolio Value</div>
            <div className="text-[32px] font-mono font-bold text-white leading-none">$125,480</div>
            <div className="flex items-center gap-3 mt-2">
              <div>
                <div className="text-[9px] text-text-3">Today</div>
                <div className="text-[14px] font-mono font-semibold text-bull">+$2,340</div>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <div className="text-[9px] text-text-3">P/L %</div>
                <div className="text-[14px] font-mono font-semibold text-bull">+1.90%</div>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <div className="text-[9px] text-text-3">Total Return</div>
                <div className="text-[14px] font-mono font-semibold text-bull">+25.48%</div>
              </div>
              <div className="w-px h-8 bg-border" />
              <div>
                <div className="text-[9px] text-text-3">Risk</div>
                <div className="text-[14px] font-mono font-semibold" style={{ color: "#F5A524" }}>MED</div>
              </div>
            </div>
          </div>
          {/* Chart */}
          <div style={{ height: 80 }}>
            <ResponsiveContainer width="100%" height={80}>
              <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
                <defs>
                  <linearGradient id="mobPortG2" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.25} />
                    <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <Tooltip contentStyle={{ display: "none" }} />
                <Area type="monotone" dataKey="v" stroke="#5B8CFF" strokeWidth={2} fill="url(#mobPortG2)" dot={false} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Asset Allocation */}
      <div className="px-4 mt-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2.5">Asset Allocation</div>
        <div className="rounded-xl border border-border px-4 py-3" style={{ background: "rgba(15,21,32,0.8)" }}>
          {ALLOCATION.map((a) => (
            <div key={a.name} className="flex items-center gap-2.5 mb-2 last:mb-0">
              <div className="w-2 h-2 rounded-full shrink-0" style={{ background: a.color }} />
              <span className="text-[10px] font-mono text-text-2 w-12 shrink-0">{a.name}</span>
              <div className="flex-1 h-1.5 rounded-full bg-bg-secondary overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${a.pct}%`, background: a.color, opacity: 0.75 }} />
              </div>
              <span className="text-[10px] font-mono text-text-2 w-10 text-right shrink-0">{a.pct}%</span>
            </div>
          ))}
        </div>
      </div>

      {/* Positions */}
      <div className="px-4 mt-4">
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2.5">Positions</div>
        <div className="flex flex-col gap-2.5">
          {POSITIONS.map((p) => (
            <div key={p.asset} className="rounded-2xl border border-border overflow-hidden"
              style={{ background: "rgba(15,21,32,0.9)" }}>
              <div className="px-4 py-3 flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[13px] font-mono font-bold text-white">{p.asset}</span>
                    <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md"
                      style={{ color: p.side === "LONG" ? "#16C784" : "#EA3943", background: p.side === "LONG" ? "rgba(22,199,132,0.1)" : "rgba(234,57,67,0.1)" }}>
                      {p.side === "LONG" ? "▲" : "▼"} {p.side}
                    </span>
                  </div>
                  <div className="text-[9px] text-text-3">{p.cat} · {p.qty}</div>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-[13px] font-mono font-bold text-white">{p.mv}</div>
                  <div className="text-[11px] font-mono font-semibold" style={{ color: p.up ? "#16C784" : "#EA3943" }}>
                    {p.pl} <span className="text-[9px]">({p.plPct})</span>
                  </div>
                </div>
              </div>
              <div className="flex border-t border-border/40">
                <div className="flex-1 px-4 py-2">
                  <div className="text-[8px] text-text-3 mb-0.5">Entry</div>
                  <div className="text-[10px] font-mono text-text-2">{p.entry}</div>
                </div>
                <div className="w-px bg-border/40" />
                <div className="flex-1 px-4 py-2">
                  <div className="text-[8px] text-text-3 mb-0.5">Current</div>
                  <div className="text-[10px] font-mono text-text-1">{p.current}</div>
                </div>
                <div className="w-px bg-border/40" />
                <div className="flex-1 px-4 py-2">
                  <div className="text-[8px] text-text-3 mb-0.5">Weight</div>
                  <div className="text-[10px] font-mono" style={{ color: riskColor[p.risk] }}>{p.weight}%</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* AI insight */}
      <div className="mx-4 mt-4 mb-6 rounded-2xl border overflow-hidden"
        style={{ background: "rgba(91,140,255,0.04)", borderColor: "rgba(91,140,255,0.15)" }}>
        <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "rgba(91,140,255,0.1)" }}>
          <span className="text-[11px] text-blue">✦</span>
          <span className="text-[11px] font-semibold text-white">AI Portfolio Insight</span>
        </div>
        <div className="px-4 py-3">
          <p className="text-[11px] text-text-2 leading-relaxed">Your portfolio is moderately concentrated in BTC at 44.8% of NAV. The mixed allocation across Gold (26.7%) and Cash (11.3%) provides partial downside protection. Portfolio volatility is estimated at 18.4% annualized. Consider reducing BTC exposure ahead of today's CPI print at 14:30 UTC.</p>
          <div className="mt-3 text-[8px] text-text-3 italic">AI insight is an analytical estimate — not financial advice.</div>
        </div>
      </div>
    </div>
  );
}
