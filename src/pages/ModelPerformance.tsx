import React, { useState, useMemo } from "react";
import {
  ComposedChart, LineChart, BarChart, ScatterChart,
  Line, Bar, Scatter, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, ReferenceArea,
  Legend, Cell, ErrorBar,
} from "recharts";

// ─── Deterministic data ───────────────────────────────────────────────────────

const WEEK_LABELS = [
  "Aug '25","Aug '25","Sep '25","Sep '25","Sep '25","Sep '25",
  "Oct '25","Oct '25","Oct '25","Oct '25","Nov '25","Nov '25",
  "Nov '25","Nov '25","Dec '25","Dec '25","Dec '25","Dec '25",
  "Jan '26","Jan '26","Jan '26","Jan '26","Feb '26","Feb '26",
  "Feb '26","Feb '26","Mar '26","Mar '26","Mar '26","Mar '26",
  "Apr '26","Apr '26","Apr '26","Apr '26","May '26","May '26",
  "May '26","May '26","Jun '26","Jun '26","Jun '26","Jun '26",
  "Jul '26","Jul '26","Jul '26","Jul '26","Aug '26","Aug '26",
  "Aug '26","Aug '26","Aug '26","Aug '26",
];

// Accuracy values: stable ~67%, recent decline to ~54%
const RAW_ACCURACY = [
  65.2,67.4,64.8,66.1,68.3,65.7,67.2,64.4,69.1,66.8,
  65.4,67.9,64.2,68.4,66.1,65.8,67.4,63.9,68.8,66.2,
  70.1,67.4,65.8,69.2,66.4,68.1,67.8,65.2,70.4,68.6,
  66.8,69.4,67.2,71.1,68.4,66.8,70.2,67.6,65.4,68.2,
  66.8,64.2,67.4,65.1,62.8,60.4,58.2,56.8,55.4,54.1,
  53.8,52.6,
];

const ACCURACY_DATA = WEEK_LABELS.map((label, i) => {
  const acc = RAW_ACCURACY[i];
  // 4-week rolling average
  const slice = RAW_ACCURACY.slice(Math.max(0, i - 3), i + 1);
  const rolling = slice.reduce((a, b) => a + b, 0) / slice.length;
  return { label, acc: parseFloat(acc.toFixed(1)), rolling: parseFloat(rolling.toFixed(1)), i };
});

const CALIBRATION_DATA = [
  { bucket: "50–60%", predicted: 55, actual: 53.8, count: 124, error: 2.1 },
  { bucket: "60–70%", predicted: 65, actual: 62.4, count: 186, error: 1.8 },
  { bucket: "70–80%", predicted: 75, actual: 71.2, count: 142, error: 2.4 },
  { bucket: "80–90%", predicted: 85, actual: 78.8, count: 89,  error: 3.1 },
  { bucket: "90%+",   predicted: 92, actual: 83.6, count: 34,  error: 4.6 },
];

// Confusion-style directional breakdown
const DIRECTION_DATA = [
  { dir: "LONG", correct: 68.4, incorrect: 31.6, total: 1240 },
  { dir: "SHORT", correct: 63.2, incorrect: 36.8, total: 820 },
];

// Regime accuracy breakdown
const REGIME_DATA = [
  { regime: "Bull Trend",   accuracy: 72.4, count: 412, color: "#16C784" },
  { regime: "Bear Trend",   accuracy: 61.8, count: 289, color: "#EA3943" },
  { regime: "Sideways",     accuracy: 56.2, count: 198, color: "#8B98A9" },
  { regime: "High Vol",     accuracy: 58.4, count: 241, color: "#F5A524" },
  { regime: "Risk-Off",     accuracy: 63.1, count: 176, color: "#A855F7" },
];

// Monthly return of model signals
const MONTHLY_SIGNAL_RETURNS = [
  { month: "Aug '25", ret: 3.8 }, { month: "Sep '25", ret: 5.2 },
  { month: "Oct '25", ret: -1.4 }, { month: "Nov '25", ret: 4.6 },
  { month: "Dec '25", ret: 2.8 }, { month: "Jan '26", ret: 6.4 },
  { month: "Feb '26", ret: 3.1 }, { month: "Mar '26", ret: 4.8 },
  { month: "Apr '26", ret: 2.4 }, { month: "May '26", ret: -0.8 },
  { month: "Jun '26", ret: -2.1 }, { month: "Jul '26", ret: -3.4 },
  { month: "Aug '26", ret: -1.8 },
];

interface ModelRow {
  name: string;
  type: string;
  version: string;
  accuracy: number;
  directional: number;
  calibration: number;
  latency: number;
  signals: number;
  status: "active" | "degraded" | "retraining";
  trend: "up" | "down" | "flat";
  driftPct: number;
}

const MODELS: ModelRow[] = [
  { name: "Aureon Ensemble",    type: "Ensemble",    version: "v0.8",  accuracy: 64.2, directional: 67.8, calibration: 0.91, latency: 312, signals: 2060, status: "degraded",   trend: "down", driftPct: -12 },
  { name: "LightGBM",          type: "Gradient Boost", version: "v2.1", accuracy: 63.8, directional: 66.4, calibration: 0.93, latency: 28,  signals: 2060, status: "active",     trend: "up",   driftPct: +3  },
  { name: "Regime Classifier", type: "Classification", version: "v1.4", accuracy: 71.4, directional: 74.2, calibration: 0.87, latency: 45,  signals: 2060, status: "degraded",   trend: "down", driftPct: -9  },
  { name: "Sentiment NLP",     type: "NLP",          version: "v3.2",  accuracy: 58.6, directional: 60.1, calibration: 0.85, latency: 89,  signals: 1840, status: "active",     trend: "flat", driftPct: -1  },
  { name: "Chronos",           type: "Time-Series",  version: "v1.0",  accuracy: 61.2, directional: 63.8, calibration: 0.88, latency: 142, signals: 1960, status: "retraining", trend: "down", driftPct: -5  },
];

const DRIFT_ALERTS = [
  {
    id: "d1",
    severity: "warning" as const,
    model: "Aureon Ensemble",
    message: "Directional accuracy has declined from 66.4% to 54.1% during the last 30 days. Possible regime shift detected.",
    metric: "Directional Accuracy",
    from: "66.4%",
    to: "54.1%",
    delta: "−12.3pp",
    detected: "Aug 12, 2026",
    days: 30,
  },
  {
    id: "d2",
    severity: "warning" as const,
    model: "Regime Classifier",
    message: "Regime classification accuracy has declined during the Jul–Aug 2026 transition. Model may be misidentifying the current regime as Sideways when on-chain and options data suggest a late Bull phase.",
    metric: "Classification Accuracy",
    from: "71.4%",
    to: "62.1%",
    delta: "−9.3pp",
    detected: "Aug 08, 2026",
    days: 21,
  },
  {
    id: "d3",
    severity: "info" as const,
    model: "Chronos",
    message: "Time-series model scheduled for quarterly retraining. Accuracy within acceptable bounds but retraining will incorporate Aug 2026 data to improve recent-period coverage.",
    metric: "Overall Accuracy",
    from: "63.8%",
    to: "60.4%",
    delta: "−3.4pp",
    detected: "Aug 01, 2026",
    days: 17,
  },
];

// ─── Filter options ───────────────────────────────────────────────────────────

const FILTER_ASSETS  = ["All Assets", "BTC/USD", "ETH/USD", "XAU/USD", "EUR/USD", "SPX", "SOL/USD"];
const FILTER_MODELS  = ["All Models", "Aureon Ensemble", "LightGBM", "Regime Classifier", "Sentiment NLP", "Chronos"];
const FILTER_TFS     = ["All Timeframes", "15m", "1H", "4H", "1D"];
const FILTER_REGIMES = ["All Regimes", "Bull", "Bear", "Sideways", "High Vol"];
const FILTER_SIGNALS = ["All Signals", "LONG", "SHORT", "NEUTRAL"];

// ─── Custom tooltips ──────────────────────────────────────────────────────────

function AccTooltip({ active, payload, label }: { active?: boolean; payload?: { value: number; name: string }[]; label?: string }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2.5 shadow-xl min-w-[140px]">
      <div className="text-[9px] text-text-3 font-mono mb-2">{label}</div>
      {payload.map((p) => (
        <div key={p.name} className="flex justify-between gap-4 text-[10px] font-mono">
          <span className="text-text-3">{p.name}</span>
          <span className="font-semibold text-text-1">{p.value.toFixed(1)}%</span>
        </div>
      ))}
      <div className="mt-1.5 pt-1.5 border-t border-border/50">
        <div className="text-[8px] text-text-3 font-mono">Baseline: 50.0% (random)</div>
      </div>
    </div>
  );
}

function CalibTooltip({ active, payload }: { active?: boolean; payload?: { payload: typeof CALIBRATION_DATA[0] }[] }) {
  if (!active || !payload?.length) return null;
  const d = payload[0].payload;
  const error = (d.actual - d.predicted).toFixed(1);
  return (
    <div className="bg-bg-elevated border border-border rounded-xl px-3 py-2.5 shadow-xl min-w-[160px]">
      <div className="text-[9px] text-text-3 font-mono mb-2">{d.bucket} predicted</div>
      <div className="flex flex-col gap-1 text-[10px] font-mono">
        <div className="flex justify-between gap-4"><span className="text-text-3">Predicted</span><span className="text-blue">{d.predicted}%</span></div>
        <div className="flex justify-between gap-4"><span className="text-text-3">Actual</span><span className="text-bull">{d.actual}%</span></div>
        <div className="flex justify-between gap-4"><span className="text-text-3">Error</span><span style={{ color: parseFloat(error) > 0 ? "#16C784" : "#EA3943" }}>{parseFloat(error) > 0 ? "+" : ""}{error}pp</span></div>
        <div className="flex justify-between gap-4"><span className="text-text-3">Samples</span><span className="text-text-2">{d.count}</span></div>
      </div>
    </div>
  );
}

// ─── Metric tile ──────────────────────────────────────────────────────────────

function MetricTile({ label, value, sub, color, trend }: {
  label: string; value: string; sub?: string; color?: string;
  trend?: "up" | "down" | "flat";
}) {
  const trendColor = trend === "up" ? "#16C784" : trend === "down" ? "#EA3943" : "#8B98A9";
  return (
    <div className="bg-bg-elevated border border-border rounded-xl p-4">
      <div className="text-[8px] uppercase tracking-widest text-text-3 font-semibold mb-1.5">{label}</div>
      <div className="text-[22px] font-mono font-semibold leading-none mb-1" style={{ color: color ?? "#F5F7FA" }}>{value}</div>
      {sub && (
        <div className="flex items-center gap-1.5">
          {trend && <span className="text-[9px]" style={{ color: trendColor }}>{trend === "up" ? "▲" : trend === "down" ? "▼" : "◆"}</span>}
          <span className="text-[9px] font-mono text-text-3">{sub}</span>
        </div>
      )}
    </div>
  );
}

// ─── Model status badge ───────────────────────────────────────────────────────

function StatusBadge({ status }: { status: ModelRow["status"] }) {
  const cfg = {
    active:      { text: "#16C784", bg: "rgba(22,199,132,0.1)",   border: "rgba(22,199,132,0.25)",   label: "Active",      dot: "#16C784" },
    degraded:    { text: "#F5A524", bg: "rgba(245,165,36,0.1)",   border: "rgba(245,165,36,0.25)",   label: "Degraded",    dot: "#F5A524" },
    retraining:  { text: "#5B8CFF", bg: "rgba(91,140,255,0.1)",   border: "rgba(91,140,255,0.25)",   label: "Retraining",  dot: "#5B8CFF" },
  }[status];
  return (
    <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-md border" style={{ background: cfg.bg, borderColor: cfg.border }}>
      <div className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: cfg.dot }} />
      <span className="text-[9px] font-semibold" style={{ color: cfg.text }}>{cfg.label}</span>
    </div>
  );
}

// ─── Mini sparkline bars ──────────────────────────────────────────────────────

function TrendIndicator({ trend, delta }: { trend: ModelRow["trend"]; delta: number }) {
  const color = trend === "up" ? "#16C784" : trend === "down" ? "#EA3943" : "#8B98A9";
  return (
    <div className="flex items-center gap-1">
      <span className="text-[10px]" style={{ color }}>{trend === "up" ? "▲" : trend === "down" ? "▼" : "◆"}</span>
      <span className="text-[10px] font-mono font-semibold" style={{ color }}>{delta > 0 ? "+" : ""}{delta}%</span>
    </div>
  );
}

// ─── Filter bar select ────────────────────────────────────────────────────────

function FilterSelect({ label, options, value, onChange }: {
  label: string; options: string[]; value: string; onChange: (v: string) => void;
}) {
  return (
    <div className="flex items-center gap-1.5">
      <span className="text-[9px] uppercase tracking-widest font-semibold text-text-3 shrink-0">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)}
        className="bg-bg-elevated border border-border rounded-lg px-2.5 py-1.5 text-[10px] font-mono text-text-2 outline-none cursor-pointer hover:border-blue/30 transition-colors">
        {options.map((o) => <option key={o}>{o}</option>)}
      </select>
    </div>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ModelPerformance() {
  const [asset,   setAsset]   = useState("All Assets");
  const [model,   setModel]   = useState("All Models");
  const [tf,      setTf]      = useState("All Timeframes");
  const [regime,  setRegime]  = useState("All Regimes");
  const [sigType, setSigType] = useState("All Signals");
  const [dateFrom, setDateFrom] = useState("Aug 2025");
  const [dateTo,   setDateTo]   = useState("Aug 2026");
  const [activeTab, setActiveTab] = useState<"accuracy" | "monthly">("accuracy");

  // Calibration perfect-line data
  const calibrationFull = useMemo(() => {
    const pts = [];
    for (let p = 50; p <= 100; p += 5) pts.push({ x: p, perfect: p });
    return pts;
  }, []);

  // Accuracy ticks – every 8 weeks
  const accTicks = useMemo(() => ACCURACY_DATA.filter((_, i) => i % 8 === 0).map((d) => d.label), []);

  return (
    <div className="flex-1 flex flex-col overflow-hidden" style={{ minHeight: 0 }}>

      {/* ── Header ── */}
      <div className="shrink-0 px-6 py-4 border-b border-border bg-bg-primary">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-[18px] font-semibold text-text-1 tracking-tight">Model Performance</h1>
            <p className="text-[12px] text-text-3 mt-0.5">Quantitative evaluation of Aureon signal accuracy and model reliability.</p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-bg-elevated border border-border rounded-lg">
              <span className="w-1.5 h-1.5 rounded-full bg-warn animate-pulse" />
              <span className="text-warn text-[10px] font-mono font-medium">2 drift alerts active</span>
            </div>
            <div className="px-3 py-1.5 bg-bg-elevated border border-border rounded-lg text-[10px] text-text-3 font-mono">
              Aug 2025 — Aug 2026 · 2,060 signals
            </div>
          </div>
        </div>
      </div>

      {/* ── Filter bar ── */}
      <div className="shrink-0 px-6 py-3 border-b border-border bg-bg-primary flex items-center gap-5 flex-wrap">
        <FilterSelect label="Asset"   options={FILTER_ASSETS}  value={asset}   onChange={setAsset}   />
        <FilterSelect label="Model"   options={FILTER_MODELS}  value={model}   onChange={setModel}   />
        <FilterSelect label="TF"      options={FILTER_TFS}     value={tf}      onChange={setTf}      />
        <FilterSelect label="Regime"  options={FILTER_REGIMES} value={regime}  onChange={setRegime}  />
        <FilterSelect label="Signal"  options={FILTER_SIGNALS} value={sigType} onChange={setSigType} />
        <div className="flex items-center gap-1.5">
          <span className="text-[9px] uppercase tracking-widest font-semibold text-text-3">Period</span>
          <input type="text" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)}
            className="bg-bg-elevated border border-border rounded-lg px-2 py-1.5 text-[10px] font-mono text-text-2 outline-none w-24 text-center hover:border-blue/30 transition-colors" />
          <span className="text-text-3 text-[10px]">—</span>
          <input type="text" value={dateTo} onChange={(e) => setDateTo(e.target.value)}
            className="bg-bg-elevated border border-border rounded-lg px-2 py-1.5 text-[10px] font-mono text-text-2 outline-none w-24 text-center hover:border-blue/30 transition-colors" />
        </div>
        <div className="flex-1" />
        <button className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue/10 border border-blue/30 text-blue text-[10px] font-medium cursor-pointer hover:bg-blue/15 transition-colors">
          ↓ Export Report
        </button>
      </div>

      {/* ── Content ── */}
      <div className="flex-1 overflow-y-auto" style={{ minHeight: 0 }}>
        <div className="p-6 flex flex-col gap-6">

          {/* ── Top metrics ── */}
          <div className="grid grid-cols-6 gap-3">
            <MetricTile label="Prediction Accuracy"   value="64.2%" sub="−3.1pp vs prior 90D" color="#5B8CFF" trend="down" />
            <MetricTile label="Directional Accuracy"  value="67.8%" sub="LONG 68.4% / SHORT 63.2%" color="#5B8CFF" trend="down" />
            <MetricTile label="Prob Calibration (r²)" value="0.91"  sub="Near-perfect at low probs" color="#16C784" trend="flat" />
            <MetricTile label="Profit Factor"         value="1.71"  sub="Gross P ÷ Gross L" color="#F5A524" trend="down" />
            <MetricTile label="Max Drawdown"          value="12.3%" sub="Signal-following equity" color="#EA3943" trend="down" />
            <MetricTile label="Sharpe Ratio"          value="1.48"  sub="Annualized, signal P/L" color="#16C784" trend="flat" />
          </div>

          {/* ── Secondary metrics ── */}
          <div className="grid grid-cols-6 gap-3">
            {[
              { label: "Avg Signal Score",  value: "74.2", suffix: "" },
              { label: "Score > 80 Acc.",   value: "71.4%", suffix: "" },
              { label: "Brier Score",       value: "0.218", suffix: "" },
              { label: "Log Loss",          value: "0.641", suffix: "" },
              { label: "F1 Score",          value: "0.638", suffix: "" },
              { label: "Signals Evaluated", value: "2,060", suffix: "" },
            ].map(({ label, value }) => (
              <div key={label} className="bg-bg-elevated/60 border border-border/60 rounded-xl p-3">
                <div className="text-[8px] uppercase tracking-widest text-text-3 font-medium mb-1">{label}</div>
                <div className="text-[15px] font-mono font-semibold text-text-1">{value}</div>
              </div>
            ))}
          </div>

          {/* ── Main accuracy chart + regime breakdown ── */}
          <div className="grid grid-cols-3 gap-4">
            {/* Accuracy over time — 2/3 width */}
            <div className="col-span-2 bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-text-1">Prediction Accuracy — Weekly</div>
                  <div className="text-[9px] text-text-3 font-mono mt-0.5">52 weeks · Aureon Ensemble · All assets</div>
                </div>
                <div className="flex items-center gap-3 text-[9px]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-0.5 rounded" style={{ background: "#5B8CFF" }} />
                    <span className="text-text-3">Weekly</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-0.5 rounded" style={{ background: "#F5A524" }} />
                    <span className="text-text-3">4W Rolling</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-0.5 rounded border-t border-dashed" style={{ borderColor: "rgba(255,255,255,0.2)" }} />
                    <span className="text-text-3">Baseline 50%</span>
                  </div>
                </div>
              </div>
              <div style={{ height: 240 }}>
                <ResponsiveContainer width="100%" height={240}>
                  <ComposedChart data={ACCURACY_DATA} margin={{ top: 12, right: 20, bottom: 0, left: 0 }}>
                    <defs>
                      <linearGradient id="accGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#5B8CFF" stopOpacity={0.15} />
                        <stop offset="100%" stopColor="#5B8CFF" stopOpacity={0.01} />
                      </linearGradient>
                    </defs>
                    {/* Regime background bands */}
                    <ReferenceArea x1="Aug '25" x2="Oct '25" fill="rgba(234,57,67,0.04)" />
                    <ReferenceArea x1="Oct '25" x2="Jan '26" fill="rgba(245,165,36,0.04)" />
                    <ReferenceArea x1="Jan '26" x2="Jun '26" fill="rgba(22,199,132,0.04)" />
                    <ReferenceArea x1="Jun '26" x2="Aug '26" fill="rgba(234,57,67,0.07)" label={{ value: "⚠ Drift", position: "insideTopRight", fill: "#F5A524", fontSize: 9 }} />
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="label" ticks={accTicks} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} />
                    <YAxis domain={[45, 78]} tickFormatter={(v) => `${v}%`} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={38} />
                    <Tooltip content={<AccTooltip />} />
                    <ReferenceLine y={50} stroke="rgba(255,255,255,0.12)" strokeDasharray="4 4" label={{ value: "50%", position: "right", fill: "#657286", fontSize: 8 }} />
                    <ReferenceLine y={64.2} stroke="rgba(91,140,255,0.3)" strokeDasharray="2 4" />
                    <Area type="monotone" dataKey="acc" name="Weekly Acc." stroke="#5B8CFF" strokeWidth={1.5} fill="url(#accGrad)" dot={false} />
                    <Line type="monotone" dataKey="rolling" name="4W Rolling" stroke="#F5A524" strokeWidth={2} dot={false} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Regime accuracy — 1/3 width */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden flex flex-col">
              <div className="px-4 py-3 border-b border-border">
                <div className="text-[11px] font-semibold text-text-1">Accuracy by Market Regime</div>
                <div className="text-[9px] text-text-3 font-mono mt-0.5">Signal precision per regime type</div>
              </div>
              <div className="flex-1 p-4 flex flex-col justify-between">
                {REGIME_DATA.map((r) => (
                  <div key={r.regime}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] text-text-2">{r.regime}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-[9px] text-text-3 font-mono">n={r.count}</span>
                        <span className="text-[11px] font-mono font-semibold" style={{ color: r.color }}>{r.accuracy}%</span>
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-bg-secondary overflow-hidden mb-3">
                      <div className="h-full rounded-full" style={{ width: `${((r.accuracy - 50) / 30) * 100}%`, backgroundColor: r.color, opacity: 0.75 }} />
                    </div>
                  </div>
                ))}
                <div className="pt-2 border-t border-border/50 text-[8px] text-text-3 font-mono">Bar represents accuracy above 50% random baseline.</div>
              </div>
            </div>
          </div>

          {/* ── Calibration + Monthly returns ── */}
          <div className="grid grid-cols-2 gap-4">

            {/* Calibration chart */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-semibold text-text-1">Probability Calibration (Reliability Diagram)</div>
                  <div className="text-[9px] text-text-3 font-mono mt-0.5">Predicted vs. actual win rate by confidence bucket · r² = 0.91</div>
                </div>
                <div className="flex items-center gap-3 text-[9px]">
                  <div className="flex items-center gap-1.5">
                    <div className="w-4 h-0.5 rounded" style={{ background: "rgba(255,255,255,0.2)" }} />
                    <span className="text-text-3">Perfect</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className="w-3 h-3 rounded-full" style={{ background: "#5B8CFF" }} />
                    <span className="text-text-3">Actual</span>
                  </div>
                </div>
              </div>
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <ComposedChart margin={{ top: 16, right: 24, bottom: 8, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                    <XAxis dataKey="x" type="number" domain={[50, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} label={{ value: "Predicted Probability", position: "insideBottom", offset: -4, fill: "#657286", fontSize: 8 }} />
                    <YAxis type="number" domain={[50, 100]} tickFormatter={(v) => `${v}%`} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={36} label={{ value: "Actual Frequency", angle: -90, position: "insideLeft", fill: "#657286", fontSize: 8 }} />
                    <Tooltip content={<CalibTooltip />} />
                    {/* Perfect calibration line */}
                    <Line data={calibrationFull} dataKey="perfect" stroke="rgba(255,255,255,0.2)" strokeWidth={1} strokeDasharray="4 4" dot={false} legendType="none" />
                    {/* Actual calibration scatter */}
                    <Scatter data={CALIBRATION_DATA} dataKey="actual" fill="#5B8CFF" r={6} fillOpacity={0.9} name="Actual" />
                    {/* Connect actual points */}
                    <Line data={CALIBRATION_DATA} dataKey="actual" stroke="#5B8CFF" strokeWidth={2} dot={{ fill: "#5B8CFF", r: 6, strokeWidth: 2, stroke: "rgba(91,140,255,0.3)" }} />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
              {/* Bucket table */}
              <div className="px-4 pb-4 border-t border-border/50 pt-3">
                <div className="grid grid-cols-5 gap-1">
                  {CALIBRATION_DATA.map((d) => {
                    const err = d.actual - d.predicted;
                    return (
                      <div key={d.bucket} className="text-center">
                        <div className="text-[8px] text-text-3 font-mono mb-1">{d.bucket}</div>
                        <div className="text-[10px] font-mono font-semibold text-bull">{d.actual}%</div>
                        <div className="text-[8px] font-mono" style={{ color: err > 0 ? "#16C784" : "#EA3943" }}>{err > 0 ? "+" : ""}{err.toFixed(1)}pp</div>
                        <div className="text-[8px] text-text-3 font-mono">n={d.count}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Monthly signal returns */}
            <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
              <div className="px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2 mb-0.5">
                  <div className="text-[11px] font-semibold text-text-1">Monthly Signal P&amp;L</div>
                  <div className="flex items-center gap-1 bg-bg-secondary rounded-lg p-0.5">
                    {(["accuracy", "monthly"] as const).map((t) => (
                      <button key={t} onClick={() => setActiveTab(t)}
                        className="px-2.5 py-1 rounded-md text-[9px] font-medium transition-all cursor-pointer capitalize"
                        style={activeTab === t ? { background: "#5B8CFF", color: "white" } : { color: "#8B98A9" }}>
                        {t === "accuracy" ? "By Month" : "Cumulative"}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="text-[9px] text-text-3 font-mono">Signal-following portfolio return · 13 months</div>
              </div>
              <div style={{ height: 220 }}>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={MONTHLY_SIGNAL_RETURNS} margin={{ top: 12, right: 16, bottom: 8, left: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: "#657286", fontSize: 8, fontFamily: "monospace" }} axisLine={false} tickLine={false} angle={-35} textAnchor="end" height={36} />
                    <YAxis tickFormatter={(v) => `${v}%`} tick={{ fill: "#657286", fontSize: 9, fontFamily: "monospace" }} axisLine={false} tickLine={false} width={36} />
                    <Tooltip formatter={(v: number) => [`${v > 0 ? "+" : ""}${v.toFixed(1)}%`, "Signal Return"]} contentStyle={{ background: "#0F1520", border: "1px solid rgba(255,255,255,0.08)", borderRadius: 10, fontSize: 10 }} labelStyle={{ color: "#657286", fontSize: 9 }} />
                    <ReferenceLine y={0} stroke="rgba(255,255,255,0.12)" />
                    <Bar dataKey="ret" radius={[3, 3, 0, 0]} maxBarSize={22}>
                      {MONTHLY_SIGNAL_RETURNS.map((entry, idx) => (
                        <Cell key={`msr-${idx}`} fill={entry.ret >= 0 ? "#16C784" : "#EA3943"} fillOpacity={0.8} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {/* Stats below */}
              <div className="px-4 pb-4 pt-3 border-t border-border/50 grid grid-cols-4 gap-2 text-center">
                {[
                  { label: "Positive Months", value: "8/13" },
                  { label: "Best Month",      value: "+6.4%" },
                  { label: "Worst Month",     value: "−3.4%" },
                  { label: "YTD Return",      value: "+16.7%" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <div className="text-[8px] text-text-3 uppercase tracking-wide mb-0.5">{label}</div>
                    <div className="text-[11px] font-mono font-semibold text-text-1">{value}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Model table ── */}
          <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-border flex items-center justify-between">
              <div>
                <div className="text-[11px] font-semibold text-text-1">Model Registry</div>
                <div className="text-[9px] text-text-3 font-mono mt-0.5">All active inference models with live performance metrics</div>
              </div>
              <div className="flex items-center gap-2 text-[10px]">
                <div className="px-2.5 py-1 rounded-lg bg-bull/10 border border-bull/20 text-bull font-mono">3 Active</div>
                <div className="px-2.5 py-1 rounded-lg bg-warn/10 border border-warn/20 text-warn font-mono">1 Degraded</div>
                <div className="px-2.5 py-1 rounded-lg bg-blue/10 border border-blue/20 text-blue font-mono">1 Retraining</div>
              </div>
            </div>
            <table className="w-full border-collapse">
              <thead>
                <tr className="border-b border-border">
                  {["Model", "Type", "Version", "Accuracy", "Directional Acc.", "Calibration", "Latency (ms)", "Signals", "30D Trend", "Status"].map((col) => (
                    <th key={col} className="text-left px-4 py-2.5 text-[8px] uppercase tracking-widest text-text-3 font-semibold whitespace-nowrap">{col}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {MODELS.map((m, idx) => (
                  <tr key={m.name} className={`border-b border-border/40 hover:bg-bg-secondary/20 transition-colors ${m.status === "degraded" ? "bg-warn/2" : ""}`}>
                    <td className="px-4 py-3">
                      <div className="text-[11px] font-semibold text-text-1">{m.name}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[9px] text-text-3 font-mono">{m.type}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] font-mono text-text-2">{m.version}</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[11px] font-mono font-semibold" style={{ color: m.accuracy >= 65 ? "#16C784" : m.accuracy >= 60 ? "#F5A524" : "#EA3943" }}>
                        {m.accuracy.toFixed(1)}%
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-1.5 rounded-full bg-bg-secondary overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${((m.directional - 50) / 30) * 100}%`, background: "#5B8CFF", opacity: 0.7 }} />
                        </div>
                        <span className="text-[10px] font-mono text-text-2">{m.directional.toFixed(1)}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] font-mono font-semibold" style={{ color: m.calibration >= 0.90 ? "#16C784" : m.calibration >= 0.85 ? "#F5A524" : "#EA3943" }}>
                        {m.calibration.toFixed(2)}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] font-mono text-text-2">{m.latency}ms</span>
                    </td>
                    <td className="px-4 py-3">
                      <span className="text-[10px] font-mono text-text-3">{m.signals.toLocaleString()}</span>
                    </td>
                    <td className="px-4 py-3">
                      <TrendIndicator trend={m.trend} delta={m.driftPct} />
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={m.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* ── Directional breakdown ── */}
          <div className="grid grid-cols-2 gap-4">
            {DIRECTION_DATA.map((d) => (
              <div key={d.dir} className="bg-bg-elevated border border-border rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <div className="text-[9px] uppercase tracking-widest font-semibold mb-0.5" style={{ color: d.dir === "LONG" ? "#16C784" : "#EA3943" }}>{d.dir === "LONG" ? "▲" : "▼"} {d.dir} Signal Accuracy</div>
                    <div className="text-[9px] text-text-3 font-mono">n = {d.total.toLocaleString()} signals</div>
                  </div>
                  <div className="text-[24px] font-mono font-semibold" style={{ color: d.dir === "LONG" ? "#16C784" : "#EA3943" }}>{d.correct.toFixed(1)}%</div>
                </div>
                <div className="flex gap-2 items-center mb-2">
                  <div className="flex-1 h-3 rounded-full overflow-hidden bg-bg-secondary flex">
                    <div className="h-full rounded-l-full" style={{ width: `${d.correct}%`, backgroundColor: d.dir === "LONG" ? "#16C784" : "#EA3943", opacity: 0.8 }} />
                  </div>
                </div>
                <div className="flex justify-between text-[9px] font-mono">
                  <span className="text-bull">✓ Correct: {d.correct.toFixed(1)}%</span>
                  <span className="text-bear">✗ Incorrect: {d.incorrect.toFixed(1)}%</span>
                </div>
              </div>
            ))}
          </div>

          {/* ── Drift alerts section ── */}
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex-1 h-px bg-border" />
              <div className="text-[9px] uppercase tracking-widest font-semibold text-text-3 px-2">Recent Model Drift</div>
              <div className="flex-1 h-px bg-border" />
            </div>

            <div className="flex flex-col gap-3">
              {DRIFT_ALERTS.map((alert) => {
                const isWarning = alert.severity === "warning";
                const color = isWarning ? "#F5A524" : "#5B8CFF";
                const bg    = isWarning ? "rgba(245,165,36,0.06)" : "rgba(91,140,255,0.06)";
                const border = isWarning ? "rgba(245,165,36,0.25)" : "rgba(91,140,255,0.25)";
                return (
                  <div key={alert.id} className="rounded-xl border p-4" style={{ background: bg, borderColor: border }}>
                    <div className="flex items-start gap-4">
                      {/* Icon */}
                      <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0" style={{ background: isWarning ? "rgba(245,165,36,0.12)" : "rgba(91,140,255,0.12)", border: `1px solid ${border}` }}>
                        <span className="text-[14px]" style={{ color }}>{isWarning ? "⚠" : "ℹ"}</span>
                      </div>

                      {/* Main content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4 mb-1.5">
                          <div>
                            <div className="flex items-center gap-2 mb-0.5">
                              <span className="text-[11px] font-semibold text-text-1">{alert.model}</span>
                              <span className="text-[8px] px-1.5 py-0.5 rounded font-semibold uppercase tracking-wider" style={{ color, background: isWarning ? "rgba(245,165,36,0.12)" : "rgba(91,140,255,0.12)" }}>
                                {isWarning ? "Drift Warning" : "Scheduled"}
                              </span>
                            </div>
                            <div className="text-[9px] font-mono text-text-3">Detected: {alert.detected} · {alert.days}D window</div>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <div className="text-center">
                              <div className="text-[8px] text-text-3 uppercase tracking-wider mb-0.5">{alert.metric}</div>
                              <div className="flex items-center gap-1.5">
                                <span className="text-[11px] font-mono text-text-2">{alert.from}</span>
                                <span className="text-[9px] text-text-3">→</span>
                                <span className="text-[11px] font-mono font-semibold text-bear">{alert.to}</span>
                                <span className="text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded" style={{ color: "#EA3943", background: "rgba(234,57,67,0.1)" }}>{alert.delta}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] text-text-2 leading-relaxed">{alert.message}</p>
                        <div className="flex items-center gap-3 mt-2.5">
                          <button className="text-[10px] font-medium cursor-pointer px-3 py-1.5 rounded-lg border transition-colors hover:bg-bg-elevated" style={{ color, borderColor: border }}>
                            View Detail
                          </button>
                          <button className="text-[10px] font-medium cursor-pointer px-3 py-1.5 rounded-lg border border-border text-text-3 hover:text-text-2 hover:bg-bg-elevated transition-colors">
                            Trigger Retraining
                          </button>
                          <button className="text-[10px] text-text-3 hover:text-text-2 cursor-pointer transition-colors ml-auto">
                            Dismiss
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Methodology note */}
          <div className="flex items-start gap-3 px-4 py-3 rounded-xl border border-border bg-bg-elevated/40">
            <span className="text-text-3 text-[14px] shrink-0 mt-0.5">⊙</span>
            <div className="text-[10px] text-text-3 leading-relaxed">
              <strong className="text-text-2 font-semibold">Methodology: </strong>
              Directional accuracy measures whether the model correctly predicted the direction of price movement within the signal timeframe. Probability calibration (r²) measures how closely predicted probabilities match actual outcome frequencies. Profit Factor is computed from the signal-following strategy equity. Drift detection uses a CUSUM algorithm with a 30-day rolling window. Performance statistics are computed out-of-sample on the walk-forward test set only.
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
