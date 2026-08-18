import { useState } from "react";

const ASSETS = [
  { id:"w1",  sym:"BTC/USD", name:"Bitcoin",         price:"$112,450", chg:"+1.82%", up:true,  sig:"LONG",  prob:79, score:82 },
  { id:"w2",  sym:"ETH/USD", name:"Ethereum",        price:"$4,120",   chg:"+2.14%", up:true,  sig:"LONG",  prob:71, score:74 },
  { id:"w3",  sym:"XAU/USD", name:"Gold",            price:"$3,350",   chg:"-0.31%", up:false, sig:"LONG",  prob:72, score:76 },
  { id:"w4",  sym:"EUR/USD", name:"Euro / US Dollar",price:"1.07120",  chg:"-0.12%", up:false, sig:"SHORT", prob:65, score:68 },
  { id:"w5",  sym:"NVDA",    name:"NVIDIA Corp.",    price:"$892.40",  chg:"+5.82%", up:true,  sig:"LONG",  prob:81, score:80 },
  { id:"w6",  sym:"SOL/USD", name:"Solana",          price:"$182.40",  chg:"+3.21%", up:true,  sig:"LONG",  prob:70, score:71 },
  { id:"w7",  sym:"GBP/USD", name:"British Pound",   price:"1.28480",  chg:"-0.08%", up:false, sig:"SHORT", prob:67, score:66 },
  { id:"w8",  sym:"WTI",     name:"Crude Oil",       price:"$82.40",   chg:"-0.92%", up:false, sig:"SHORT", prob:62, score:61 },
  { id:"w9",  sym:"SPX",     name:"S&P 500 Index",   price:"5,840",    chg:"+0.76%", up:true,  sig:"LONG",  prob:74, score:72 },
  { id:"w10", sym:"BNB/USD", name:"Binance Coin",    price:"$620.20",  chg:"+1.48%", up:true,  sig:"LONG",  prob:68, score:69 },
];

type Action = "alert" | "remove" | null;

export default function MobileWatchlist() {
  const [items, setItems] = useState(ASSETS);
  const [actions, setActions] = useState<Record<string, Action>>({});
  const [search, setSearch] = useState("");

  function toggleAction(id: string, action: Action) {
    setActions((p) => ({ ...p, [id]: p[id] === action ? null : action }));
  }

  function remove(id: string) {
    setItems((p) => p.filter((a) => a.id !== id));
    setActions((p) => { const n = { ...p }; delete n[id]; return n; });
  }

  const filtered = items.filter((a) =>
    a.sym.toLowerCase().includes(search.toLowerCase()) ||
    a.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#080B12" }}>
      {/* Header */}
      <div className="sticky top-0 z-20 px-4 pt-3 pb-3"
        style={{ background: "rgba(8,11,18,0.96)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-between mb-2.5">
          <h1 className="text-[17px] font-semibold text-white">Watchlist</h1>
          <button className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer"
            style={{ background: "rgba(91,140,255,0.15)", color: "#5B8CFF" }}>
            + Add
          </button>
        </div>
        <div className="flex items-center gap-2 rounded-xl border border-border px-3 py-2"
          style={{ background: "rgba(15,21,32,0.9)" }}>
          <span className="text-text-3 text-[12px]">⌕</span>
          <input value={search} onChange={(e) => setSearch(e.target.value)}
            placeholder="Search assets…"
            className="flex-1 bg-transparent text-[12px] text-text-1 outline-none placeholder:text-text-3" />
        </div>
      </div>

      {/* Asset cards */}
      <div className="flex flex-col gap-2 p-4">
        {filtered.map((asset) => {
          const dColor = asset.sig === "LONG" ? "#16C784" : "#EA3943";
          const act = actions[asset.id];
          return (
            <div key={asset.id} className="rounded-2xl border border-border overflow-hidden transition-all"
              style={{ background: "rgba(15,21,32,0.9)" }}>
              <div className="px-4 py-3.5 flex items-center gap-3">
                {/* Asset info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-[14px] font-mono font-bold text-white">{asset.sym}</span>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-lg"
                      style={{ color: dColor, background: `${dColor}15` }}>
                      {asset.sig === "LONG" ? "▲" : "▼"} {asset.sig}
                    </span>
                  </div>
                  <div className="text-[9px] text-text-3 truncate">{asset.name}</div>
                </div>

                {/* Price + change */}
                <div className="text-right shrink-0">
                  <div className="text-[14px] font-mono font-bold text-white">{asset.price}</div>
                  <div className="text-[11px] font-mono font-semibold" style={{ color: asset.up ? "#16C784" : "#EA3943" }}>
                    {asset.chg}
                  </div>
                </div>

                {/* Actions button */}
                <button onClick={() => toggleAction(asset.id, act === "alert" ? null : "alert")}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] shrink-0 cursor-pointer border border-border transition-all"
                  style={act ? { background: "rgba(91,140,255,0.1)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                              : { background: "rgba(255,255,255,0.04)", color: "#657286" }}>
                  ⋯
                </button>
              </div>

              {/* Prob + score strip */}
              <div className="flex border-t border-border/40">
                <div className="flex-1 px-4 py-2 flex items-center justify-between">
                  <span className="text-[8px] uppercase tracking-widest text-text-3">Prob</span>
                  <span className="text-[11px] font-mono font-semibold" style={{ color: dColor }}>{asset.prob}%</span>
                </div>
                <div className="w-px bg-border/40" />
                <div className="flex-1 px-4 py-2 flex items-center justify-between">
                  <span className="text-[8px] uppercase tracking-widest text-text-3">Score</span>
                  <span className="text-[11px] font-mono font-semibold text-blue">{asset.score}</span>
                </div>
              </div>

              {/* Action tray */}
              {act && (
                <div className="px-4 py-3 border-t border-border/40 flex gap-2">
                  <button className="flex-1 py-2 rounded-xl text-[10px] font-semibold border border-border text-text-2 cursor-pointer hover:text-text-1 transition-colors">
                    Open Chart
                  </button>
                  <button className="flex-1 py-2 rounded-xl text-[10px] font-semibold cursor-pointer"
                    style={{ background: "rgba(91,140,255,0.12)", color: "#5B8CFF", border: "1px solid rgba(91,140,255,0.25)" }}>
                    Set Alert
                  </button>
                  <button onClick={() => remove(asset.id)}
                    className="flex-1 py-2 rounded-xl text-[10px] font-semibold cursor-pointer"
                    style={{ background: "rgba(234,57,67,0.1)", color: "#EA3943", border: "1px solid rgba(234,57,67,0.2)" }}>
                    Remove
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
