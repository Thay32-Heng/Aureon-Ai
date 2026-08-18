import React, { useState } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

type AlertType = "price" | "signal" | "economic" | "news" | "portfolio" | "risk" | "models";
type Channel   = "inApp" | "email" | "push" | "telegram" | "discord";
type NotifState = Record<AlertType, Record<Channel, boolean>>;

// ─── Sidebar sections ─────────────────────────────────────────────────────────

const SECTIONS = [
  { id:"profile",       label:"Profile",          icon:"◎", group:"Account"   },
  { id:"appearance",    label:"Appearance",        icon:"◈", group:"Account"   },
  { id:"markets",       label:"Markets",           icon:"$", group:"Platform"  },
  { id:"notifications", label:"Notifications",     icon:"◇", group:"Platform"  },
  { id:"ai",            label:"AI Preferences",    icon:"✦", group:"Platform"  },
  { id:"risk",          label:"Risk Preferences",  icon:"⊙", group:"Platform"  },
  { id:"integrations",  label:"Integrations",      icon:"⬡", group:"Connect"   },
  { id:"security",      label:"Security",          icon:"◆", group:"Connect"   },
  { id:"privacy",       label:"Data & Privacy",    icon:"≡", group:"Connect"   },
  { id:"subscription",  label:"Subscription",      icon:"▲", group:"Connect"   },
];

// ─── Shared primitives ────────────────────────────────────────────────────────

function Toggle({ on, onChange, small }: { on: boolean; onChange: (v: boolean) => void; small?: boolean }) {
  const w = small ? 30 : 36, h = small ? 16 : 20, d = small ? 12 : 16, off = small ? 2 : 2;
  return (
    <button onClick={() => onChange(!on)} aria-pressed={on}
      className="relative rounded-full cursor-pointer transition-all shrink-0 focus:outline-none"
      style={{ width: w, height: h, background: on ? "#5B8CFF" : "rgba(255,255,255,0.1)" }}>
      <div className="absolute rounded-full bg-white shadow transition-all"
        style={{ width: d, height: d, top: off, left: on ? w - d - off : off }} />
    </button>
  );
}

function SegmentedControl({ options, value, onChange }: {
  options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="inline-flex gap-0.5 bg-bg-secondary border border-border rounded-xl p-1">
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)}
          className="px-4 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer whitespace-nowrap"
          style={value === opt
            ? { background: "#0F1520", color: "#F5F7FA", boxShadow: "0 0 0 1px rgba(255,255,255,0.08)" }
            : { color: "#657286" }}>
          {opt}
        </button>
      ))}
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <div>
        <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{label}</label>
        {hint && <p className="text-[9px] text-text-3 mt-0.5 leading-relaxed">{hint}</p>}
      </div>
      {children}
    </div>
  );
}

function Panel({ title, desc, children, className }: { title: string; desc?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-bg-elevated border border-border rounded-xl overflow-hidden ${className ?? ""}`}>
      <div className="px-5 py-3.5 border-b border-border">
        <div className="text-[12px] font-semibold text-text-1">{title}</div>
        {desc && <div className="text-[9px] text-text-3 mt-0.5 leading-relaxed">{desc}</div>}
      </div>
      <div className="px-5 py-5">{children}</div>
    </div>
  );
}

function Input({ value, onChange, type = "text", placeholder }: {
  value: string; onChange: (v: string) => void; type?: string; placeholder?: string;
}) {
  return (
    <input type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
      className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[12px] font-mono text-text-1 outline-none focus:border-blue/40 transition-colors" />
  );
}

function Select({ value, onChange, options }: { value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <select value={value} onChange={(e) => onChange(e.target.value)}
      className="w-full bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none">
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
}

function SaveButton({ label = "Save Changes", onClick }: { label?: string; onClick: () => void }) {
  const [saved, setSaved] = useState(false);
  function handle() { setSaved(true); setTimeout(() => setSaved(false), 1800); onClick(); }
  return (
    <button onClick={handle}
      className="px-5 py-2 rounded-xl text-[11px] font-semibold transition-all cursor-pointer"
      style={saved ? { background: "rgba(22,199,132,0.15)", color: "#16C784", border: "1px solid rgba(22,199,132,0.3)" }
                   : { background: "#5B8CFF", color: "white" }}>
      {saved ? "✓ Saved" : label}
    </button>
  );
}

// ─── Section: Profile ─────────────────────────────────────────────────────────

function ProfileSection() {
  const [name,     setName]     = useState("Alex Morgan");
  const [email,    setEmail]    = useState("alex.morgan@aureon.ai");
  const [timezone, setTimezone] = useState("America/New_York (UTC−5)");
  const [language, setLanguage] = useState("English (US)");
  const [showPwForm, setShowPwForm] = useState(false);
  const [oldPw, setOldPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");

  const initials = name.split(" ").map((n) => n[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Personal Information" desc="Your public profile and account details.">
        <div className="flex flex-col gap-5">
          {/* Avatar */}
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center text-[20px] font-bold text-white shrink-0"
              style={{ background: "linear-gradient(135deg, #5B8CFF, #A855F7)" }}>
              {initials}
            </div>
            <div>
              <div className="text-[11px] font-medium text-text-1 mb-0.5">{name}</div>
              <div className="text-[9px] text-text-3 mb-2">{email}</div>
              <button className="text-[9px] px-3 py-1 rounded-lg border border-border text-text-2 hover:text-text-1 hover:border-border/80 transition-colors cursor-pointer">Change Photo</button>
            </div>
          </div>
          <div className="h-px bg-border" />
          <div className="grid grid-cols-2 gap-4">
            <Field label="Full Name">
              <Input value={name} onChange={setName} />
            </Field>
            <Field label="Email Address">
              <Input value={email} onChange={setEmail} type="email" />
            </Field>
            <Field label="Timezone">
              <Select value={timezone} onChange={setTimezone} options={["America/New_York (UTC−5)","America/Los_Angeles (UTC−8)","Europe/London (UTC+0)","Europe/Paris (UTC+1)","Asia/Tokyo (UTC+9)","Asia/Singapore (UTC+8)","UTC"]} />
            </Field>
            <Field label="Language">
              <Select value={language} onChange={setLanguage} options={["English (US)","English (UK)","German","French","Spanish","Japanese","Chinese (Simplified)"]} />
            </Field>
          </div>
          <div className="flex items-center gap-3 pt-1">
            <SaveButton onClick={() => {}} />
            <button onClick={() => setShowPwForm((v) => !v)}
              className="px-5 py-2 rounded-xl text-[11px] font-medium border border-border text-text-2 hover:text-text-1 transition-colors cursor-pointer">
              Change Password
            </button>
          </div>
        </div>
      </Panel>

      {showPwForm && (
        <Panel title="Change Password" desc="Use a strong, unique password for your account.">
          <div className="flex flex-col gap-4 max-w-sm">
            <Field label="Current Password"><Input value={oldPw} onChange={setOldPw} type="password" /></Field>
            <Field label="New Password"><Input value={newPw} onChange={setNewPw} type="password" /></Field>
            <Field label="Confirm New Password"><Input value={confirmPw} onChange={setConfirmPw} type="password" /></Field>
            <div className="flex gap-3">
              <SaveButton label="Update Password" onClick={() => { setShowPwForm(false); }} />
              <button onClick={() => setShowPwForm(false)} className="px-4 py-2 text-[11px] text-text-3 cursor-pointer hover:text-text-2 transition-colors">Cancel</button>
            </div>
          </div>
        </Panel>
      )}
    </div>
  );
}

// ─── Section: Appearance ──────────────────────────────────────────────────────

function AppearanceSection() {
  const [theme,         setTheme]         = useState("Dark");
  const [density,       setDensity]       = useState("Comfortable");
  const [chartStyle,    setChartStyle]    = useState("Candlestick");
  const [extHours,      setExtHours]      = useState(true);
  const [showVol,       setShowVol]       = useState(true);
  const [aiOverlays,    setAiOverlays]    = useState(true);
  const [econEvents,    setEconEvents]    = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Theme" desc="Choose how Aureon looks across all pages.">
        <SegmentedControl options={["Dark","Light","System"]} value={theme} onChange={setTheme} />
      </Panel>

      <Panel title="Display Density" desc="Adjust the spacing and compactness of the interface.">
        <SegmentedControl options={["Compact","Comfortable","Spacious"]} value={density} onChange={setDensity} />
      </Panel>

      <Panel title="Chart Style" desc="Default chart type for price and data visualizations.">
        <SegmentedControl options={["Candlestick","Area","Line"]} value={chartStyle} onChange={setChartStyle} />
      </Panel>

      <Panel title="Market Data Display">
        <div className="flex flex-col gap-4">
          {[
            { label: "Show Extended Hours",       desc: "Display pre-market and after-hours price data on charts.", val: extHours,   set: setExtHours   },
            { label: "Show Volume",               desc: "Render volume bars below price charts.",                   val: showVol,    set: setShowVol    },
            { label: "Show AI Overlays",          desc: "Display Aureon signal bands and forecast zones on charts.", val: aiOverlays, set: setAiOverlays },
            { label: "Show Economic Events",      desc: "Mark high-impact economic releases on the price chart.",   val: econEvents, set: setEconEvents },
          ].map(({ label, desc, val, set }) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-medium text-text-1">{label}</div>
                <div className="text-[9px] text-text-3 mt-0.5">{desc}</div>
              </div>
              <Toggle on={val} onChange={set} />
            </div>
          ))}
        </div>
      </Panel>
      <div className="flex"><SaveButton onClick={() => {}} /></div>
    </div>
  );
}

// ─── Section: Markets ─────────────────────────────────────────────────────────

function MarketsSection() {
  const [defaultMarket,    setDefaultMarket]    = useState("BTC/USD");
  const [defaultTimeframe, setDefaultTimeframe] = useState("4H");
  const [defaultWatchlist, setDefaultWatchlist] = useState("My Markets");
  const [preferred, setPreferred] = useState<Record<string, boolean>>({
    Crypto: true, Forex: true, Commodities: true, Stocks: false, Indices: false,
  });

  function toggleMarket(m: string) {
    setPreferred((p) => ({ ...p, [m]: !p[m] }));
  }

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Default Markets" desc="Startup defaults used across dashboards and the market screener.">
        <div className="grid grid-cols-3 gap-4">
          <Field label="Default Market">
            <Select value={defaultMarket} onChange={setDefaultMarket}
              options={["BTC/USD","ETH/USD","EUR/USD","GBP/USD","XAU/USD","SPX","NDX"]} />
          </Field>
          <Field label="Default Timeframe">
            <Select value={defaultTimeframe} onChange={setDefaultTimeframe}
              options={["1m","5m","15m","1H","4H","1D","1W"]} />
          </Field>
          <Field label="Default Watchlist">
            <Select value={defaultWatchlist} onChange={setDefaultWatchlist}
              options={["My Markets","Crypto Top 10","Forex Majors","Commodities","US Equities"]} />
          </Field>
        </div>
      </Panel>

      <Panel title="Preferred Markets" desc="Markets shown in screeners, news feeds, and AI analysis.">
        <div className="flex gap-2 flex-wrap">
          {Object.keys(preferred).map((m) => (
            <button key={m} onClick={() => toggleMarket(m)}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-[11px] font-medium border transition-all cursor-pointer"
              style={preferred[m]
                ? { background: "rgba(91,140,255,0.12)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }
                : { background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.06)", color: "#657286" }}>
              {preferred[m] ? "✓ " : ""}{m}
            </button>
          ))}
        </div>
      </Panel>
      <div className="flex"><SaveButton onClick={() => {}} /></div>
    </div>
  );
}

// ─── Section: Notifications ───────────────────────────────────────────────────

function NotificationsSection() {
  const ALERT_TYPES: { id: AlertType; label: string }[] = [
    { id:"price",     label:"Price Alerts"      },
    { id:"signal",    label:"Signal Alerts"     },
    { id:"economic",  label:"Economic Events"   },
    { id:"news",      label:"Breaking News"     },
    { id:"portfolio", label:"Portfolio Alerts"  },
    { id:"risk",      label:"Risk Alerts"       },
    { id:"models",    label:"Model Updates"     },
  ];
  const CHANNELS: { id: Channel; label: string; icon: string }[] = [
    { id:"inApp",    label:"In-App",   icon:"◎" },
    { id:"email",    label:"Email",    icon:"✉" },
    { id:"push",     label:"Push",     icon:"◇" },
    { id:"telegram", label:"Telegram", icon:"✈" },
    { id:"discord",  label:"Discord",  icon:"⬡" },
  ];

  const [notifs, setNotifs] = useState<NotifState>({
    price:     { inApp:true,  email:true,  push:true,  telegram:false, discord:false },
    signal:    { inApp:true,  email:false, push:true,  telegram:false, discord:false },
    economic:  { inApp:true,  email:true,  push:false, telegram:false, discord:false },
    news:      { inApp:true,  email:false, push:false, telegram:false, discord:false },
    portfolio: { inApp:true,  email:true,  push:true,  telegram:false, discord:false },
    risk:      { inApp:true,  email:true,  push:true,  telegram:false, discord:false },
    models:    { inApp:false, email:false, push:false, telegram:false, discord:false },
  });

  function toggle(alertType: AlertType, ch: Channel) {
    setNotifs((p) => ({ ...p, [alertType]: { ...p[alertType], [ch]: !p[alertType][ch] } }));
  }

  return (
    <Panel title="Notification Preferences" desc="Control which alerts reach you and through which channels.">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="text-left pb-3 pr-6 text-[9px] uppercase tracking-widest text-text-3 font-semibold w-36">Alert Type</th>
              {CHANNELS.map((ch) => (
                <th key={ch.id} className="pb-3 px-4 text-[9px] uppercase tracking-widest text-text-3 font-semibold text-center">
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[10px]">{ch.icon}</span>
                    <span>{ch.label}</span>
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border/40">
            {ALERT_TYPES.map((at) => (
              <tr key={at.id}>
                <td className="py-3 pr-6">
                  <span className="text-[11px] font-medium text-text-1">{at.label}</span>
                </td>
                {CHANNELS.map((ch) => (
                  <td key={ch.id} className="py-3 px-4 text-center">
                    <div className="flex justify-center">
                      <Toggle small on={notifs[at.id][ch.id]} onChange={() => toggle(at.id, ch.id)} />
                    </div>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-5 pt-4 border-t border-border flex items-center gap-3">
        <SaveButton onClick={() => {}} />
        <span className="text-[9px] text-text-3">Telegram and Discord require integration setup in the Integrations section.</span>
      </div>
    </Panel>
  );
}

// ─── Section: AI Preferences ──────────────────────────────────────────────────

function AISection() {
  const [detail,      setDetail]      = useState("Standard");
  const [analysis,    setAnalysis]    = useState("Balanced");
  const [reasoning,   setReasoning]   = useState(true);
  const [uncertainty, setUncertainty] = useState(true);
  const [analogs,     setAnalogs]     = useState(true);
  const [riskAnal,    setRiskAnal]    = useState(true);

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Response Style" desc="Control how Aureon AI presents analysis and insights to you.">
        <div className="flex flex-col gap-5">
          <Field label="Explanation Detail" hint="How much supporting context to include in AI responses.">
            <SegmentedControl options={["Compact","Standard","Detailed"]} value={detail} onChange={setDetail} />
          </Field>
          <Field label="Default Analysis Type" hint="The analytical lens Aureon prioritizes in market commentary.">
            <SegmentedControl options={["Technical","Macro","Balanced"]} value={analysis} onChange={setAnalysis} />
          </Field>
        </div>
      </Panel>

      <Panel title="AI Transparency" desc="Control what supporting context is shown alongside AI outputs.">
        <div className="flex flex-col gap-4">
          {[
            { label: "Show Model Reasoning",        desc: "Display the key factors and evidence behind each signal or analysis.", val: reasoning,   set: setReasoning   },
            { label: "Show Uncertainty Ranges",     desc: "Show confidence intervals and probability distributions on forecasts.", val: uncertainty, set: setUncertainty },
            { label: "Show Historical Analogs",     desc: "Surface comparable past market regimes and their outcomes.", val: analogs,     set: setAnalogs     },
            { label: "Show Risk Analysis",          desc: "Include downside scenarios and tail risk assessments in reports.", val: riskAnal,   set: setRiskAnal    },
          ].map(({ label, desc, val, set }) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-medium text-text-1">{label}</div>
                <div className="text-[9px] text-text-3 mt-0.5">{desc}</div>
              </div>
              <Toggle on={val} onChange={set} />
            </div>
          ))}
        </div>
        <div className="mt-5 pt-4 border-t border-border">
          <div className="flex gap-3 items-start rounded-xl border border-border bg-bg-secondary px-4 py-3">
            <span className="text-[12px] text-text-3 shrink-0 mt-0.5">⊙</span>
            <p className="text-[9px] text-text-3 leading-relaxed">
              <strong className="text-text-2">Transparency notice: </strong>
              Model reasoning reflects the user-facing factors and evidence Aureon considers. Internal chain-of-thought and raw model weights are never exposed. AI analysis describes analytical inputs — it does not constitute financial advice.
            </p>
          </div>
        </div>
      </Panel>
      <div className="flex"><SaveButton onClick={() => {}} /></div>
    </div>
  );
}

// ─── Section: Risk Preferences ────────────────────────────────────────────────

function RiskSection() {
  const [tolerance,    setTolerance]    = useState("Moderate");
  const [posRisk,      setPosRisk]      = useState("1");
  const [portRisk,     setPortRisk]     = useState("10");
  const [highVolWarn,  setHighVolWarn]  = useState(true);
  const [econWarn,     setEconWarn]     = useState(true);
  const [signalFilter, setSignalFilter] = useState(true);

  const toleranceConfig = {
    Conservative: { color: "#16C784", desc: "Prioritizes capital preservation. Aureon applies tighter risk filters and emphasizes lower-volatility signals." },
    Moderate:     { color: "#F5A524", desc: "Balanced approach. AI signals are shown across all risk profiles with standard filtering." },
    Aggressive:   { color: "#EA3943", desc: "Higher risk tolerance. Aureon surfaces high-probability, high-volatility opportunities with fewer filters." },
  };
  const tc = toleranceConfig[tolerance as keyof typeof toleranceConfig];

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Risk Tolerance" desc="This informs how Aureon filters and ranks AI signals for your account.">
        <div className="flex gap-2 mb-4">
          {(["Conservative","Moderate","Aggressive"] as const).map((t) => {
            const cfg = toleranceConfig[t];
            const isActive = tolerance === t;
            return (
              <button key={t} onClick={() => setTolerance(t)}
                className="flex-1 py-3 rounded-xl border text-[11px] font-semibold transition-all cursor-pointer"
                style={isActive
                  ? { background: `${cfg.color}15`, borderColor: `${cfg.color}40`, color: cfg.color }
                  : { background: "rgba(255,255,255,0.02)", borderColor: "rgba(255,255,255,0.06)", color: "#657286" }}>
                {t}
              </button>
            );
          })}
        </div>
        <div className="text-[10px] text-text-3 leading-relaxed px-1" style={{ color: tc.color + "cc" }}>
          {tc.desc}
        </div>
      </Panel>

      <Panel title="Position Sizing Defaults" desc="Default risk parameters used in backtesting and signal recommendations.">
        <div className="grid grid-cols-2 gap-4">
          <Field label="Default Position Risk (% of portfolio)" hint="Maximum risk per individual trade.">
            <div className="relative">
              <Input value={posRisk} onChange={setPosRisk} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-text-3">%</span>
            </div>
          </Field>
          <Field label="Maximum Portfolio Risk (%)" hint="Total concurrent risk limit across all open positions.">
            <div className="relative">
              <Input value={portRisk} onChange={setPortRisk} />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-mono text-text-3">%</span>
            </div>
          </Field>
        </div>
      </Panel>

      <Panel title="Risk Warnings">
        <div className="flex flex-col gap-4">
          {[
            { label: "High-Volatility Warning",   desc: "Alert when a signal fires in an asset with annualized volatility above 50%.", val: highVolWarn, set: setHighVolWarn },
            { label: "Economic Event Warning",     desc: "Warn before opening a position within 2 hours of a high-impact event.",      val: econWarn,   set: setEconWarn   },
            { label: "Low-Confidence Signal Filter", desc: "Suppress signals with model confidence below 60% from the main feed.",   val: signalFilter, set: setSignalFilter },
          ].map(({ label, desc, val, set }) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-medium text-text-1">{label}</div>
                <div className="text-[9px] text-text-3 mt-0.5">{desc}</div>
              </div>
              <Toggle on={val} onChange={set} />
            </div>
          ))}
        </div>
      </Panel>
      <div className="flex"><SaveButton onClick={() => {}} /></div>
    </div>
  );
}

// ─── Section: Integrations ────────────────────────────────────────────────────

const INTEGRATIONS = [
  { id:"refinitiv", name:"Refinitiv Eikon",      category:"Market Data",    icon:"◈", connected:false, desc:"Real-time institutional market data and analytics." },
  { id:"binance",   name:"Binance",              category:"Crypto Exchange", icon:"₿", connected:false, desc:"Connect your Binance account for portfolio sync." },
  { id:"coinbase",  name:"Coinbase Advanced",    category:"Crypto Exchange", icon:"◎", connected:false, desc:"Sync positions and trading history from Coinbase." },
  { id:"ibkr",      name:"Interactive Brokers",  category:"Broker",         icon:"◆", connected:false, desc:"Live portfolio and order management via IBKR API." },
  { id:"telegram",  name:"Telegram",             category:"Messaging",      icon:"✈", connected:true,  desc:"Receive signal alerts and summaries via Telegram bot." },
  { id:"discord",   name:"Discord",              category:"Messaging",      icon:"⬡", connected:false, desc:"Pipe Aureon alerts to your Discord server channels." },
];

function IntegrationsSection() {
  const [statuses, setStatuses] = useState<Record<string, boolean>>(
    Object.fromEntries(INTEGRATIONS.map((i) => [i.id, i.connected]))
  );

  function toggle(id: string) { setStatuses((p) => ({ ...p, [id]: !p[id] })); }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 gap-3">
        {INTEGRATIONS.map((intg) => {
          const connected = statuses[intg.id];
          return (
            <div key={intg.id} className="bg-bg-elevated border border-border rounded-xl p-4 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-xl border border-border bg-bg-secondary flex items-center justify-center text-[14px] text-text-3 shrink-0">
                    {intg.icon}
                  </div>
                  <div>
                    <div className="text-[11px] font-semibold text-text-1">{intg.name}</div>
                    <div className="text-[8px] text-text-3">{intg.category}</div>
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full" style={{ background: connected ? "#16C784" : "#4B5A6B" }} />
                  <span className="text-[9px] font-mono" style={{ color: connected ? "#16C784" : "#657286" }}>
                    {connected ? "Connected" : "Not Connected"}
                  </span>
                </div>
              </div>
              <p className="text-[9px] text-text-3 leading-relaxed">{intg.desc}</p>
              <div className="flex gap-2">
                <button onClick={() => toggle(intg.id)}
                  className="flex-1 py-1.5 rounded-lg text-[10px] font-medium border transition-all cursor-pointer"
                  style={connected
                    ? { background: "rgba(234,57,67,0.08)", borderColor: "rgba(234,57,67,0.2)", color: "#EA3943" }
                    : { background: "rgba(91,140,255,0.1)", borderColor: "rgba(91,140,255,0.3)", color: "#5B8CFF" }}>
                  {connected ? "Disconnect" : "Connect"}
                </button>
                {connected && (
                  <button className="px-3 py-1.5 rounded-lg text-[10px] font-medium border border-border text-text-2 hover:text-text-1 transition-colors cursor-pointer">
                    Configure
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <div className="text-[9px] text-text-3 px-1">Live broker integrations are in development. Portfolio tracking is available in manual / paper trading mode.</div>
    </div>
  );
}

// ─── Section: Security ────────────────────────────────────────────────────────

const SESSIONS = [
  { id:"s1", device:"Chrome · macOS",   location:"San Francisco, CA",  time:"Now (current)",  current:true  },
  { id:"s2", device:"Safari · iOS 17",  location:"San Francisco, CA",  time:"Yesterday 18:22",current:false },
  { id:"s3", device:"Chrome · Windows", location:"London, UK",          time:"Aug 14, 11:05",  current:false },
];

const API_KEYS = [
  { id:"k1", name:"Production Key",   prefix:"ak_live_••••••••••••7f2a", created:"Aug 1, 2026",  lastUsed:"Today"        },
  { id:"k2", name:"Backtesting Bot",  prefix:"ak_live_••••••••••••3c9d", created:"Jul 14, 2026", lastUsed:"3 days ago"   },
];

function SecuritySection() {
  const [twoFA,    setTwoFA]    = useState(true);
  const [sessions, setSessions] = useState(SESSIONS);
  const [apiKeys,  setApiKeys]  = useState(API_KEYS);
  const [showNewKey, setShowNewKey] = useState(false);
  const [newKeyName, setNewKeyName] = useState("");

  const LOGIN_HISTORY = [
    { time:"Today 09:41",       location:"San Francisco, CA", device:"Chrome · macOS",   flag:"🇺🇸" },
    { time:"Yesterday 18:22",   location:"San Francisco, CA", device:"Safari · iOS 17",  flag:"🇺🇸" },
    { time:"Aug 14, 11:05",     location:"London, UK",         device:"Chrome · Windows", flag:"🇬🇧" },
    { time:"Aug 12, 08:33",     location:"New York, NY",       device:"Chrome · macOS",   flag:"🇺🇸" },
    { time:"Aug 10, 16:44",     location:"San Francisco, CA", device:"Chrome · macOS",   flag:"🇺🇸" },
  ];

  return (
    <div className="flex flex-col gap-4">
      {/* 2FA */}
      <Panel title="Two-Factor Authentication" desc="Add a second layer of security to your account.">
        <div className="flex items-center justify-between gap-4 mb-4">
          <div>
            <div className="text-[11px] font-medium text-text-1">Authenticator App (TOTP)</div>
            <div className="text-[9px] text-text-3 mt-0.5">{twoFA ? "Enabled — Authenticator app is active." : "Disabled — your account is less secure."}</div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-[9px] font-semibold" style={{ color: twoFA ? "#16C784" : "#657286" }}>{twoFA ? "Enabled" : "Disabled"}</span>
            <Toggle on={twoFA} onChange={setTwoFA} />
          </div>
        </div>
        {!twoFA && (
          <div className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-bg-secondary border border-warn/20 text-[10px] text-warn">
            <span>⚠</span> Your account is not fully protected. Enable 2FA to prevent unauthorized access.
          </div>
        )}
      </Panel>

      {/* Active sessions */}
      <Panel title="Active Sessions" desc="Devices currently signed in to your account.">
        <div className="flex flex-col gap-2">
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between px-3 py-3 rounded-xl bg-bg-secondary border border-border">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-bg-elevated border border-border flex items-center justify-center text-[12px] text-text-3">
                  {s.device.includes("iOS") ? "📱" : "💻"}
                </div>
                <div>
                  <div className="text-[11px] font-medium text-text-1 flex items-center gap-2">
                    {s.device}
                    {s.current && <span className="text-[8px] px-1.5 py-0.5 rounded font-semibold" style={{ background: "rgba(22,199,132,0.1)", color: "#16C784" }}>Current</span>}
                  </div>
                  <div className="text-[9px] text-text-3">{s.location} · {s.time}</div>
                </div>
              </div>
              {!s.current && (
                <button onClick={() => setSessions((p) => p.filter((x) => x.id !== s.id))}
                  className="text-[9px] px-2.5 py-1 rounded-lg border border-border text-text-3 hover:text-bear hover:border-bear/30 transition-colors cursor-pointer">
                  Revoke
                </button>
              )}
            </div>
          ))}
        </div>
      </Panel>

      {/* API Keys */}
      <Panel title="API Keys" desc="Programmatic access to Aureon data and signals.">
        <div className="flex flex-col gap-2 mb-4">
          {apiKeys.map((k) => (
            <div key={k.id} className="flex items-center justify-between px-3 py-3 rounded-xl bg-bg-secondary border border-border">
              <div>
                <div className="text-[11px] font-medium text-text-1">{k.name}</div>
                <div className="text-[9px] font-mono text-text-3">{k.prefix} · Created {k.created} · Last used {k.lastUsed}</div>
              </div>
              <button onClick={() => setApiKeys((p) => p.filter((x) => x.id !== k.id))}
                className="text-[9px] px-2.5 py-1 rounded-lg border border-border text-text-3 hover:text-bear hover:border-bear/30 transition-colors cursor-pointer">
                Revoke
              </button>
            </div>
          ))}
        </div>
        {showNewKey ? (
          <div className="flex gap-2">
            <input value={newKeyName} onChange={(e) => setNewKeyName(e.target.value)} placeholder="Key name (e.g. My Bot)"
              className="flex-1 bg-bg-secondary border border-border rounded-lg px-3 py-2 text-[11px] font-mono text-text-1 outline-none focus:border-blue/40" />
            <button onClick={() => { if (newKeyName.trim()) { setApiKeys((p) => [...p, { id: "k" + Date.now(), name: newKeyName, prefix: "ak_live_•••••••••••••" + Math.floor(1000 + Math.sin(Date.now()) * 1000).toString(16), created: "Aug 18, 2026", lastUsed: "Never" }]); setNewKeyName(""); setShowNewKey(false); } }}
              className="px-4 py-2 rounded-lg text-[11px] font-semibold cursor-pointer"
              style={{ background: "#5B8CFF", color: "white" }}>
              Create
            </button>
            <button onClick={() => setShowNewKey(false)} className="px-3 py-2 rounded-lg text-[11px] text-text-3 hover:text-text-2 cursor-pointer border border-border">Cancel</button>
          </div>
        ) : (
          <button onClick={() => setShowNewKey(true)}
            className="flex items-center gap-1.5 text-[10px] px-3 py-2 rounded-lg border border-border text-text-2 hover:text-text-1 transition-colors cursor-pointer">
            + Generate New API Key
          </button>
        )}
      </Panel>

      {/* Login history */}
      <Panel title="Login History" desc="Recent account access events.">
        <div className="flex flex-col divide-y divide-border/40">
          {LOGIN_HISTORY.map((entry, i) => (
            <div key={i} className="flex items-center gap-4 py-2.5">
              <span className="text-[13px] shrink-0">{entry.flag}</span>
              <div className="flex-1">
                <div className="text-[10px] font-medium text-text-1">{entry.device}</div>
                <div className="text-[9px] text-text-3">{entry.location}</div>
              </div>
              <span className="text-[9px] font-mono text-text-3">{entry.time}</span>
            </div>
          ))}
        </div>
      </Panel>
    </div>
  );
}

// ─── Section: Data & Privacy ──────────────────────────────────────────────────

function PrivacySection() {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [analytics,  setAnalytics]  = useState(true);
  const [personalize, setPersonalize] = useState(true);
  const [shareUsage, setShareUsage] = useState(false);

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Privacy Controls" desc="Manage how your data is used to improve the platform.">
        <div className="flex flex-col gap-4">
          {[
            { label: "Usage Analytics",        desc: "Allow Aureon to collect anonymous usage statistics to improve the platform.", val: analytics,   set: setAnalytics   },
            { label: "Personalization",         desc: "Use your activity to personalize signal rankings and news feed curation.",    val: personalize, set: setPersonalize },
            { label: "Share Anonymized Usage",  desc: "Contribute anonymized market queries to improve Aureon AI model quality.",    val: shareUsage,  set: setShareUsage  },
          ].map(({ label, desc, val, set }) => (
            <div key={label} className="flex items-center justify-between gap-4">
              <div>
                <div className="text-[11px] font-medium text-text-1">{label}</div>
                <div className="text-[9px] text-text-3 mt-0.5">{desc}</div>
              </div>
              <Toggle on={val} onChange={set} />
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Data Management">
        <div className="flex flex-col gap-3">
          {[
            { label: "Export Portfolio Data",          desc: "Download all positions, P/L history and performance data as CSV.",  action: "Export CSV",    style: "normal" },
            { label: "Export AI Conversation History", desc: "Download all AI Analyst conversations as JSON.",                  action: "Export JSON",   style: "normal" },
            { label: "Clear AI History",               desc: "Permanently delete all saved AI Analyst conversations.",          action: "Clear History", style: "warn"   },
          ].map(({ label, desc, action, style }) => (
            <div key={label} className="flex items-center justify-between px-4 py-3 rounded-xl bg-bg-secondary border border-border gap-4">
              <div>
                <div className="text-[11px] font-medium text-text-1">{label}</div>
                <div className="text-[9px] text-text-3 mt-0.5">{desc}</div>
              </div>
              <button className="shrink-0 text-[10px] font-medium px-3 py-1.5 rounded-lg border cursor-pointer transition-colors"
                style={style === "warn"
                  ? { borderColor: "rgba(245,165,36,0.3)", color: "#F5A524", background: "rgba(245,165,36,0.08)" }
                  : { borderColor: "rgba(255,255,255,0.08)", color: "#8B98A9" }}>
                {action}
              </button>
            </div>
          ))}
        </div>
      </Panel>

      {/* Delete account — destructive */}
      <div className="rounded-xl border border-bear/20 bg-bear/5 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-bear/20">
          <div className="text-[12px] font-semibold text-bear">Delete Account</div>
          <div className="text-[9px] text-text-3 mt-0.5">Permanently remove your account and all associated data. This cannot be undone.</div>
        </div>
        <div className="px-5 py-4">
          {!confirmDelete ? (
            <button onClick={() => setConfirmDelete(true)}
              className="px-5 py-2 rounded-xl text-[11px] font-semibold border border-bear/30 text-bear bg-bear/10 hover:bg-bear/15 transition-colors cursor-pointer">
              Delete My Account
            </button>
          ) : (
            <div className="flex flex-col gap-3">
              <p className="text-[11px] text-text-2 leading-relaxed">Are you absolutely sure? This action will permanently delete your account, portfolio data, AI history, and API keys. <strong className="text-bear">This cannot be reversed.</strong></p>
              <div className="flex gap-3">
                <button className="px-5 py-2 rounded-xl text-[11px] font-semibold bg-bear text-white cursor-pointer hover:opacity-90 transition-opacity">
                  Yes, Delete Everything
                </button>
                <button onClick={() => setConfirmDelete(false)}
                  className="px-5 py-2 rounded-xl text-[11px] font-medium border border-border text-text-2 hover:text-text-1 transition-colors cursor-pointer">
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── Section: Subscription ────────────────────────────────────────────────────

function SubscriptionSection() {
  const plan = { name: "Aureon Pro", price: "$49", period: "/ month", nextBilling: "Sep 18, 2026", card: "Visa •••• 4292" };
  const usage = [
    { label: "AI Analyses",     used: 234, total: 500,  unit: "analyses" },
    { label: "Active Alerts",   used: 7,   total: 50,   unit: "alerts"   },
    { label: "API Calls",       used: 847, total: 1000, unit: "calls"    },
    { label: "Watchlists",      used: 3,   total: 10,   unit: "lists"    },
  ];
  const features = ["Unlimited AI signals","All 4 AI models","Real-time market data","50 active alerts","1,000 API calls/month","Priority support"];

  return (
    <div className="flex flex-col gap-4">
      {/* Current plan */}
      <div className="rounded-xl border border-border overflow-hidden"
        style={{ background: "linear-gradient(135deg, rgba(91,140,255,0.06) 0%, rgba(168,85,247,0.04) 100%)" }}>
        <div className="px-5 py-4 border-b border-border flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2.5 mb-0.5">
              <span className="text-[16px] font-bold text-text-1">{plan.name}</span>
              <span className="text-[8px] px-2 py-0.5 rounded-md font-semibold" style={{ background: "rgba(91,140,255,0.15)", color: "#5B8CFF", border: "1px solid rgba(91,140,255,0.25)" }}>ACTIVE</span>
            </div>
            <div className="text-[10px] text-text-3">Next billing: {plan.nextBilling} · {plan.card}</div>
          </div>
          <div className="text-right">
            <span className="text-[28px] font-mono font-bold text-text-1">{plan.price}</span>
            <span className="text-[12px] text-text-3">{plan.period}</span>
          </div>
        </div>
        <div className="px-5 py-4 grid grid-cols-3 gap-2">
          {features.map((f) => (
            <div key={f} className="flex items-center gap-1.5 text-[10px] text-text-2">
              <span className="text-bull text-[8px]">✓</span>{f}
            </div>
          ))}
        </div>
      </div>

      {/* Usage */}
      <Panel title="Current Usage" desc="Usage resets on your monthly billing date.">
        <div className="grid grid-cols-2 gap-4">
          {usage.map((u) => {
            const pct = (u.used / u.total) * 100;
            const color = pct > 90 ? "#EA3943" : pct > 70 ? "#F5A524" : "#5B8CFF";
            return (
              <div key={u.label}>
                <div className="flex justify-between mb-1.5">
                  <span className="text-[10px] text-text-2">{u.label}</span>
                  <span className="text-[10px] font-mono text-text-1">{u.used.toLocaleString()} <span className="text-text-3">/ {u.total.toLocaleString()} {u.unit}</span></span>
                </div>
                <div className="h-1.5 rounded-full bg-bg-secondary overflow-hidden">
                  <div className="h-full rounded-full transition-all" style={{ width: `${pct}%`, background: color }} />
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Upgrade CTA */}
      <div className="rounded-xl border border-border bg-bg-elevated p-5 flex items-center justify-between gap-6">
        <div>
          <div className="text-[13px] font-semibold text-text-1 mb-0.5">Upgrade to Aureon Institutional</div>
          <div className="text-[10px] text-text-3 leading-relaxed">Unlimited API calls, private model deployments, team collaboration, dedicated support, and custom data integrations.</div>
        </div>
        <div className="shrink-0 flex flex-col items-end gap-2">
          <div className="text-[10px] text-text-3">From <strong className="text-text-1 font-mono">$299/mo</strong></div>
          <button className="px-5 py-2 rounded-xl text-[11px] font-semibold cursor-pointer hover:opacity-90 transition-opacity whitespace-nowrap"
            style={{ background: "linear-gradient(135deg, #5B8CFF, #A855F7)", color: "white" }}>
            Contact Sales
          </button>
        </div>
      </div>

      {/* Billing management */}
      <Panel title="Billing">
        <div className="flex flex-col gap-3">
          {[
            { label: "Update Payment Method", icon: "◎" },
            { label: "Download Invoices",     icon: "↓" },
            { label: "Cancel Subscription",   icon: "×" },
          ].map(({ label, icon }) => (
            <button key={label} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-bg-secondary border border-border text-left w-full hover:border-border/80 transition-colors cursor-pointer group"
              style={label === "Cancel Subscription" ? { borderColor: "rgba(234,57,67,0.15)" } : {}}>
              <span className="text-[10px] w-4 text-center" style={{ color: label === "Cancel Subscription" ? "#EA3943" : "#657286" }}>{icon}</span>
              <span className="text-[11px]" style={{ color: label === "Cancel Subscription" ? "#EA3943" : "#8B98A9" }}>{label}</span>
            </button>
          ))}
        </div>
      </Panel>
    </div>
  );
}

// ─── Main Settings page ───────────────────────────────────────────────────────

export default function Settings() {
  const [active, setActive] = useState("profile");

  const sectionMap: Record<string, React.ReactNode> = {
    profile:       <ProfileSection />,
    appearance:    <AppearanceSection />,
    markets:       <MarketsSection />,
    notifications: <NotificationsSection />,
    ai:            <AISection />,
    risk:          <RiskSection />,
    integrations:  <IntegrationsSection />,
    security:      <SecuritySection />,
    privacy:       <PrivacySection />,
    subscription:  <SubscriptionSection />,
  };

  const groups = Array.from(new Set(SECTIONS.map((s) => s.group)));
  const current = SECTIONS.find((s) => s.id === active)!;

  return (
    <div className="flex-1 flex overflow-hidden" style={{ minHeight: 0 }}>

      {/* ── Settings sidebar ── */}
      <div className="w-52 shrink-0 border-r border-border flex flex-col overflow-y-auto"
        style={{ background: "rgba(15,21,32,0.7)" }}>
        <div className="px-4 pt-5 pb-3">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">Settings</div>
        </div>
        {groups.map((group) => (
          <div key={group} className="mb-2">
            <div className="px-4 py-1.5 text-[8px] uppercase tracking-widest text-text-3 font-semibold opacity-50">{group}</div>
            {SECTIONS.filter((s) => s.group === group).map((s) => (
              <button key={s.id} onClick={() => setActive(s.id)}
                className="w-full flex items-center gap-2.5 px-4 py-2 text-left text-[11px] font-medium transition-all cursor-pointer relative"
                style={active === s.id
                  ? { color: "#F5F7FA", background: "rgba(91,140,255,0.1)" }
                  : { color: "#8B98A9" }}>
                {active === s.id && (
                  <div className="absolute left-0 top-1 bottom-1 w-0.5 rounded-full" style={{ background: "#5B8CFF" }} />
                )}
                <span className="text-[10px] w-4 text-center shrink-0"
                  style={{ color: active === s.id ? "#5B8CFF" : "#657286" }}>{s.icon}</span>
                {s.label}
              </button>
            ))}
          </div>
        ))}
        {/* Spacer */}
        <div className="flex-1" />
        <div className="p-4 border-t border-border">
          <div className="text-[8px] text-text-3 leading-relaxed">Aureon AI · v2.4.1<br />Build 2026.08.18</div>
        </div>
      </div>

      {/* ── Section content ── */}
      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        {/* Section header */}
        <div className="sticky top-0 z-10 px-6 py-4 border-b border-border backdrop-blur-sm"
          style={{ background: "rgba(8,11,18,0.85)" }}>
          <div className="flex items-center gap-2.5">
            <span className="text-[13px]" style={{ color: "#5B8CFF" }}>{current.icon}</span>
            <div>
              <h1 className="text-[15px] font-semibold text-text-1 leading-tight">{current.label}</h1>
              <p className="text-[10px] text-text-3 mt-0.5">
                {active === "profile"       && "Manage your account information and authentication."}
                {active === "appearance"    && "Customize the look and feel of the platform."}
                {active === "markets"       && "Set your default markets, timeframes and watchlists."}
                {active === "notifications" && "Choose which alerts notify you and through which channels."}
                {active === "ai"            && "Control how Aureon AI presents analysis and insights."}
                {active === "risk"          && "Set your risk tolerance and position sizing defaults."}
                {active === "integrations"  && "Connect external data providers, exchanges and messaging apps."}
                {active === "security"      && "Manage 2FA, sessions, API keys and login history."}
                {active === "privacy"       && "Control data usage, export your data, or delete your account."}
                {active === "subscription"  && "View your plan, usage, and billing information."}
              </p>
            </div>
          </div>
        </div>

        {/* Section body */}
        <div className="p-6 max-w-3xl">
          {sectionMap[active]}
        </div>
      </div>
    </div>
  );
}
