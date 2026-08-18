import { useState, useMemo } from "react";
import { AreaChart, Area, XAxis, YAxis, ResponsiveContainer, Tooltip } from "recharts";

const ASSETS = [
  { symbol:"BTC/USD", price:"$112,450", change:"+$2,012",  pct:"+1.82%", up:true  },
  { symbol:"ETH/USD", price:"$4,120",   change:"+$86.50",  pct:"+2.14%", up:true  },
  { symbol:"XAU/USD", price:"$3,350",   change:"-$10.40",  pct:"-0.31%", up:false },
  { symbol:"EUR/USD", price:"1.07120",  change:"-0.00131", pct:"-0.12%", up:false },
  { symbol:"NVDA",    price:"$892.40",  change:"+$49.20",  pct:"+5.82%", up:true  },
];

const SIGNAL = {
  dir: "LONG", prob: 79, conf: 84, score: 82, tf: "4H",
  regime: "Bullish Momentum", regimeCol: "#16C784",
  explanation: "Price has broken above the key $109,800 resistance with elevated volume and improving on-chain metrics. Aureon Chronos model detects a high-probability continuation setup aligned with the current macro regime. Risk is moderately elevated ahead of the 14:30 CPI release.",
};

const METRICS = [
  { label:"24h High",  value:"$113,200" },
  { label:"24h Low",   value:"$109,600" },
  { label:"Volume 24h",value:"$48.2B"   },
  { label:"Market Cap",value:"$2.21T"   },
  { label:"Volatility",value:"28.4%"    },
  { label:"Dominance", value:"52.8%"    },
];

export default function MobileMarkets() {
  const [active, setActive] = useState("BTC/USD");
  const asset = ASSETS.find((a) => a.symbol === active) ?? ASSETS[0];

  type Period = "1H" | "4H" | "1D" | "1W";
  const [period, setPeriod] = useState<Period>("4H");

  const chartData = useMemo(() => {
    const n = period === "1H" ? 60 : period === "4H" ? 96 : period === "1D" ? 30 : 52;
    const base = 104200, end = 112450;
    return Array.from({ length: n }, (_, i) => {
      const t = i / (n - 1);
      const noise = Math.sin(i * 1.3) * 600 + Math.sin(i * 3.8 + 1.2) * 250;
      return { i, v: Math.round(base + (end - base) * t + noise) };
    });
  }, [period]);

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#080B12" }}>

      {/* ── Sticky asset header ── */}
      <div className="sticky top-0 z-20" style={{ background: "rgba(8,11,18,0.96)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        {/* Asset picker */}
        <div className="flex gap-1.5 px-4 pt-3 overflow-x-auto pb-0" style={{ scrollbarWidth: "none" }}>
          {ASSETS.map((a) => (
            <button key={a.symbol} onClick={() => setActive(a.symbol)}
              className="shrink-0 px-3 py-1.5 rounded-lg text-[10px] font-mono font-medium border transition-all cursor-pointer"
              style={active === a.symbol
                ? { background: "rgba(91,140,255,0.15)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                : { background: "transparent", borderColor: "rgba(255,255,255,0.07)", color: "#657286" }}>
              {a.symbol}
            </button>
          ))}
        </div>
        {/* Price row */}
        <div className="px-4 py-3 flex items-end justify-between">
          <div>
            <div className="text-[24px] font-mono font-bold text-white leading-none">{asset.price}</div>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-[12px] font-mono font-semibold" style={{ color: asset.up ? "#16C784" : "#EA3943" }}>{asset.change}</span>
              <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded-md"
                style={{ color: asset.up ? "#16C784" : "#EA3943", background: asset.up ? "rgba(22,199,132,0.1)" : "rgba(234,57,67,0.1)" }}>
                {asset.pct}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-lg"
              style={{ color: "#16C784", background: "rgba(22,199,132,0.12)", border: "1px solid rgba(22,199,132,0.2)" }}>
              ▲ LONG {SIGNAL.prob}%
            </span>
          </div>
        </div>
      </div>

      {/* ── Chart ── */}
      <div className="pt-2 pb-1">
        <div className="flex gap-0.5 px-4 mb-2">
          {(["1H","4H","1D","1W"] as Period[]).map((p) => (
            <button key={p} onClick={() => setPeriod(p)}
              className="px-3 py-1 rounded-lg text-[10px] font-mono font-medium cursor-pointer transition-all border"
              style={period === p
                ? { background: "#5B8CFF", color: "white", borderColor: "#5B8CFF" }
                : { background: "transparent", color: "#657286", borderColor: "rgba(255,255,255,0.06)" }}>
              {p}
            </button>
          ))}
        </div>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={chartData} margin={{ top: 0, right: 0, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="mktGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.2} />
                  <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis hide />
              <YAxis hide domain={["auto", "auto"]} />
              <Tooltip contentStyle={{ background: "#0F1520", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 10 }}
                formatter={(v: number) => [`$${v.toLocaleString()}`, active]} labelStyle={{ display: "none" }} />
              <Area type="monotone" dataKey="v" stroke="#5B8CFF" strokeWidth={2} fill="url(#mktGrad)" dot={false} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* ── Metrics grid ── */}
      <div className="px-4 mt-1">
        <div className="grid grid-cols-3 gap-2">
          {METRICS.map((m) => (
            <div key={m.label} className="rounded-xl border border-border px-3 py-2.5" style={{ background: "rgba(15,21,32,0.8)" }}>
              <div className="text-[8px] uppercase tracking-widest text-text-3 font-semibold mb-1">{m.label}</div>
              <div className="text-[12px] font-mono font-semibold text-white">{m.value}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Signal card ── */}
      <div className="mx-4 mt-4 rounded-2xl border overflow-hidden" style={{ background: "rgba(15,21,32,0.9)", borderColor: "rgba(22,199,132,0.2)" }}>
        <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: "rgba(255,255,255,0.06)" }}>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-blue">✦</span>
            <span className="text-[11px] font-semibold text-white">Aureon Signal · {SIGNAL.tf}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono font-bold text-bull">Prob {SIGNAL.prob}%</span>
            <span className="text-[10px] font-mono text-text-3">· Conf {SIGNAL.conf}%</span>
          </div>
        </div>
        <div className="px-4 py-3">
          <div className="flex items-center gap-2 mb-2.5">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-semibold"
              style={{ background: "rgba(22,199,132,0.1)", color: "#16C784", border: "1px solid rgba(22,199,132,0.2)" }}>
              ▲ LONG
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-lg text-[9px]"
              style={{ background: "rgba(22,199,132,0.08)", color: SIGNAL.regimeCol }}>
              {SIGNAL.regime}
            </div>
          </div>
          <p className="text-[11px] text-text-2 leading-relaxed">{SIGNAL.explanation}</p>
        </div>
      </div>

      {/* ── Risk indicators ── */}
      <div className="mx-4 mt-3 mb-6 rounded-xl border border-border px-4 py-3" style={{ background: "rgba(15,21,32,0.8)" }}>
        <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Risk Profile</div>
        <div className="grid grid-cols-2 gap-y-3 gap-x-6">
          {[["Signal Risk", "MEDIUM", "#F5A524"], ["Score", "82 / 100", "#5B8CFF"], ["Stop Loss", "−2.8%", "#EA3943"], ["Target", "+6.4%", "#16C784"]].map(([label, val, col]) => (
            <div key={label as string}>
              <div className="text-[8px] text-text-3 mb-0.5">{label}</div>
              <div className="text-[12px] font-mono font-semibold" style={{ color: col as string }}>{val}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
