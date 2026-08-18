import { useState } from "react";

// ─── Toggle ───────────────────────────────────────────────────────────────────

function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button onClick={() => onChange(!on)} aria-pressed={on}
      className="relative rounded-full cursor-pointer transition-all shrink-0"
      style={{ width: 40, height: 22, background: on ? "#5B8CFF" : "rgba(255,255,255,0.1)" }}>
      <div className="absolute rounded-full bg-white shadow transition-all"
        style={{ width: 18, height: 18, top: 2, left: on ? 20 : 2 }} />
    </button>
  );
}

// ─── Section list row ─────────────────────────────────────────────────────────

function Row({ icon, label, value, onPress, destructive }: {
  icon: string; label: string; value?: string; onPress?: () => void; destructive?: boolean;
}) {
  return (
    <button onClick={onPress}
      className="w-full flex items-center gap-3 px-4 py-3.5 text-left border-b border-border/40 last:border-0 cursor-pointer group">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[12px] shrink-0"
        style={{ background: destructive ? "rgba(234,57,67,0.1)" : "rgba(255,255,255,0.05)", color: destructive ? "#EA3943" : "#8B98A9" }}>
        {icon}
      </div>
      <span className="flex-1 text-[13px] font-medium" style={{ color: destructive ? "#EA3943" : "#F5F7FA" }}>{label}</span>
      <div className="flex items-center gap-2 shrink-0">
        {value && <span className="text-[11px] text-text-3">{value}</span>}
        <span className="text-[10px] text-text-3">›</span>
      </div>
    </button>
  );
}

function ToggleRow({ icon, label, desc, value, onChange }: {
  icon: string; label: string; desc?: string; value: boolean; onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 border-b border-border/40 last:border-0">
      <div className="w-8 h-8 rounded-xl flex items-center justify-center text-[12px] shrink-0"
        style={{ background: "rgba(255,255,255,0.05)", color: "#8B98A9" }}>
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-[13px] font-medium text-text-1">{label}</div>
        {desc && <div className="text-[9px] text-text-3 mt-0.5 leading-tight">{desc}</div>}
      </div>
      <Toggle on={value} onChange={onChange} />
    </div>
  );
}

// ─── Detail screens ───────────────────────────────────────────────────────────

function DetailScreen({ title, onBack, children }: { title: string; onBack: () => void; children: React.ReactNode }) {
  return (
    <div className="flex flex-col h-full" style={{ background: "#080B12" }}>
      <div className="shrink-0 px-4 pt-3 pb-3 border-b border-border flex items-center gap-3"
        style={{ background: "rgba(8,11,18,0.96)", backdropFilter: "blur(12px)" }}>
        <button onClick={onBack} className="w-8 h-8 rounded-full flex items-center justify-center text-[14px] text-text-2 cursor-pointer border border-border">‹</button>
        <h2 className="text-[15px] font-semibold text-white">{title}</h2>
      </div>
      <div className="flex-1 overflow-y-auto py-4">{children}</div>
    </div>
  );
}

function ProfileDetail({ onBack }: { onBack: () => void }) {
  return (
    <DetailScreen title="Profile" onBack={onBack}>
      <div className="flex flex-col items-center gap-2 pb-6 border-b border-border mx-4">
        <div className="w-20 h-20 rounded-3xl flex items-center justify-center text-[28px] font-bold text-white"
          style={{ background: "linear-gradient(135deg,#5B8CFF,#A855F7)" }}>AM</div>
        <div className="text-[15px] font-semibold text-white">Alex Morgan</div>
        <div className="text-[11px] text-text-3">alex.morgan@aureon.ai</div>
        <button className="text-[10px] px-3 py-1.5 rounded-lg border border-border text-text-2 cursor-pointer">Change Photo</button>
      </div>
      <div className="mx-4 mt-4 rounded-xl border border-border overflow-hidden" style={{ background: "rgba(15,21,32,0.8)" }}>
        {[["Full Name","Alex Morgan"],["Email","alex.morgan@aureon.ai"],["Timezone","UTC−5 · New York"],["Language","English (US)"]].map(([label, val]) => (
          <div key={label as string} className="flex items-center justify-between px-4 py-3.5 border-b border-border/40 last:border-0">
            <span className="text-[12px] text-text-3">{label}</span>
            <span className="text-[12px] font-medium text-text-1">{val}</span>
          </div>
        ))}
      </div>
      <div className="mx-4 mt-3">
        <button className="w-full py-3 rounded-xl text-[12px] font-semibold cursor-pointer" style={{ background: "#5B8CFF", color: "white" }}>Save Changes</button>
      </div>
    </DetailScreen>
  );
}

function NotificationsDetail({ onBack }: { onBack: () => void }) {
  const [state, setState] = useState({ price:true, signal:true, economic:true, news:false, portfolio:true, risk:true, models:false });
  return (
    <DetailScreen title="Notifications" onBack={onBack}>
      <div className="mx-4 rounded-xl border border-border overflow-hidden" style={{ background: "rgba(15,21,32,0.8)" }}>
        {([["Price Alerts","price","$"],["Signal Alerts","signal","◆"],["Economic Events","economic","◻"],["Breaking News","news","≡"],["Portfolio Alerts","portfolio","⬡"],["Risk Alerts","risk","⊙"],["Model Updates","models","✦"]] as const).map(([label, key, icon]) => (
          <ToggleRow key={key} icon={icon} label={label} value={state[key]} onChange={(v) => setState((p) => ({ ...p, [key]: v }))} />
        ))}
      </div>
    </DetailScreen>
  );
}

function AIPrefsDetail({ onBack }: { onBack: () => void }) {
  const [reasoning, setReasoning] = useState(true);
  const [uncertainty, setUncertainty] = useState(true);
  const [analogs, setAnalogs] = useState(true);
  return (
    <DetailScreen title="AI Preferences" onBack={onBack}>
      <div className="mx-4 rounded-xl border border-border overflow-hidden mb-4" style={{ background: "rgba(15,21,32,0.8)" }}>
        <ToggleRow icon="◎" label="Show Model Reasoning" desc="Display key factors behind each signal." value={reasoning} onChange={setReasoning} />
        <ToggleRow icon="%" label="Show Uncertainty Ranges" desc="Confidence intervals on forecasts." value={uncertainty} onChange={setUncertainty} />
        <ToggleRow icon="≡" label="Show Historical Analogs" desc="Comparable past market regimes." value={analogs} onChange={setAnalogs} />
      </div>
      <div className="mx-4 px-4 py-3 rounded-xl border border-border text-[9px] text-text-3 leading-relaxed" style={{ background: "rgba(15,21,32,0.6)" }}>
        Model reasoning shows user-facing factors only. Internal chain-of-thought is never exposed. AI outputs are analytical estimates, not financial advice.
      </div>
    </DetailScreen>
  );
}

// ─── Main settings list ───────────────────────────────────────────────────────

type Screen = null | "profile" | "appearance" | "markets" | "notifications" | "ai" | "risk" | "integrations" | "security" | "privacy" | "subscription";

export default function MobileSettings() {
  const [screen, setScreen] = useState<Screen>(null);

  if (screen === "profile")       return <ProfileDetail onBack={() => setScreen(null)} />;
  if (screen === "notifications") return <NotificationsDetail onBack={() => setScreen(null)} />;
  if (screen === "ai")            return <AIPrefsDetail onBack={() => setScreen(null)} />;

  // For other screens, show a generic "coming soon" detail
  if (screen) {
    const labels: Record<string, string> = { appearance:"Appearance", markets:"Markets", risk:"Risk Preferences", integrations:"Integrations", security:"Security", privacy:"Data & Privacy", subscription:"Subscription" };
    return (
      <DetailScreen title={labels[screen] ?? screen} onBack={() => setScreen(null)}>
        <div className="flex flex-col items-center justify-center py-16 gap-3 px-8 text-center">
          <div className="text-[11px] text-text-3 leading-relaxed">This section is available in full on the desktop version of Aureon AI. Use a wider screen to access all settings.</div>
          <button onClick={() => setScreen(null)} className="px-4 py-2 rounded-xl text-[11px] font-medium border border-border text-text-2 cursor-pointer">Back</button>
        </div>
      </DetailScreen>
    );
  }

  const plan = "Pro · $49/mo";
  const SECTIONS = [
    { group:"Account", items:[
      { icon:"◎", label:"Profile",          key:"profile",       value:"Alex Morgan" },
      { icon:"◈", label:"Appearance",       key:"appearance",    value:"Dark" },
      { icon:"$", label:"Markets",          key:"markets",       value:"BTC/USD · 4H" },
    ]},
    { group:"Platform", items:[
      { icon:"◇", label:"Notifications",   key:"notifications", value:"7 types" },
      { icon:"✦", label:"AI Preferences",  key:"ai",            value:"Standard" },
      { icon:"⊙", label:"Risk Preferences",key:"risk",          value:"Moderate" },
    ]},
    { group:"Connect", items:[
      { icon:"⬡", label:"Integrations",    key:"integrations",  value:"2 connected" },
      { icon:"◆", label:"Security",        key:"security",      value:"2FA On" },
      { icon:"≡", label:"Data & Privacy",  key:"privacy",       value:"" },
    ]},
    { group:"Subscription", items:[
      { icon:"▲", label:"Subscription",    key:"subscription",  value:plan },
    ]},
  ];

  return (
    <div className="flex flex-col h-full overflow-y-auto" style={{ background: "#080B12" }}>
      {/* Header */}
      <div className="sticky top-0 z-20 px-4 pt-3 pb-3"
        style={{ background: "rgba(8,11,18,0.96)", backdropFilter: "blur(12px)", borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
        <h1 className="text-[17px] font-semibold text-white">Settings</h1>
      </div>

      {/* Profile preview card */}
      <button onClick={() => setScreen("profile")}
        className="mx-4 mt-4 flex items-center gap-3 px-4 py-3.5 rounded-2xl border border-border cursor-pointer"
        style={{ background: "rgba(15,21,32,0.9)" }}>
        <div className="w-12 h-12 rounded-2xl flex items-center justify-center text-[16px] font-bold text-white shrink-0"
          style={{ background: "linear-gradient(135deg,#5B8CFF,#A855F7)" }}>AM</div>
        <div className="flex-1 text-left">
          <div className="text-[13px] font-semibold text-white">Alex Morgan</div>
          <div className="text-[11px] text-text-3">alex.morgan@aureon.ai</div>
        </div>
        <span className="text-text-3 text-[14px]">›</span>
      </button>

      {/* Subscription pill */}
      <div className="mx-4 mt-2 flex items-center justify-between px-4 py-2.5 rounded-xl border border-border"
        style={{ background: "rgba(91,140,255,0.05)", borderColor: "rgba(91,140,255,0.15)" }}>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-blue">▲</span>
          <span className="text-[11px] font-semibold text-white">Aureon Pro</span>
          <span className="text-[9px] text-text-3">$49/mo</span>
        </div>
        <button className="text-[9px] px-2.5 py-1 rounded-lg text-blue font-semibold cursor-pointer" style={{ background: "rgba(91,140,255,0.1)" }}>Manage</button>
      </div>

      {/* Section groups */}
      <div className="flex flex-col gap-4 px-4 mt-4 pb-8">
        {SECTIONS.map((sec) => (
          <div key={sec.group}>
            <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-1.5 px-1">{sec.group}</div>
            <div className="rounded-2xl border border-border overflow-hidden" style={{ background: "rgba(15,21,32,0.8)" }}>
              {sec.items.map((item) => (
                <Row key={item.key} icon={item.icon} label={item.label} value={item.value}
                  onPress={() => setScreen(item.key as Screen)} />
              ))}
            </div>
          </div>
        ))}

        {/* Destructive zone */}
        <div className="rounded-2xl border overflow-hidden" style={{ background: "rgba(234,57,67,0.03)", borderColor: "rgba(234,57,67,0.15)" }}>
          <Row icon="✕" label="Delete Account" destructive onPress={() => {}} />
        </div>

        <div className="text-center text-[9px] text-text-3 pt-2">Aureon AI · v2.4.1 · Build 2026.08.18</div>
      </div>
    </div>
  );
}
