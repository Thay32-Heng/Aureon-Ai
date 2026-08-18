import React, { useState, useMemo } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type AlertCategory = "Price" | "Signal" | "Probability" | "Aureon Score" | "Volatility" | "Economic Event" | "News" | "Market Regime" | "Portfolio" | "Risk";
type AlertStatus = "active" | "paused" | "triggered";

interface AlertItem {
  id: string;
  name: string;
  category: AlertCategory;
  asset: string;
  condition: string;
  status: AlertStatus;
  lastTriggered: string | null;
  created: string;
}

interface HistoryItem {
  id: string;
  time: string;
  name: string;
  asset: string;
  trigger: string;
  action: "viewed" | "dismissed" | "acknowledged";
}

// ─── Constants ────────────────────────────────────────────────────────────────

const CATEGORIES: { label: AlertCategory; icon: string }[] = [
  { label: "Price",          icon: "$" },
  { label: "Signal",         icon: "◆" },
  { label: "Probability",    icon: "%" },
  { label: "Aureon Score",   icon: "✦" },
  { label: "Volatility",     icon: "⚡" },
  { label: "Economic Event", icon: "◻" },
  { label: "News",           icon: "≡" },
  { label: "Market Regime",  icon: "◈" },
  { label: "Portfolio",      icon: "⬡" },
  { label: "Risk",           icon: "⊙" },
];

const INITIAL_ALERTS: AlertItem[] = [
  { id:"a1", name:"BTC Price Alert",    category:"Price",          asset:"BTC/USD", condition:"Price > $115,000",       status:"active",  lastTriggered:null,           created:"Aug 12, 2026" },
  { id:"a2", name:"Signal Change",      category:"Signal",         asset:"BTC/USD", condition:"LONG → SHORT",           status:"active",  lastTriggered:"2 hours ago",  created:"Aug 10, 2026" },
  { id:"a3", name:"ETH Volatility",     category:"Volatility",     asset:"ETH/USD", condition:"Volatility > 80%",       status:"paused",  lastTriggered:"Yesterday",    created:"Aug 8, 2026"  },
  { id:"a4", name:"CPI Release",        category:"Economic Event", asset:"US CPI",  condition:"High Impact Release",    status:"active",  lastTriggered:null,           created:"Aug 6, 2026"  },
  { id:"a5", name:"NVDA Score Drop",    category:"Aureon Score",   asset:"NVDA",    condition:"Aureon Score < 50",      status:"active",  lastTriggered:"3 days ago",   created:"Aug 4, 2026"  },
  { id:"a6", name:"BTC Regime Change",  category:"Market Regime",  asset:"BTC/USD", condition:"Regime → Bear",         status:"active",  lastTriggered:null,           created:"Aug 2, 2026"  },
  { id:"a7", name:"Portfolio Drawdown", category:"Portfolio",      asset:"Portfolio","condition":"Drawdown > 8%",       status:"paused",  lastTriggered:"1 week ago",   created:"Jul 28, 2026" },
];

const INITIAL_HISTORY: HistoryItem[] = [
  { id:"h1", time:"14:32", name:"Signal Change",   asset:"BTC/USD", trigger:"LONG → SHORT signal issued by Chronos v3.2",  action:"viewed"       },
  { id:"h2", time:"11:08", name:"NVDA Score Drop", asset:"NVDA",    trigger:"Aureon Score dropped from 72 to 49",          action:"acknowledged" },
  { id:"h3", time:"09:45", name:"ETH Volatility",  asset:"ETH/USD", trigger:"30-day volatility reached 81.3%",             action:"dismissed"    },
  { id:"h4", time:"Yesterday 16:20", name:"Portfolio Drawdown", asset:"Portfolio", trigger:"Portfolio drawdown hit -8.4%", action:"viewed" },
  { id:"h5", time:"Yesterday 08:00", name:"CPI Release", asset:"US CPI", trigger:"High-impact CPI print: +0.4% MoM vs +0.3% est.", action:"viewed" },
];

const ASSETS = ["BTC/USD","ETH/USD","SOL/USD","XAU/USD","XAG/USD","EUR/USD","GBP/USD","NVDA","AAPL","SPX","NDX","Portfolio","US CPI","FOMC Rate","NFP"];
const OPERATORS = ["> (greater than)", "< (less than)", "= (equals)", "Crosses above", "Crosses below", "Changes to"];

// ─── Toggle switch ────────────────────────────────────────────────────────────

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} aria-pressed={on}
      className="relative rounded-full cursor-pointer transition-all shrink-0 focus:outline-none"
      style={{ width: 36, height: 20, background: on ? "#5B8CFF" : "rgba(255,255,255,0.1)" }}>
      <div className="absolute top-[2px] rounded-full bg-white shadow transition-all"
        style={{ width: 16, height: 16, left: on ? 18 : 2 }} />
    </button>
  );
}

// ─── Status badge ─────────────────────────────────────────────────────────────

function StatusBadge({ status }: { status: AlertStatus }) {
  const map = {
    active:    { color: "#16C784", bg: "rgba(22,199,132,0.1)",  dot: "#16C784", label: "Active"    },
    paused:    { color: "#8B98A9", bg: "rgba(139,152,169,0.1)", dot: "#4B5A6B", label: "Paused"    },
    triggered: { color: "#F5A524", bg: "rgba(245,165,36,0.1)",  dot: "#F5A524", label: "Triggered" },
  };
  const s = map[status];
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-semibold"
      style={{ color: s.color, background: s.bg }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.dot, opacity: status === "active" ? 1 : 0.5 }} />
      {s.label}
    </span>
  );
}

// ─── Category chip ────────────────────────────────────────────────────────────

function CategoryChip({ cat, active, count, onClick }: { cat: typeof CATEGORIES[0]; active: boolean; count: number; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-medium whitespace-nowrap transition-all cursor-pointer border shrink-0"
      style={active
        ? { background: "rgba(91,140,255,0.12)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
        : { background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.06)", color: "#8B98A9" }}>
      <span style={{ fontFamily: "monospace", fontSize: 10 }}>{cat.icon}</span>
      {cat.label}
      {count > 0 && (
        <span className="ml-0.5 text-[8px] px-1 rounded-sm font-mono"
          style={{ background: active ? "rgba(91,140,255,0.25)" : "rgba(255,255,255,0.06)", color: active ? "#5B8CFF" : "#657286" }}>
          {count}
        </span>
      )}
    </button>
  );
}

// ─── Create Alert modal ───────────────────────────────────────────────────────

function CreateAlertModal({ onAdd, onClose }: {
  onAdd: (a: AlertItem) => void;
  onClose: () => void;
}) {
  const [name,      setName]      = useState("");
  const [category,  setCategory]  = useState<AlertCategory>("Price");
  const [asset,     setAsset]     = useState("BTC/USD");
  const [operator,  setOperator]  = useState(OPERATORS[0]);
  const [threshold, setThreshold] = useState("");
  const [channels,  setChannels]  = useState({ inApp: true, email: false, push: false, telegram: false, discord: false });

  const cat = CATEGORIES.find((c) => c.label === category)!;

  function submit() {
    if (!name.trim() || !threshold.trim()) return;
    const op = operator.split(" (")[0];
    onAdd({
      id: "a" + Date.now(),
      name: name.trim(),
      category,
      asset,
      condition: `${category === "Price" ? "Price" : category} ${op} ${threshold}`,
      status: "active",
      lastTriggered: null,
      created: "Aug 18, 2026",
    });
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 bg-black/70 z-40 backdrop-blur-sm" onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[480px] bg-bg-elevated border border-border rounded-2xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 border-b border-border flex items-center justify-between">
          <div>
            <h2 className="text-[13px] font-semibold text-text-1">Create Alert</h2>
            <p className="text-[9px] text-text-3 mt-0.5">Configure your market intelligence notification</p>
          </div>
          <button onClick={onClose} className="text-text-3 hover:text-text-1 cursor-pointer text-xl leading-none">×</button>
        </div>

        <div className="px-6 py-5 flex flex-col gap-5">
          {/* Name */}
          <div>
            <label className="block text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1.5">Alert Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. BTC breakout alert"
              className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[12px] text-text-1 outline-none focus:border-blue/40 font-mono" />
          </div>

          {/* Category */}
          <div>
            <label className="block text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1.5">Category</label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button key={c.label} onClick={() => setCategory(c.label)}
                  className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[9px] font-medium border transition-all cursor-pointer"
                  style={category === c.label
                    ? { background: "rgba(91,140,255,0.12)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                    : { background: "transparent", borderColor: "rgba(255,255,255,0.06)", color: "#657286" }}>
                  <span style={{ fontFamily: "monospace", fontSize: 9 }}>{c.icon}</span>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Condition row */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1.5">Asset</label>
              <select value={asset} onChange={(e) => setAsset(e.target.value)}
                className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none">
                {ASSETS.map((a) => <option key={a}>{a}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1.5">Operator</label>
              <select value={operator} onChange={(e) => setOperator(e.target.value)}
                className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none">
                {OPERATORS.map((o) => <option key={o}>{o}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1.5">Value / Threshold</label>
              <input value={threshold} onChange={(e) => setThreshold(e.target.value)} placeholder="e.g. $115,000"
                className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40" />
            </div>
          </div>

          {/* Notification channels */}
          <div>
            <label className="block text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-2">Notification Channels</label>
            <div className="grid grid-cols-2 gap-2">
              {(Object.keys(channels) as (keyof typeof channels)[]).map((ch) => {
                const labels = { inApp: "In-App", email: "Email", push: "Push", telegram: "Telegram", discord: "Discord" };
                const icons  = { inApp: "◎", email: "✉", push: "◇", telegram: "✈", discord: "⬡" };
                return (
                  <div key={ch} className="flex items-center justify-between px-3 py-2 rounded-lg bg-bg-secondary border border-border">
                    <div className="flex items-center gap-2">
                      <span className="text-text-3 text-[10px]">{icons[ch]}</span>
                      <span className="text-[10px] text-text-2">{labels[ch]}</span>
                    </div>
                    <Toggle on={channels[ch]} onChange={(v) => setChannels((p) => ({ ...p, [ch]: v }))} />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-1">
            <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-[11px] font-medium bg-bg-secondary border border-border text-text-2 hover:text-text-1 transition-colors cursor-pointer">
              Cancel
            </button>
            <button onClick={submit} disabled={!name.trim() || !threshold.trim()}
              className="flex-1 py-2.5 rounded-xl text-[12px] font-semibold transition-all cursor-pointer disabled:opacity-40"
              style={{ background: "#5B8CFF", color: "white" }}>
              Create Alert
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

// ─── Intelligence Alert panel ─────────────────────────────────────────────────

function IntelligencePanel() {
  const [asset,     setAsset]     = useState("BTC/USD");
  const [timeframe, setTimeframe] = useState("4H");
  const [conditions, setConditions] = useState([
    { metric: "Probability",  op: ">", value: "75" },
    { metric: "Confidence",   op: ">", value: "80" },
    { metric: "Aureon Score", op: ">", value: "75" },
  ]);
  const [channels, setChannels] = useState({ inApp: true, email: true, push: false, telegram: false, discord: false });
  const [saved, setSaved] = useState(false);

  function updateCond(i: number, field: "op" | "value", val: string) {
    setConditions((prev) => prev.map((c, idx) => idx === i ? { ...c, [field]: val } : c));
  }

  function save() { setSaved(true); setTimeout(() => setSaved(false), 2000); }

  const channelLabels = { inApp: "In-App", email: "Email", push: "Push", telegram: "Telegram", discord: "Discord" };
  const channelIcons  = { inApp: "◎", email: "✉", push: "◇", telegram: "✈", discord: "⬡" };

  return (
    <div className="rounded-2xl border border-border overflow-hidden relative" style={{ background: "linear-gradient(160deg, rgba(91,140,255,0.06) 0%, rgba(168,85,247,0.04) 50%, rgba(15,21,32,0) 100%)" }}>
      {/* Glow accent */}
      <div className="absolute top-0 right-0 w-40 h-40 rounded-full pointer-events-none"
        style={{ background: "radial-gradient(circle, rgba(168,85,247,0.08) 0%, transparent 70%)" }} />

      <div className="relative px-5 py-4 border-b border-border flex items-center gap-2.5">
        <div className="w-6 h-6 rounded-lg flex items-center justify-center text-[10px]"
          style={{ background: "linear-gradient(135deg, rgba(91,140,255,0.3), rgba(168,85,247,0.3))", color: "#A78BFA" }}>
          ✦
        </div>
        <div>
          <div className="text-[11px] font-semibold text-text-1">Aureon Intelligence Alert</div>
          <div className="text-[9px] text-text-3 mt-0.5">Multi-condition AI-powered notification</div>
        </div>
        <div className="ml-auto text-[8px] px-2 py-0.5 rounded-md font-semibold"
          style={{ background: "rgba(168,85,247,0.15)", color: "#A78BFA", border: "1px solid rgba(168,85,247,0.2)" }}>
          PREMIUM
        </div>
      </div>

      <div className="relative p-5 flex flex-col gap-4">
        {/* Asset + Timeframe */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[8px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Asset</label>
            <select value={asset} onChange={(e) => setAsset(e.target.value)}
              className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none">
              {ASSETS.map((a) => <option key={a}>{a}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[8px] uppercase tracking-widest text-text-3 font-semibold block mb-1.5">Timeframe</label>
            <div className="flex gap-1">
              {["1H","4H","1D","1W"].map((tf) => (
                <button key={tf} onClick={() => setTimeframe(tf)}
                  className="flex-1 py-2 rounded-lg text-[9px] font-mono font-medium border transition-all cursor-pointer"
                  style={timeframe === tf
                    ? { background: "rgba(91,140,255,0.15)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                    : { background: "transparent", borderColor: "rgba(255,255,255,0.06)", color: "#657286" }}>
                  {tf}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Compound conditions */}
        <div>
          <label className="text-[8px] uppercase tracking-widest text-text-3 font-semibold block mb-2">Compound Conditions — ALL must be true</label>
          <div className="flex flex-col gap-1.5">
            {conditions.map((c, i) => (
              <React.Fragment key={i}>
                <div className="flex items-center gap-2 bg-bg-secondary rounded-xl border border-border px-3 py-2.5">
                  <span className="text-[10px] font-mono text-blue w-24 shrink-0">{c.metric}</span>
                  <select value={c.op} onChange={(e) => updateCond(i, "op", e.target.value)}
                    className="bg-transparent border border-border rounded-md px-2 py-1 text-[10px] font-mono text-text-2 outline-none w-14">
                    {[">","<","=","≥","≤"].map((o) => <option key={o}>{o}</option>)}
                  </select>
                  <input value={c.value} onChange={(e) => updateCond(i, "value", e.target.value)}
                    className="flex-1 bg-transparent text-[11px] font-mono font-semibold text-text-1 outline-none text-right" />
                  <span className="text-[9px] text-text-3">%</span>
                </div>
                {i < conditions.length - 1 && (
                  <div className="flex items-center gap-2 px-3">
                    <div className="flex-1 h-px bg-border" />
                    <span className="text-[8px] font-mono font-bold text-text-3 px-2 py-0.5 rounded border border-border bg-bg-secondary">AND</span>
                    <div className="flex-1 h-px bg-border" />
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Notification channels */}
        <div>
          <label className="text-[8px] uppercase tracking-widest text-text-3 font-semibold block mb-2">Notify via</label>
          <div className="grid grid-cols-2 gap-1.5">
            {(Object.keys(channels) as (keyof typeof channels)[]).map((ch) => (
              <div key={ch} className="flex items-center justify-between px-3 py-2 rounded-lg bg-bg-secondary border border-border">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] text-text-3">{channelIcons[ch as keyof typeof channelIcons]}</span>
                  <span className="text-[10px] text-text-2">{channelLabels[ch as keyof typeof channelLabels]}</span>
                </div>
                <Toggle on={channels[ch]} onChange={(v) => setChannels((p) => ({ ...p, [ch]: v }))} />
              </div>
            ))}
          </div>
        </div>

        {/* Save button */}
        <button onClick={save}
          className="w-full py-2.5 rounded-xl text-[11px] font-semibold transition-all cursor-pointer"
          style={{ background: saved ? "rgba(22,199,132,0.15)" : "linear-gradient(135deg, rgba(91,140,255,0.8), rgba(168,85,247,0.8))", color: saved ? "#16C784" : "white", border: saved ? "1px solid rgba(22,199,132,0.3)" : "none" }}>
          {saved ? "✓ Saved" : "Save Intelligence Alert"}
        </button>
      </div>
    </div>
  );
}

// ─── Alert History ────────────────────────────────────────────────────────────

function AlertHistory({ items }: { items: HistoryItem[] }) {
  const actionStyles = {
    viewed:       { color: "#8B98A9", label: "Viewed"       },
    dismissed:    { color: "#657286", label: "Dismissed"    },
    acknowledged: { color: "#16C784", label: "Acknowledged" },
  };

  return (
    <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
      <div className="px-5 py-3 border-b border-border flex items-center justify-between">
        <div>
          <div className="text-[11px] font-semibold text-text-1">Alert History</div>
          <div className="text-[9px] text-text-3 mt-0.5">Recent trigger events — last 7 days</div>
        </div>
        <button className="text-[9px] text-text-3 hover:text-text-2 transition-colors cursor-pointer">Clear history</button>
      </div>
      <div className="divide-y divide-border/40">
        {items.map((item) => {
          const st = actionStyles[item.action];
          return (
            <div key={item.id} className="flex items-center gap-4 px-5 py-3 hover:bg-bg-secondary/20 transition-colors group">
              <div className="w-1.5 h-1.5 rounded-full bg-warn shrink-0" />
              <span className="text-[9px] font-mono text-text-3 w-28 shrink-0">{item.time}</span>
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-medium text-text-1">{item.name}</span>
                <span className="text-[10px] text-text-3 mx-2">·</span>
                <span className="text-[10px] font-mono text-blue">{item.asset}</span>
              </div>
              <div className="flex-1 min-w-0 hidden xl:block">
                <span className="text-[10px] text-text-3 truncate block">{item.trigger}</span>
              </div>
              <span className="text-[9px] font-semibold shrink-0" style={{ color: st.color }}>{st.label}</span>
              <button className="opacity-0 group-hover:opacity-100 text-[9px] text-text-3 hover:text-text-1 transition-all cursor-pointer shrink-0">Dismiss</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Empty state ──────────────────────────────────────────────────────────────

function EmptyState({ category, onCreate }: { category: AlertCategory | null; onCreate: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4">
      <div className="w-14 h-14 rounded-2xl border border-border bg-bg-secondary flex items-center justify-center text-2xl text-text-3">
        {category ? CATEGORIES.find((c) => c.label === category)?.icon ?? "◇" : "◇"}
      </div>
      <div className="text-center">
        <div className="text-[13px] font-semibold text-text-2 mb-1">
          {category ? `No ${category} alerts` : "No active alerts"}
        </div>
        <div className="text-[10px] text-text-3">
          {category ? `You have not set up any ${category} alerts yet.` : "Get notified when markets move."}
        </div>
      </div>
      <button onClick={onCreate}
        className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-semibold cursor-pointer hover:opacity-90 transition-opacity"
        style={{ background: "#5B8CFF", color: "white" }}>
        + Create your first alert
      </button>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function Alerts() {
  const [alerts,      setAlerts]      = useState<AlertItem[]>(INITIAL_ALERTS);
  const [history,     setHistory]     = useState<HistoryItem[]>(INITIAL_HISTORY);
  const [activeFilter, setActiveFilter] = useState<AlertCategory | null>(null);
  const [showCreate,  setShowCreate]  = useState(false);
  const [toast,       setToast]       = useState<string | null>(null);

  function showToast(msg: string) {
    setToast(msg); setTimeout(() => setToast(null), 2200);
  }

  function toggleStatus(id: string) {
    setAlerts((prev) => prev.map((a) => a.id === id
      ? { ...a, status: a.status === "active" ? "paused" : "active" }
      : a));
  }

  function removeAlert(id: string) {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    showToast("Alert removed");
  }

  function addAlert(a: AlertItem) {
    setAlerts((prev) => [a, ...prev]);
    showToast("Alert created");
  }

  const categoryCounts = useMemo(() => {
    const counts: Partial<Record<AlertCategory, number>> = {};
    alerts.forEach((a) => { counts[a.category] = (counts[a.category] ?? 0) + 1; });
    return counts;
  }, [alerts]);

  const filtered = useMemo(() =>
    activeFilter ? alerts.filter((a) => a.category === activeFilter) : alerts,
    [alerts, activeFilter]
  );

  const activeCount  = alerts.filter((a) => a.status === "active").length;
  const pausedCount  = alerts.filter((a) => a.status === "paused").length;
  const triggeredToday = history.length;

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

      {/* ── Header ── */}
      <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">Alerts</h1>
            <p className="text-[12px] text-text-3 mt-0.5">Get notified when markets, signals or risk conditions change.</p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            {/* Summary pills */}
            <div className="flex items-center gap-2 text-[10px] font-mono">
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border">
                <span className="w-1.5 h-1.5 rounded-full bg-bull" />
                <span className="text-text-2">{activeCount} Active</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border">
                <span className="w-1.5 h-1.5 rounded-full bg-text-3" />
                <span className="text-text-2">{pausedCount} Paused</span>
              </div>
              <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-bg-elevated border border-border">
                <span className="w-1.5 h-1.5 rounded-full bg-warn" />
                <span className="text-text-2">{triggeredToday} Today</span>
              </div>
            </div>
            <button onClick={() => setShowCreate(true)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-semibold cursor-pointer hover:opacity-90 transition-opacity"
              style={{ background: "#5B8CFF", color: "white" }}>
              + Create Alert
            </button>
          </div>
        </div>
      </div>

      {/* ── Scrollable content ── */}
      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        <div className="p-6 flex flex-col gap-5">

          {/* ── Category filter ── */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
            <button onClick={() => setActiveFilter(null)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[10px] font-medium whitespace-nowrap border shrink-0 transition-all cursor-pointer"
              style={activeFilter === null
                ? { background: "rgba(91,140,255,0.12)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                : { background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.06)", color: "#8B98A9" }}>
              All
              <span className="text-[8px] font-mono px-1 rounded-sm"
                style={{ background: activeFilter === null ? "rgba(91,140,255,0.25)" : "rgba(255,255,255,0.06)", color: activeFilter === null ? "#5B8CFF" : "#657286" }}>
                {alerts.length}
              </span>
            </button>
            {CATEGORIES.map((cat) => (
              <CategoryChip key={cat.label} cat={cat} active={activeFilter === cat.label}
                count={categoryCounts[cat.label] ?? 0}
                onClick={() => setActiveFilter((p) => p === cat.label ? null : cat.label)} />
            ))}
          </div>

          {/* ── Main two-column grid ── */}
          <div className="grid gap-5" style={{ gridTemplateColumns: "1fr 340px" }}>

            {/* ── Left: Active Alerts table ── */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-5 py-3 border-b border-border flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-text-1">Active Alerts</div>
                  <div className="text-[9px] text-text-3 mt-0.5">{filtered.length} alert{filtered.length !== 1 ? "s" : ""}{activeFilter ? ` · ${activeFilter}` : ""}</div>
                </div>
                {activeFilter && (
                  <button onClick={() => setActiveFilter(null)}
                    className="text-[9px] text-text-3 hover:text-text-2 cursor-pointer border border-border rounded-md px-2 py-0.5 transition-colors">
                    Clear filter
                  </button>
                )}
              </div>

              {filtered.length === 0 ? (
                <EmptyState category={activeFilter} onCreate={() => setShowCreate(true)} />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="border-b border-border">
                        {["Alert", "Asset", "Condition", "Status", "Last Triggered", "Created", ""].map((col) => (
                          <th key={col} className="text-left px-5 py-2.5 text-[8px] uppercase tracking-widest text-text-3 font-semibold whitespace-nowrap">{col}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map((alert) => {
                        const catIcon = CATEGORIES.find((c) => c.label === alert.category)?.icon ?? "◇";
                        return (
                          <tr key={alert.id} className="border-b border-border/40 hover:bg-bg-secondary/20 transition-colors group">
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-2">
                                <div className="w-6 h-6 rounded-md flex items-center justify-center text-[9px] bg-bg-secondary border border-border text-text-3 shrink-0">
                                  {catIcon}
                                </div>
                                <div>
                                  <div className="text-[11px] font-medium text-text-1">{alert.name}</div>
                                  <div className="text-[8px] text-text-3">{alert.category}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-5 py-3">
                              <span className="text-[11px] font-mono text-blue">{alert.asset}</span>
                            </td>
                            <td className="px-5 py-3">
                              <span className="text-[10px] font-mono text-text-2 bg-bg-secondary border border-border rounded-md px-2 py-0.5 whitespace-nowrap">
                                {alert.condition}
                              </span>
                            </td>
                            <td className="px-5 py-3">
                              <StatusBadge status={alert.status} />
                            </td>
                            <td className="px-5 py-3">
                              <span className="text-[10px] font-mono" style={{ color: alert.lastTriggered ? "#F5A524" : "#657286" }}>
                                {alert.lastTriggered ?? "Never"}
                              </span>
                            </td>
                            <td className="px-5 py-3">
                              <span className="text-[10px] font-mono text-text-3">{alert.created}</span>
                            </td>
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button onClick={() => toggleStatus(alert.id)}
                                  className="text-[8px] px-2 py-1 rounded-md border border-border text-text-3 hover:text-text-2 transition-colors cursor-pointer whitespace-nowrap">
                                  {alert.status === "active" ? "Pause" : "Resume"}
                                </button>
                                <button onClick={() => removeAlert(alert.id)}
                                  className="text-[8px] px-2 py-1 rounded-md border border-border text-text-3 hover:text-bear hover:border-bear/30 transition-colors cursor-pointer">
                                  ✕
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* ── Right: Intelligence Alert ── */}
            <IntelligencePanel />
          </div>

          {/* ── Alert History ── */}
          <AlertHistory items={history} />

        </div>
      </div>

      {/* ── Create Alert modal ── */}
      {showCreate && (
        <CreateAlertModal
          onAdd={addAlert}
          onClose={() => setShowCreate(false)}
        />
      )}

      {/* ── Toast ── */}
      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-xl bg-bg-elevated border border-border shadow-2xl text-[11px] text-text-1 font-medium flex items-center gap-2 pointer-events-none">
          <span className="text-bull text-[10px]">✓</span>{toast}
        </div>
      )}
    </div>
  );
}
