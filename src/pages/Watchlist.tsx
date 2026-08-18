import React, { useState, useMemo, useRef, useCallback } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type Direction = "LONG" | "SHORT" | "NEUTRAL";
type Trend     = "bullish" | "bearish" | "neutral";
type Volatility = "low" | "medium" | "high" | "extreme";
type Regime    = "risk-on" | "risk-off" | "neutral" | "ranging";
type Category  = "crypto" | "forex" | "commodities" | "indices" | "stocks";

interface Asset {
  id: string;
  name: string;
  exchange: string;
  category: Category;
  price: string;
  priceRaw: number;
  change24h: number;
  trend: Trend;
  signal: Direction;
  probability: number;
  score: number;
  volatility: Volatility;
  regime: Regime;
  updatedMinsAgo: number;
  sparkSeed: number;
}

interface CustomWatchlist {
  id: string;
  name: string;
  assetIds: string[];
  color: string;
}

// ─── Assets ───────────────────────────────────────────────────────────────────

const ALL_ASSETS: Asset[] = [
  { id:"btc",   name:"BTC/USD",  exchange:"Binance",   category:"crypto",       price:"$112,450",  priceRaw:112450,  change24h:+2.31,  trend:"bullish", signal:"LONG",    probability:76, score:82, volatility:"medium", regime:"risk-on",  updatedMinsAgo:2,  sparkSeed:1  },
  { id:"eth",   name:"ETH/USD",  exchange:"Binance",   category:"crypto",       price:"$4,120",    priceRaw:4120,    change24h:+1.21,  trend:"bullish", signal:"LONG",    probability:71, score:78, volatility:"medium", regime:"risk-on",  updatedMinsAgo:2,  sparkSeed:2  },
  { id:"sol",   name:"SOL/USD",  exchange:"Binance",   category:"crypto",       price:"$182.40",   priceRaw:182.4,   change24h:+3.45,  trend:"bullish", signal:"LONG",    probability:72, score:71, volatility:"high",   regime:"risk-on",  updatedMinsAgo:3,  sparkSeed:3  },
  { id:"xrp",   name:"XRP/USD",  exchange:"Binance",   category:"crypto",       price:"$0.6241",   priceRaw:0.6241,  change24h:+0.88,  trend:"neutral", signal:"LONG",    probability:58, score:62, volatility:"high",   regime:"risk-on",  updatedMinsAgo:4,  sparkSeed:4  },
  { id:"xau",   name:"XAU/USD",  exchange:"COMEX",     category:"commodities",  price:"$3,350",    priceRaw:3350,    change24h:-0.32,  trend:"bullish", signal:"LONG",    probability:71, score:78, volatility:"low",    regime:"risk-off", updatedMinsAgo:3,  sparkSeed:5  },
  { id:"xag",   name:"XAG/USD",  exchange:"COMEX",     category:"commodities",  price:"$31.20",    priceRaw:31.2,    change24h:-0.85,  trend:"bullish", signal:"LONG",    probability:62, score:64, volatility:"medium", regime:"risk-off", updatedMinsAgo:5,  sparkSeed:6  },
  { id:"wti",   name:"WTI/USD",  exchange:"NYMEX",     category:"commodities",  price:"$82.40",    priceRaw:82.4,    change24h:+0.44,  trend:"neutral", signal:"SHORT",   probability:58, score:58, volatility:"medium", regime:"ranging",  updatedMinsAgo:4,  sparkSeed:7  },
  { id:"ng",    name:"Nat. Gas", exchange:"NYMEX",     category:"commodities",  price:"$2.81",     priceRaw:2.81,    change24h:-1.24,  trend:"bearish", signal:"SHORT",   probability:54, score:52, volatility:"high",   regime:"ranging",  updatedMinsAgo:6,  sparkSeed:8  },
  { id:"eurusd",name:"EUR/USD",  exchange:"Forex",     category:"forex",        price:"1.0712",    priceRaw:1.0712,  change24h:-0.68,  trend:"bearish", signal:"SHORT",   probability:68, score:73, volatility:"low",    regime:"neutral",  updatedMinsAgo:1,  sparkSeed:9  },
  { id:"gbpusd",name:"GBP/USD",  exchange:"Forex",     category:"forex",        price:"1.2554",    priceRaw:1.2554,  change24h:-0.42,  trend:"bearish", signal:"SHORT",   probability:62, score:64, volatility:"low",    regime:"neutral",  updatedMinsAgo:2,  sparkSeed:10 },
  { id:"usdjpy",name:"USD/JPY",  exchange:"Forex",     category:"forex",        price:"149.20",    priceRaw:149.2,   change24h:+0.91,  trend:"bullish", signal:"SHORT",   probability:64, score:68, volatility:"medium", regime:"neutral",  updatedMinsAgo:2,  sparkSeed:11 },
  { id:"audusd",name:"AUD/USD",  exchange:"Forex",     category:"forex",        price:"0.6540",    priceRaw:0.6540,  change24h:-0.22,  trend:"neutral", signal:"NEUTRAL", probability:48, score:48, volatility:"low",    regime:"neutral",  updatedMinsAgo:3,  sparkSeed:12 },
  { id:"spx",   name:"SPX",      exchange:"CME",       category:"indices",      price:"5,248",     priceRaw:5248,    change24h:+0.48,  trend:"bullish", signal:"LONG",    probability:67, score:67, volatility:"low",    regime:"risk-on",  updatedMinsAgo:5,  sparkSeed:13 },
  { id:"ndx",   name:"NDX",      exchange:"CME",       category:"indices",      price:"18,420",    priceRaw:18420,   change24h:+0.72,  trend:"bullish", signal:"LONG",    probability:70, score:72, volatility:"medium", regime:"risk-on",  updatedMinsAgo:5,  sparkSeed:14 },
  { id:"dax",   name:"DAX",      exchange:"EUREX",     category:"indices",      price:"18,320",    priceRaw:18320,   change24h:+0.31,  trend:"bullish", signal:"LONG",    probability:63, score:64, volatility:"low",    regime:"risk-on",  updatedMinsAgo:8,  sparkSeed:15 },
  { id:"nvda",  name:"NVDA",     exchange:"NASDAQ",    category:"stocks",       price:"$892.40",   priceRaw:892.4,   change24h:+5.82,  trend:"bullish", signal:"LONG",    probability:74, score:82, volatility:"high",   regime:"risk-on",  updatedMinsAgo:10, sparkSeed:16 },
  { id:"aapl",  name:"AAPL",     exchange:"NASDAQ",    category:"stocks",       price:"$189.40",   priceRaw:189.4,   change24h:+0.34,  trend:"neutral", signal:"NEUTRAL", probability:52, score:54, volatility:"low",    regime:"neutral",  updatedMinsAgo:10, sparkSeed:17 },
  { id:"tsla",  name:"TSLA",     exchange:"NASDAQ",    category:"stocks",       price:"$248.60",   priceRaw:248.6,   change24h:-1.82,  trend:"bearish", signal:"SHORT",   probability:58, score:56, volatility:"extreme",regime:"neutral",  updatedMinsAgo:10, sparkSeed:18 },
];

const INITIAL_CUSTOM: CustomWatchlist[] = [
  { id:"my",       name:"My Markets",     assetIds:["btc","eth","xau","eurusd","nvda","spx"],    color:"#5B8CFF" },
  { id:"longterm", name:"Long-Term",      assetIds:["btc","xau","spx","ndx"],                   color:"#16C784" },
  { id:"highvol",  name:"High Volatility",assetIds:["sol","xrp","tsla","nvda"],                 color:"#F5A524" },
];

// ─── Config ───────────────────────────────────────────────────────────────────

const catIcon: Record<Category, string> = { crypto:"◎", forex:"⬡", commodities:"◈", indices:"▲", stocks:"◆" };
const catColor: Record<Category, string> = { crypto:"#A855F7", forex:"#22D3EE", commodities:"#F97316", indices:"#5B8CFF", stocks:"#16C784" };

const trendCfg: Record<Trend,  { icon: string; color: string; label: string }> = {
  bullish: { icon:"▲", color:"#16C784", label:"Bullish" },
  bearish: { icon:"▼", color:"#EA3943", label:"Bearish" },
  neutral: { icon:"◆", color:"#8B98A9", label:"Neutral" },
};
const signalCfg: Record<Direction, { text: string; bg: string; border: string }> = {
  LONG:    { text:"#16C784", bg:"rgba(22,199,132,0.1)",   border:"rgba(22,199,132,0.25)"   },
  SHORT:   { text:"#EA3943", bg:"rgba(234,57,67,0.1)",    border:"rgba(234,57,67,0.25)"    },
  NEUTRAL: { text:"#8B98A9", bg:"rgba(139,152,169,0.08)", border:"rgba(139,152,169,0.2)"   },
};
const volCfg: Record<Volatility, { color: string; label: string }> = {
  low:     { color:"#16C784", label:"Low"     },
  medium:  { color:"#F5A524", label:"Med"     },
  high:    { color:"#EA3943", label:"High"    },
  extreme: { color:"#A855F7", label:"Extreme" },
};
const regimeCfg: Record<Regime, { color: string; label: string }> = {
  "risk-on":  { color:"#16C784", label:"Risk-On"  },
  "risk-off": { color:"#F5A524", label:"Risk-Off" },
  "neutral":  { color:"#8B98A9", label:"Neutral"  },
  "ranging":  { color:"#5B8CFF", label:"Ranging"  },
};

// ─── Sparkline ────────────────────────────────────────────────────────────────

function genSparkline(seed: number, up: boolean): number[] {
  return Array.from({ length: 20 }, (_, i) => {
    const t = i / 19;
    const trend = up ? t * 0.6 : -t * 0.6;
    const wave = Math.sin(i * 1.8 + seed * 0.7) * 0.25 + Math.sin(i * 3.4 + seed) * 0.12;
    return 0.5 + trend + wave;
  });
}

function Sparkline({ seed, up }: { seed: number; up: boolean }) {
  const data = useMemo(() => genSparkline(seed, up), [seed, up]);
  const W = 52, H = 20;
  const min = Math.min(...data), max = Math.max(...data);
  const pts = data.map((v, i) => {
    const x = (i / (data.length - 1)) * W;
    const y = H - ((v - min) / (max - min || 1)) * H;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(" ");
  const color = up ? "#16C784" : "#EA3943";
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ display: "block" }}>
      <polyline points={pts} fill="none" stroke={color} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round" />
    </svg>
  );
}

// ─── Score bar ────────────────────────────────────────────────────────────────

function ScoreBar({ score }: { score: number }) {
  const color = score >= 75 ? "#16C784" : score >= 60 ? "#F5A524" : "#EA3943";
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[12px] font-mono font-semibold w-8 text-right" style={{ color }}>{score}</span>
      <div className="w-12 h-1.5 rounded-full bg-bg-secondary overflow-hidden">
        <div className="h-full rounded-full" style={{ width: `${score}%`, backgroundColor: color, opacity: 0.75 }} />
      </div>
    </div>
  );
}

// ─── Row action menu ─────────────────────────────────────────────────────────

function RowActions({ asset, inWatchlist, onRemove, onAdd, onOpenAnalysis, onAlert }: {
  asset: Asset; inWatchlist: boolean;
  onRemove: () => void; onAdd: () => void;
  onOpenAnalysis: () => void; onAlert: () => void;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setOpen(!open)}
        className="w-7 h-7 rounded-lg flex items-center justify-center text-text-3 hover:text-text-1 hover:bg-bg-elevated transition-all cursor-pointer text-[14px]">
        ⋯
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 bg-bg-elevated border border-border rounded-xl py-1 z-20 shadow-2xl min-w-[180px]">
            {[
              { icon:"◈", label:"Open Market",          action: onOpenAnalysis },
              { icon:"⊕", label:inWatchlist ? "Remove from List" : "Add to My Markets", action: inWatchlist ? onRemove : onAdd },
              { icon:"◇", label:"Create Price Alert",   action: onAlert },
              { icon:"◆", label:"Create Signal Alert",  action: onAlert },
              { icon:"✦", label:"Open AI Analysis",     action: onOpenAnalysis },
            ].map(({ icon, label, action }) => (
              <button key={label} onClick={() => { action(); setOpen(false); }}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-[11px] text-text-2 hover:text-text-1 hover:bg-bg-secondary transition-colors cursor-pointer text-left">
                <span className="text-text-3 text-[10px] w-4 text-center">{icon}</span>
                {label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ─── Table row ────────────────────────────────────────────────────────────────

function AssetRow({ asset, inList, dragging, dragOver, onDragStart, onDragOver, onDragEnd, onDrop, onToggleList, onNotify }: {
  asset: Asset; inList: boolean; dragging: boolean; dragOver: boolean;
  onDragStart: () => void; onDragOver: () => void; onDragEnd: () => void; onDrop: () => void;
  onToggleList: () => void; onNotify: () => void;
}) {
  const tr = trendCfg[asset.trend];
  const sg = signalCfg[asset.signal];
  const vc = volCfg[asset.volatility];
  const rc = regimeCfg[asset.regime];
  const isUp = asset.change24h >= 0;

  return (
    <tr
      draggable
      onDragStart={onDragStart}
      onDragOver={(e) => { e.preventDefault(); onDragOver(); }}
      onDragEnd={onDragEnd}
      onDrop={(e) => { e.preventDefault(); onDrop(); }}
      className="border-b border-border/40 transition-colors group"
      style={{
        background: dragOver ? "rgba(91,140,255,0.06)" : dragging ? "rgba(255,255,255,0.01)" : undefined,
        opacity: dragging ? 0.5 : 1,
        cursor: "grab",
      }}
    >
      {/* Drag handle */}
      <td className="pl-3 pr-0 py-3 w-5">
        <div className="text-text-3 opacity-0 group-hover:opacity-100 transition-opacity text-[10px] cursor-grab">⠿</div>
      </td>

      {/* Asset */}
      <td className="px-3 py-3">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px] shrink-0"
            style={{ background: catColor[asset.category] + "18", color: catColor[asset.category], border: `1px solid ${catColor[asset.category]}28` }}>
            {catIcon[asset.category]}
          </div>
          <div>
            <div className="text-[12px] font-semibold text-text-1 font-mono leading-tight">{asset.name}</div>
            <div className="text-[9px] text-text-3">{asset.exchange}</div>
          </div>
        </div>
      </td>

      {/* Price + sparkline */}
      <td className="px-3 py-3">
        <div className="flex items-center gap-2">
          <div>
            <div className="text-[12px] font-mono font-semibold text-text-1">{asset.price}</div>
          </div>
          <Sparkline seed={asset.sparkSeed} up={isUp} />
        </div>
      </td>

      {/* 24h Change */}
      <td className="px-3 py-3">
        <span className="text-[11px] font-mono font-semibold px-2 py-1 rounded-lg"
          style={{ color: isUp ? "#16C784" : "#EA3943", background: isUp ? "rgba(22,199,132,0.1)" : "rgba(234,57,67,0.1)" }}>
          {isUp ? "+" : ""}{asset.change24h.toFixed(2)}%
        </span>
      </td>

      {/* Trend */}
      <td className="px-3 py-3">
        <div className="flex items-center gap-1">
          <span className="text-[9px]" style={{ color: tr.color }}>{tr.icon}</span>
          <span className="text-[11px]" style={{ color: tr.color }}>{tr.label}</span>
        </div>
      </td>

      {/* Signal */}
      <td className="px-3 py-3">
        <span className="text-[10px] font-semibold px-2 py-1 rounded-md border"
          style={{ color: sg.text, background: sg.bg, borderColor: sg.border }}>
          {asset.signal}
        </span>
      </td>

      {/* Probability */}
      <td className="px-3 py-3">
        <div className="flex items-center gap-1.5">
          <div className="w-12 h-1.5 rounded-full bg-bg-secondary overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${asset.probability}%`, backgroundColor: sg.text, opacity: 0.7 }} />
          </div>
          <span className="text-[10px] font-mono text-text-2">{asset.probability}%</span>
        </div>
      </td>

      {/* Aureon Score */}
      <td className="px-3 py-3">
        <ScoreBar score={asset.score} />
      </td>

      {/* Volatility */}
      <td className="px-3 py-3">
        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md"
          style={{ color: vc.color, background: vc.color + "15" }}>
          {vc.label}
        </span>
      </td>

      {/* Regime */}
      <td className="px-3 py-3">
        <span className="text-[9px] font-semibold" style={{ color: rc.color }}>{rc.label}</span>
      </td>

      {/* Updated */}
      <td className="px-3 py-3">
        <span className="text-[9px] font-mono text-text-3">
          {asset.updatedMinsAgo < 1 ? "Just now" : `${asset.updatedMinsAgo}m ago`}
        </span>
      </td>

      {/* Actions */}
      <td className="px-3 py-3">
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button onClick={onToggleList}
            title={inList ? "Remove" : "Add to My Markets"}
            className="w-7 h-7 rounded-lg flex items-center justify-center transition-all cursor-pointer hover:bg-bg-elevated"
            style={{ color: inList ? "#5B8CFF" : "#4B5A6B" }}>
            {inList ? "★" : "☆"}
          </button>
          <RowActions asset={asset} inWatchlist={inList} onRemove={onToggleList} onAdd={onToggleList} onOpenAnalysis={() => {}} onAlert={onNotify} />
        </div>
      </td>
    </tr>
  );
}

// ─── Card view ────────────────────────────────────────────────────────────────

function AssetCard({ asset, inList, onToggleList }: { asset: Asset; inList: boolean; onToggleList: () => void }) {
  const sg = signalCfg[asset.signal];
  const tr = trendCfg[asset.trend];
  const vc = volCfg[asset.volatility];
  const isUp = asset.change24h >= 0;

  return (
    <div className="bg-bg-elevated border border-border rounded-xl p-4 hover:border-blue/20 transition-all cursor-default">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px]"
            style={{ background: catColor[asset.category] + "18", color: catColor[asset.category] }}>
            {catIcon[asset.category]}
          </div>
          <div>
            <div className="text-[12px] font-mono font-semibold text-text-1">{asset.name}</div>
            <div className="text-[8px] text-text-3">{asset.exchange}</div>
          </div>
        </div>
        <button onClick={onToggleList} className="text-[12px] cursor-pointer" style={{ color: inList ? "#5B8CFF" : "#4B5A6B" }}>{inList ? "★" : "☆"}</button>
      </div>

      <div className="flex items-end justify-between mb-3">
        <div>
          <div className="text-[16px] font-mono font-semibold text-text-1">{asset.price}</div>
          <span className="text-[10px] font-mono font-semibold" style={{ color: isUp ? "#16C784" : "#EA3943" }}>
            {isUp ? "+" : ""}{asset.change24h.toFixed(2)}%
          </span>
        </div>
        <Sparkline seed={asset.sparkSeed} up={isUp} />
      </div>

      <div className="flex items-center gap-1.5 flex-wrap">
        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md border" style={{ color: sg.text, background: sg.bg, borderColor: sg.border }}>
          {asset.signal} {asset.probability}%
        </span>
        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md" style={{ color: tr.color, background: tr.color + "12" }}>
          {trendCfg[asset.trend].label}
        </span>
        <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md" style={{ color: vc.color, background: vc.color + "12" }}>
          {vc.label} Vol
        </span>
      </div>

      <div className="flex items-center justify-between mt-2.5 pt-2.5 border-t border-border/50">
        <span className="text-[8px] uppercase tracking-widest font-medium" style={{ color: regimeCfg[asset.regime].color }}>{regimeCfg[asset.regime].label}</span>
        <ScoreBar score={asset.score} />
      </div>
    </div>
  );
}

// ─── Intelligence sidebar ────────────────────────────────────────────────────

function IntelligenceSidebar({ assets }: { assets: Asset[] }) {
  if (assets.length === 0) return null;

  const strongest = [...assets].sort((a, b) => b.score - a.score)[0];
  const biggest   = [...assets].sort((a, b) => Math.abs(b.change24h) - Math.abs(a.change24h))[0];
  const highestVol = assets.find((a) => a.volatility === "extreme") ?? [...assets].sort((a, b) => b.score - a.score)[0];

  const regimeBreakdown = (() => {
    const map: Record<string, number> = {};
    assets.forEach((a) => { map[a.regime] = (map[a.regime] ?? 0) + 1; });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  })();

  const bullCount = assets.filter((a) => a.signal === "LONG").length;
  const bearCount = assets.filter((a) => a.signal === "SHORT").length;

  return (
    <div className="w-60 shrink-0 border-l border-border bg-bg-primary flex flex-col overflow-hidden">
      <div className="px-4 py-3 border-b border-border">
        <div className="text-[9px] uppercase tracking-widest text-text-3 mb-0.5 font-semibold">Watchlist Intelligence</div>
        <div className="text-[10px] text-text-3">{assets.length} assets monitored</div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">

        {/* Key insights */}
        <div className="flex flex-col gap-2">
          {[
            {
              label: "Strongest Signal",
              icon: "◆",
              color: "#16C784",
              main: `${strongest?.name}`,
              sub: `${strongest?.signal} · ${strongest?.probability}% · Score ${strongest?.score}`,
            },
            {
              label: "Largest Move",
              icon: "▲",
              color: biggest.change24h >= 0 ? "#16C784" : "#EA3943",
              main: biggest.name,
              sub: `${biggest.change24h >= 0 ? "+" : ""}${biggest.change24h.toFixed(2)}% (24H)`,
            },
            {
              label: "Highest Volatility",
              icon: "⚡",
              color: "#F5A524",
              main: highestVol.name,
              sub: `${volCfg[highestVol.volatility].label} · ${highestVol.regime}`,
            },
            {
              label: "Recent Signal Change",
              icon: "↻",
              color: "#5B8CFF",
              main: "EUR/USD",
              sub: "NEUTRAL → SHORT (2H ago)",
            },
            {
              label: "Highest Risk",
              icon: "⚠",
              color: "#EA3943",
              main: "XAU/USD",
              sub: "CPI event approaching today",
            },
          ].map(({ label, icon, color, main, sub }) => (
            <div key={label} className="bg-bg-elevated rounded-xl border border-border p-3">
              <div className="flex items-center gap-1.5 mb-1.5">
                <span className="text-[10px]" style={{ color }}>{icon}</span>
                <span className="text-[8px] uppercase tracking-widest font-semibold text-text-3">{label}</span>
              </div>
              <div className="text-[11px] font-semibold font-mono text-text-1">{main}</div>
              <div className="text-[9px] text-text-3 mt-0.5 leading-snug">{sub}</div>
            </div>
          ))}
        </div>

        {/* Signal breakdown */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Signal Breakdown</div>
          <div className="bg-bg-elevated rounded-xl border border-border p-3">
            {([["LONG", bullCount, "#16C784"], ["SHORT", bearCount, "#EA3943"], ["NEUTRAL", assets.length - bullCount - bearCount, "#8B98A9"]] as const).map(([label, count, color]) => (
              <div key={label} className="flex items-center gap-2 mb-2 last:mb-0">
                <span className="text-[9px] font-semibold w-12 shrink-0" style={{ color: color as string }}>{label}</span>
                <div className="flex-1 h-1.5 rounded-full bg-bg-secondary overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${((count as number) / assets.length) * 100}%`, backgroundColor: color as string, opacity: 0.75 }} />
                </div>
                <span className="text-[9px] font-mono text-text-3 w-4 text-right">{count as number}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Regime breakdown */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Regime Distribution</div>
          <div className="flex flex-col gap-1.5">
            {regimeBreakdown.map(([regime, count]) => {
              const rc = regimeCfg[regime as Regime];
              return (
                <div key={regime} className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: rc.color }} />
                  <span className="text-[10px] text-text-2 flex-1">{rc.label}</span>
                  <span className="text-[9px] font-mono text-text-3">{count} / {assets.length}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Alerts */}
        <div>
          <div className="text-[9px] uppercase tracking-widest text-text-3 mb-2 font-semibold">Active Alerts</div>
          {[
            { asset:"BTC/USD", type:"Price Alert", desc:"Alert if below $108,000" },
            { asset:"XAU/USD", type:"Signal Alert", desc:"Alert on signal change" },
          ].map((a) => (
            <div key={a.asset + a.type} className="flex items-start gap-2 mb-2 bg-bg-elevated rounded-lg border border-border p-2.5">
              <span className="text-warn text-[10px] mt-0.5 shrink-0">◇</span>
              <div>
                <div className="text-[10px] font-mono font-medium text-text-1">{a.asset}</div>
                <div className="text-[9px] text-text-3">{a.type}</div>
                <div className="text-[9px] text-text-3 italic">{a.desc}</div>
              </div>
            </div>
          ))}
          <button className="w-full text-center text-[9px] text-blue hover:underline cursor-pointer py-1">+ Add alert</button>
        </div>
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ onAdd }: { onAdd: () => void }) {
  return (
    <div className="flex-1 flex items-center justify-center py-20">
      <div className="text-center max-w-xs">
        <div className="text-5xl opacity-10 mb-6">☆</div>
        <h3 className="text-[15px] font-semibold text-text-1 mb-2">No markets added yet</h3>
        <p className="text-[12px] text-text-3 leading-relaxed mb-6">Add markets to this watchlist to monitor prices, signals, and AI-generated insights.</p>
        <button onClick={onAdd}
          className="px-5 py-2.5 rounded-xl bg-blue text-white text-[12px] font-semibold cursor-pointer hover:opacity-90 transition-opacity">
          Add your first market
        </button>
      </div>
    </div>
  );
}

// ─── Modals ───────────────────────────────────────────────────────────────────

function AddAssetModal({ onAdd, onClose, existingIds }: {
  onAdd: (id: string) => void; onClose: () => void; existingIds: string[];
}) {
  const [q, setQ] = useState("");
  const filtered = ALL_ASSETS.filter((a) =>
    (a.name.toLowerCase().includes(q.toLowerCase()) || a.category.includes(q.toLowerCase())) &&
    !existingIds.includes(a.id)
  );
  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[380px] bg-bg-elevated border border-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-text-1">Add Asset</h2>
          <button onClick={onClose} className="text-text-3 hover:text-text-1 cursor-pointer text-lg w-6 h-6 flex items-center justify-center">×</button>
        </div>
        <div className="px-4 py-3 border-b border-border">
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-3 text-[11px]">⌕</span>
            <input autoFocus type="text" value={q} onChange={(e) => setQ(e.target.value)}
              placeholder="Search assets..."
              className="w-full bg-bg-secondary border border-border rounded-lg pl-8 pr-3 py-2 text-[12px] text-text-1 placeholder:text-text-3 outline-none focus:border-blue/40 transition-colors" />
          </div>
        </div>
        <div className="overflow-y-auto max-h-72 p-2">
          {filtered.length === 0 && <p className="text-center text-[11px] text-text-3 py-8">No assets found.</p>}
          {filtered.map((a) => (
            <button key={a.id} onClick={() => { onAdd(a.id); onClose(); }}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-bg-secondary transition-colors cursor-pointer text-left">
              <div className="w-7 h-7 rounded-lg flex items-center justify-center text-[11px]"
                style={{ background: catColor[a.category] + "18", color: catColor[a.category] }}>
                {catIcon[a.category]}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-mono font-semibold text-text-1">{a.name}</div>
                <div className="text-[9px] text-text-3">{a.exchange} · {a.category}</div>
              </div>
              <span className="text-[11px] font-mono text-text-2">{a.price}</span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}

function CreateWatchlistModal({ onCreate, onClose }: { onCreate: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState("#5B8CFF");
  const colors = ["#5B8CFF","#16C784","#F5A524","#EA3943","#A855F7","#22D3EE","#F97316"];
  return (
    <>
      <div className="fixed inset-0 bg-black/60 z-40" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[340px] bg-bg-elevated border border-border rounded-2xl shadow-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-text-1">Create Watchlist</h2>
          <button onClick={onClose} className="text-text-3 hover:text-text-1 cursor-pointer text-lg">×</button>
        </div>
        <div className="px-5 py-4 flex flex-col gap-4">
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Name</label>
            <input autoFocus type="text" value={name} onChange={(e) => setName(e.target.value)}
              placeholder="e.g. My Crypto Picks"
              className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[12px] text-text-1 placeholder:text-text-3 outline-none focus:border-blue/40 transition-colors" />
          </div>
          <div>
            <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Color</label>
            <div className="flex gap-2">
              {colors.map((c) => (
                <button key={c} onClick={() => setColor(c)}
                  className="w-6 h-6 rounded-full cursor-pointer transition-all border-2"
                  style={{ backgroundColor: c, borderColor: color === c ? "white" : "transparent" }} />
              ))}
            </div>
          </div>
          <button
            disabled={!name.trim()}
            onClick={() => { onCreate(name.trim()); onClose(); }}
            className="w-full py-2.5 rounded-xl text-[12px] font-semibold transition-all cursor-pointer disabled:opacity-40"
            style={{ background: "#5B8CFF", color: "white" }}>
            Create Watchlist
          </button>
        </div>
      </div>
    </>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

const BUILTIN_TABS = [
  { id: "all",          label: "All Markets",  filter: null as Category | null },
  { id: "crypto",       label: "Crypto",        filter: "crypto" as Category },
  { id: "forex",        label: "Forex",         filter: "forex" as Category },
  { id: "commodities",  label: "Commodities",   filter: "commodities" as Category },
  { id: "indices",      label: "Indices",        filter: "indices" as Category },
  { id: "stocks",       label: "Stocks",         filter: "stocks" as Category },
];

export default function WatchlistPage() {
  const [activeTab,    setActiveTab]    = useState("all");
  const [customWLs,    setCustomWLs]    = useState<CustomWatchlist[]>(INITIAL_CUSTOM);
  const [myMarkets,    setMyMarkets]    = useState<string[]>(["btc","eth","xau","eurusd","nvda","spx"]);
  const [searchQ,      setSearchQ]      = useState("");
  const [viewMode,     setViewMode]     = useState<"table" | "cards">("table");
  const [sortCol,      setSortCol]      = useState<string>("score");
  const [sortDir,      setSortDir]      = useState<"asc" | "desc">("desc");
  const [showAddAsset, setShowAddAsset] = useState(false);
  const [showCreateWL, setShowCreateWL] = useState(false);
  const [draggedId,    setDraggedId]    = useState<string | null>(null);
  const [dragOverId,   setDragOverId]   = useState<string | null>(null);
  const [toast,        setToast]        = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  }

  // Determine displayed assets
  const displayedAssets = useMemo(() => {
    const builtin = BUILTIN_TABS.find((t) => t.id === activeTab);
    const custom  = customWLs.find((w) => w.id === activeTab);
    let pool: Asset[];

    if (custom) {
      pool = custom.assetIds.map((id) => ALL_ASSETS.find((a) => a.id === id)!).filter(Boolean);
    } else if (builtin) {
      pool = builtin.filter ? ALL_ASSETS.filter((a) => a.category === builtin.filter) : ALL_ASSETS;
    } else {
      pool = ALL_ASSETS;
    }

    if (searchQ.trim()) {
      const q = searchQ.toLowerCase();
      pool = pool.filter((a) => a.name.toLowerCase().includes(q) || a.category.includes(q) || a.exchange.toLowerCase().includes(q));
    }

    return [...pool].sort((a, b) => {
      const mult = sortDir === "asc" ? 1 : -1;
      if (sortCol === "score")    return (a.score - b.score) * mult;
      if (sortCol === "change")   return (a.change24h - b.change24h) * mult;
      if (sortCol === "prob")     return (a.probability - b.probability) * mult;
      return 0;
    });
  }, [activeTab, customWLs, searchQ, sortCol, sortDir]);

  function toggleSort(col: string) {
    if (sortCol === col) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortCol(col); setSortDir("desc"); }
  }

  function toggleMyMarkets(id: string) {
    setMyMarkets((prev) => prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]);
    showToast(myMarkets.includes(id) ? "Removed from My Markets" : "Added to My Markets");
  }

  function createWatchlist(name: string) {
    const id = name.toLowerCase().replace(/\s+/g, "-") + "-" + Date.now();
    setCustomWLs((prev) => [...prev, { id, name, assetIds: [], color: "#5B8CFF" }]);
    setActiveTab(id);
    showToast(`Watchlist "${name}" created`);
  }

  function addAssetToCurrentWL(assetId: string) {
    const custom = customWLs.find((w) => w.id === activeTab);
    if (custom) {
      setCustomWLs((prev) => prev.map((w) => w.id === activeTab ? { ...w, assetIds: [...w.assetIds, assetId] } : w));
      showToast("Asset added to watchlist");
    }
  }

  // Drag-and-drop reorder (custom WL only)
  function handleDrop(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    const custom = customWLs.find((w) => w.id === activeTab);
    if (!custom) return;
    const ids = [...custom.assetIds];
    const fi = ids.indexOf(draggedId), ti = ids.indexOf(targetId);
    if (fi === -1 || ti === -1) return;
    ids.splice(fi, 1); ids.splice(ti, 0, draggedId);
    setCustomWLs((prev) => prev.map((w) => w.id === activeTab ? { ...w, assetIds: ids } : w));
    setDraggedId(null); setDragOverId(null);
  }

  const isCustomTab = !!customWLs.find((w) => w.id === activeTab);

  const SortHeader = ({ col, label }: { col: string; label: string }) => (
    <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3 whitespace-nowrap cursor-pointer hover:text-text-2 transition-colors select-none"
      onClick={() => toggleSort(col)}>
      <span>{label}</span>
      {sortCol === col && <span className="ml-1" style={{ color: "#5B8CFF" }}>{sortDir === "desc" ? "↓" : "↑"}</span>}
    </th>
  );

  return (
    <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>
      <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

        {/* ── Header ── */}
        <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">Watchlist</h1>
              <p className="text-[12px] text-text-3 mt-0.5">Monitor the markets that matter to you.</p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {/* Search */}
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-3 text-[11px]">⌕</span>
                <input type="text" value={searchQ} onChange={(e) => setSearchQ(e.target.value)}
                  placeholder="Search markets..."
                  className="bg-bg-elevated border border-border rounded-lg pl-8 pr-3 py-2 text-[11px] text-text-1 placeholder:text-text-3 outline-none focus:border-blue/40 transition-colors w-44 font-mono" />
              </div>
              {/* View toggle */}
              <div className="flex gap-0.5 bg-bg-elevated border border-border rounded-lg p-0.5">
                {(["table", "cards"] as const).map((v) => (
                  <button key={v} onClick={() => setViewMode(v)}
                    className="px-2.5 py-1.5 rounded-md text-[10px] font-medium transition-all cursor-pointer"
                    style={viewMode === v ? { background: "#5B8CFF", color: "white" } : { color: "#8B98A9" }}>
                    {v === "table" ? "≡" : "⊞"}
                  </button>
                ))}
              </div>
              <button onClick={() => setShowCreateWL(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-bg-elevated border border-border text-[11px] text-text-2 hover:text-text-1 hover:border-blue/30 transition-all cursor-pointer">
                <span>⊕</span> Create Watchlist
              </button>
              <button onClick={() => setShowAddAsset(true)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-medium cursor-pointer hover:opacity-90 transition-opacity"
                style={{ background: "#5B8CFF", color: "white" }}>
                <span>+</span> Add Asset
              </button>
            </div>
          </div>
        </div>

        {/* ── Tab bar ── */}
        <div className="shrink-0 px-6 border-b border-border bg-bg-primary flex items-center gap-0 overflow-x-auto">
          {/* Built-in tabs */}
          {BUILTIN_TABS.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)}
              className="px-4 py-3 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap border-b-2 -mb-px shrink-0"
              style={activeTab === tab.id ? { color: "#5B8CFF", borderColor: "#5B8CFF" } : { color: "#657286", borderColor: "transparent" }}>
              {tab.label}
            </button>
          ))}
          {/* Divider */}
          <div className="w-px h-5 bg-border mx-2 shrink-0" />
          {/* Custom watchlists */}
          {customWLs.map((wl) => (
            <button key={wl.id} onClick={() => setActiveTab(wl.id)}
              className="flex items-center gap-1.5 px-4 py-3 text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap border-b-2 -mb-px shrink-0"
              style={activeTab === wl.id ? { color: wl.color, borderColor: wl.color } : { color: "#657286", borderColor: "transparent" }}>
              <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: wl.color, opacity: 0.7 }} />
              {wl.name}
              <span className="text-[9px] ml-0.5 opacity-60">{wl.assetIds.length}</span>
            </button>
          ))}
        </div>

        {/* ── Content ── */}
        <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
          {displayedAssets.length === 0 ? (
            <EmptyState onAdd={() => setShowAddAsset(true)} />
          ) : viewMode === "cards" ? (
            <div className="p-6 grid grid-cols-4 gap-3">
              {displayedAssets.map((a) => (
                <AssetCard key={a.id} asset={a} inList={myMarkets.includes(a.id)} onToggleList={() => toggleMyMarkets(a.id)} />
              ))}
            </div>
          ) : (
            <table className="w-full border-collapse">
              <thead className="sticky top-0 z-10 bg-bg-base">
                <tr>
                  <th className="w-5 pl-3" />
                  <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3 whitespace-nowrap">Asset</th>
                  <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3 whitespace-nowrap">Price</th>
                  <SortHeader col="change" label="24H Change" />
                  <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3">Trend</th>
                  <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3">Signal</th>
                  <SortHeader col="prob" label="Probability" />
                  <SortHeader col="score" label="Aureon Score" />
                  <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3">Volatility</th>
                  <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3">Regime</th>
                  <th className="text-left px-3 py-2.5 text-[8px] uppercase tracking-widest font-semibold text-text-3">Updated</th>
                  <th className="px-3 py-2.5 w-20" />
                </tr>
                <tr><td colSpan={12} className="border-b border-border" /></tr>
              </thead>
              <tbody>
                {displayedAssets.map((a) => (
                  <AssetRow
                    key={a.id}
                    asset={a}
                    inList={myMarkets.includes(a.id)}
                    dragging={draggedId === a.id}
                    dragOver={dragOverId === a.id}
                    onDragStart={() => setDraggedId(a.id)}
                    onDragOver={() => setDragOverId(a.id)}
                    onDragEnd={() => { setDraggedId(null); setDragOverId(null); }}
                    onDrop={() => handleDrop(a.id)}
                    onToggleList={() => toggleMyMarkets(a.id)}
                    onNotify={() => showToast("Alert created")}
                  />
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Footer bar */}
        <div className="shrink-0 px-6 py-2 border-t border-border flex items-center gap-4 text-[9px] text-text-3">
          <span className="font-mono">{displayedAssets.length} assets</span>
          <span className="font-mono">{displayedAssets.filter((a) => a.signal === "LONG").length} LONG · {displayedAssets.filter((a) => a.signal === "SHORT").length} SHORT · {displayedAssets.filter((a) => a.signal === "NEUTRAL").length} NEUTRAL</span>
          {isCustomTab && <span className="italic">Drag rows to reorder this watchlist</span>}
          <div className="flex-1" />
          <span className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />Live · Last refresh 09:42 UTC</span>
        </div>
      </div>

      {/* ── Intelligence sidebar ── */}
      <IntelligenceSidebar assets={displayedAssets} />

      {/* ── Modals ── */}
      {showAddAsset && (
        <AddAssetModal
          existingIds={isCustomTab ? (customWLs.find((w) => w.id === activeTab)?.assetIds ?? []) : myMarkets}
          onAdd={isCustomTab ? addAssetToCurrentWL : (id) => { setMyMarkets((p) => [...p, id]); showToast("Added to My Markets"); }}
          onClose={() => setShowAddAsset(false)}
        />
      )}
      {showCreateWL && (
        <CreateWatchlistModal onCreate={createWatchlist} onClose={() => setShowCreateWL(false)} />
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-bg-elevated border border-border shadow-2xl text-[11px] text-text-1 font-medium flex items-center gap-2">
          <span className="text-bull text-[10px]">✓</span>
          {toast}
        </div>
      )}
    </div>
  );
}
