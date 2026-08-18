import { useState } from "react";

const SIGNALS = [
  { id:"s1", asset:"BTC/USD",  dir:"LONG",  prob:79, conf:84, score:82, tf:"4H", risk:"medium", regime:"Bullish",  age:"Live",     model:"Chronos v3.2"    },
  { id:"s2", asset:"XAU/USD",  dir:"LONG",  prob:72, conf:71, score:76, tf:"1D", risk:"low",    regime:"Neutral",  age:"2h ago",   model:"LightGBM Pro"    },
  { id:"s3", asset:"EUR/USD",  dir:"SHORT", prob:65, conf:68, score:68, tf:"4H", risk:"low",    regime:"Bearish",  age:"3h ago",   model:"Regime v1.1"     },
  { id:"s4", asset:"NVDA",     dir:"LONG",  prob:81, conf:79, score:80, tf:"1D", risk:"high",   regime:"Bullish",  age:"5h ago",   model:"Qwen-7B-Fin"     },
  { id:"s5", asset:"ETH/USD",  dir:"LONG",  prob:71, conf:73, score:74, tf:"4H", risk:"medium", regime:"Bullish",  age:"6h ago",   model:"Chronos v3.2"    },
  { id:"s6", asset:"WTI",      dir:"SHORT", prob:62, conf:60, score:61, tf:"1D", risk:"medium", regime:"Bearish",  age:"8h ago",   model:"LightGBM Pro"    },
  { id:"s7", asset:"GBP/USD",  dir:"SHORT", prob:67, conf:65, score:66, tf:"4H", risk:"low",    regime:"Neutral",  age:"12h ago",  model:"Regime v1.1"     },
  { id:"s8", asset:"SOL/USD",  dir:"LONG",  prob:70, conf:68, score:71, tf:"4H", risk:"high",   regime:"Bullish",  age:"14h ago",  model:"Chronos v3.2"    },
];

const FILTERS = ["All", "Crypto", "Forex", "Commodities", "Stocks"];
const TF_FILTERS = ["All TF", "1H", "4H", "1D", "1W"];

function ProbBar({ value, color }: { value: number; color: string }) {
  return (
    <div className="flex items-center gap-1.5">
      <div className="flex-1 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.08)" }}>
        <div className="h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </div>
      <span className="text-[10px] font-mono font-semibold w-8 text-right" style={{ color }}>{value}%</span>
    </div>
  );
}

export default function MobileSignals() {
  const [filter,   setFilter]   = useState("All");
  const [tfFilter, setTfFilter] = useState("All TF");
  const [expanded, setExpanded] = useState<string | null>(null);

  const filtered = SIGNALS.filter((s) => {
    const catOk = filter === "All" ||
      (filter === "Crypto"      && ["BTC/USD","ETH/USD","SOL/USD"].includes(s.asset)) ||
      (filter === "Forex"       && ["EUR/USD","GBP/USD"].includes(s.asset)) ||
      (filter === "Commodities" && s.asset === "WTI") ||
      (filter === "Stocks"      && s.asset === "NVDA");
    const tfOk = tfFilter === "All TF" || s.tf === tfFilter;
    return catOk && tfOk;
  });

  const riskColor: Record<string, string> = { low: "#16C784", medium: "#F5A524", high: "#EA3943" };

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#080B12" }}>
      {/* Header */}
      <div className="sticky top-0 z-20 px-4 pt-3 pb-3"
        style={{ background: "rgba(8,11,18,0.96)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h1 className="text-[17px] font-semibold text-white mb-2.5">AI Signals</h1>
        <div className="flex gap-1.5 overflow-x-auto" style={{ scrollbarWidth: "none" }}>
          {FILTERS.map((f) => (
            <button key={f} onClick={() => setFilter(f)}
              className="shrink-0 px-3 py-1 rounded-full text-[10px] font-medium border cursor-pointer transition-all"
              style={filter === f
                ? { background: "rgba(91,140,255,0.15)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                : { background: "transparent", borderColor: "rgba(255,255,255,0.07)", color: "#657286" }}>
              {f}
            </button>
          ))}
          <div className="w-px bg-border mx-1 shrink-0" />
          {TF_FILTERS.map((f) => (
            <button key={f} onClick={() => setTfFilter(f)}
              className="shrink-0 px-3 py-1 rounded-full text-[10px] font-mono font-medium border cursor-pointer transition-all"
              style={tfFilter === f
                ? { background: "rgba(245,165,36,0.1)", borderColor: "rgba(245,165,36,0.3)", color: "#F5A524" }
                : { background: "transparent", borderColor: "rgba(255,255,255,0.07)", color: "#657286" }}>
              {f}
            </button>
          ))}
        </div>
      </div>

      {/* Signal list */}
      <div className="flex flex-col gap-2.5 p-4">
        {filtered.map((s) => {
          const isExp = expanded === s.id;
          const dColor = s.dir === "LONG" ? "#16C784" : "#EA3943";
          return (
            <button key={s.id} onClick={() => setExpanded(isExp ? null : s.id)}
              className="w-full text-left rounded-2xl border border-border overflow-hidden cursor-pointer transition-all"
              style={{ background: "rgba(15,21,32,0.9)", borderColor: isExp ? "rgba(91,140,255,0.25)" : "rgba(255,255,255,0.07)" }}>
              <div className="px-4 py-3.5">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="text-[14px] font-mono font-bold text-white">{s.asset}</span>
                      <span className="text-[8px] font-mono text-text-3 px-1.5 py-0.5 rounded border border-border bg-bg-secondary">{s.tf}</span>
                    </div>
                    <div className="text-[9px] text-text-3">{s.model} · {s.age}</div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5 shrink-0">
                    <span className="text-[10px] font-semibold px-2.5 py-1 rounded-lg"
                      style={{ color: dColor, background: `${dColor}18`, border: `1px solid ${dColor}30` }}>
                      {s.dir === "LONG" ? "▲" : "▼"} {s.dir}
                    </span>
                    <span className="text-[9px] font-mono text-text-3 capitalize"
                      style={{ color: riskColor[s.risk] }}>
                      {s.risk} risk
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <div className="text-[8px] uppercase tracking-widest text-text-3 mb-1">Probability</div>
                    <ProbBar value={s.prob} color={dColor} />
                  </div>
                  <div>
                    <div className="text-[8px] uppercase tracking-widest text-text-3 mb-1">Confidence</div>
                    <ProbBar value={s.conf} color="#5B8CFF" />
                  </div>
                </div>
              </div>

              {isExp && (
                <div className="px-4 pb-4 pt-0 border-t border-border/40">
                  <div className="grid grid-cols-3 gap-2 mt-3 mb-3">
                    {[["Score", `${s.score}/100`, "#5B8CFF"], ["Regime", s.regime, s.regime === "Bullish" ? "#16C784" : s.regime === "Bearish" ? "#EA3943" : "#8B98A9"], ["Signal Age", s.age, "#8B98A9"]].map(([lbl, val, col]) => (
                      <div key={lbl as string} className="rounded-xl bg-bg-secondary border border-border px-2.5 py-2">
                        <div className="text-[8px] text-text-3 mb-0.5">{lbl}</div>
                        <div className="text-[11px] font-mono font-semibold" style={{ color: col as string }}>{val}</div>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button className="flex-1 py-2 rounded-xl text-[10px] font-semibold cursor-pointer"
                      style={{ background: `${dColor}18`, color: dColor, border: `1px solid ${dColor}30` }}>
                      Open Chart
                    </button>
                    <button className="flex-1 py-2 rounded-xl text-[10px] font-medium border border-border text-text-2 cursor-pointer">
                      Set Alert
                    </button>
                  </div>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
