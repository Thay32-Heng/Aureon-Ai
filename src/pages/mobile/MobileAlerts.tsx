import { useState } from "react";

type AlertStatus = "active" | "paused" | "triggered";

interface AlertItem {
  id: string;
  name: string;
  category: string;
  asset: string;
  condition: string;
  status: AlertStatus;
  lastTriggered: string | null;
}

const INITIAL: AlertItem[] = [
  { id:"a1", name:"BTC Price Alert",    category:"Price",        asset:"BTC/USD", condition:"Price > $115,000",    status:"active",   lastTriggered:null         },
  { id:"a2", name:"Signal Change",      category:"Signal",       asset:"BTC/USD", condition:"LONG → SHORT",        status:"active",   lastTriggered:"2 hours ago"  },
  { id:"a3", name:"ETH Volatility",     category:"Volatility",   asset:"ETH/USD", condition:"Volatility > 80%",    status:"paused",   lastTriggered:"Yesterday"    },
  { id:"a4", name:"CPI Release",        category:"Econ Event",   asset:"US CPI",  condition:"High Impact Release", status:"active",   lastTriggered:null           },
  { id:"a5", name:"NVDA Score Drop",    category:"Aureon Score", asset:"NVDA",    condition:"Score < 50",          status:"active",   lastTriggered:"3 days ago"   },
  { id:"a6", name:"Portfolio Drawdown", category:"Portfolio",    asset:"Portfolio","condition":"Drawdown > 8%",    status:"paused",   lastTriggered:"1 week ago"   },
];

const catIcon: Record<string, string> = {
  Price:"$", Signal:"◆", Volatility:"⚡", "Econ Event":"◻", "Aureon Score":"✦", Portfolio:"⬡", Risk:"⊙", News:"≡",
};

export default function MobileAlerts() {
  const [alerts, setAlerts]  = useState<AlertItem[]>(INITIAL);
  const [actions, setActions] = useState<Record<string, boolean>>({});

  function toggleAction(id: string) { setActions((p) => ({ ...p, [id]: !p[id] })); }
  function toggleStatus(id: string) {
    setAlerts((p) => p.map((a) => a.id === id ? { ...a, status: a.status === "active" ? "paused" : "active" } : a));
  }
  function remove(id: string) {
    setAlerts((p) => p.filter((a) => a.id !== id));
    setActions((p) => { const n = { ...p }; delete n[id]; return n; });
  }

  const statusStyle: Record<AlertStatus, { color: string; bg: string; label: string }> = {
    active:    { color:"#16C784", bg:"rgba(22,199,132,0.1)",  label:"Active"    },
    paused:    { color:"#8B98A9", bg:"rgba(139,152,169,0.1)", label:"Paused"    },
    triggered: { color:"#F5A524", bg:"rgba(245,165,36,0.1)",  label:"Triggered" },
  };

  const active = alerts.filter((a) => a.status === "active").length;
  const paused = alerts.filter((a) => a.status === "paused").length;

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#080B12" }}>
      {/* Header */}
      <div className="sticky top-0 z-20 px-4 pt-3 pb-3"
        style={{ background: "rgba(8,11,18,0.96)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <div className="flex items-center justify-between mb-2.5">
          <h1 className="text-[17px] font-semibold text-white">Alerts</h1>
          <button className="flex items-center gap-1 px-3 py-1.5 rounded-xl text-[10px] font-semibold cursor-pointer"
            style={{ background: "rgba(91,140,255,0.15)", color: "#5B8CFF" }}>
            + Create
          </button>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-mono border border-border" style={{ background: "rgba(15,21,32,0.8)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-bull" />
            <span className="text-text-2">{active} Active</span>
          </div>
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-mono border border-border" style={{ background: "rgba(15,21,32,0.8)" }}>
            <span className="w-1.5 h-1.5 rounded-full bg-text-3" />
            <span className="text-text-2">{paused} Paused</span>
          </div>
        </div>
      </div>

      {/* Alert cards */}
      <div className="flex flex-col gap-2.5 p-4">
        {alerts.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16 gap-4">
            <div className="w-14 h-14 rounded-2xl border border-border bg-bg-elevated flex items-center justify-center text-2xl text-text-3">◇</div>
            <div className="text-center">
              <div className="text-[13px] font-semibold text-text-2 mb-1">No active alerts</div>
              <div className="text-[10px] text-text-3">Get notified when markets move.</div>
            </div>
            <button className="px-5 py-2.5 rounded-xl text-[11px] font-semibold cursor-pointer" style={{ background: "#5B8CFF", color: "white" }}>
              Create your first alert
            </button>
          </div>
        )}

        {alerts.map((alert) => {
          const s = statusStyle[alert.status];
          const icon = catIcon[alert.category] ?? "◇";
          const expanded = actions[alert.id];
          return (
            <div key={alert.id} className="rounded-2xl border border-border overflow-hidden transition-all"
              style={{ background: "rgba(15,21,32,0.9)" }}>
              <button onClick={() => toggleAction(alert.id)} className="w-full text-left px-4 py-3.5 cursor-pointer">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 flex-1 min-w-0">
                    <div className="w-8 h-8 rounded-xl border border-border bg-bg-secondary flex items-center justify-center text-[11px] text-text-3 shrink-0">
                      {icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-semibold text-white truncate">{alert.name}</div>
                      <div className="text-[9px] text-text-3 mt-0.5">{alert.category} · <span className="text-blue font-mono">{alert.asset}</span></div>
                    </div>
                  </div>
                  <span className="text-[9px] font-semibold px-2 py-0.5 rounded-md shrink-0"
                    style={{ color: s.color, background: s.bg }}>
                    {s.label}
                  </span>
                </div>
                <div className="mt-2.5 flex items-center justify-between">
                  <span className="text-[10px] font-mono text-text-3 bg-bg-secondary border border-border px-2 py-0.5 rounded-md">{alert.condition}</span>
                  <span className="text-[9px] font-mono" style={{ color: alert.lastTriggered ? "#F5A524" : "#657286" }}>
                    {alert.lastTriggered ?? "Never triggered"}
                  </span>
                </div>
              </button>

              {expanded && (
                <div className="px-4 pb-3 flex gap-2 border-t border-border/40 pt-3">
                  <button onClick={() => toggleStatus(alert.id)}
                    className="flex-1 py-2 rounded-xl text-[10px] font-semibold border border-border text-text-2 cursor-pointer">
                    {alert.status === "active" ? "Pause" : "Resume"}
                  </button>
                  <button className="flex-1 py-2 rounded-xl text-[10px] font-semibold cursor-pointer"
                    style={{ background: "rgba(91,140,255,0.12)", color: "#5B8CFF", border: "1px solid rgba(91,140,255,0.25)" }}>
                    Edit
                  </button>
                  <button onClick={() => remove(alert.id)}
                    className="flex-1 py-2 rounded-xl text-[10px] font-semibold cursor-pointer"
                    style={{ background: "rgba(234,57,67,0.1)", color: "#EA3943", border: "1px solid rgba(234,57,67,0.2)" }}>
                    Delete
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
