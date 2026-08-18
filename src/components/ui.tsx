/**
 * Aureon AI — Design System Component Library
 *
 *  1. Primitives        Button · IconButton · Input · Search · Select · Textarea · Toggle
 *  2. Badges            Badge · SignalBadge · ConfidenceBadge · RiskBadge · RegimeBadge
 *                       PriceChange · ImpactDot · SentimentTag · AureonScore
 *  3. Navigation        Tabs · SegmentedControl · FilterBar · NavigationItem
 *  4. Layout            Panel · PanelHeader · SectionHeader · Divider
 *  5. Data display      StatCard · KPI · ProbabilityBar
 *  6. Financial cards   MarketCard · PositionCard · AlertCard · WatchlistRow
 *  7. Content cards     NewsCard · EconomicEventCard · AIInsightCard · ForecastCard
 *  8. Chart             ChartContainer · ChartToolbar
 *  9. AI               AIChatMessage · AIPromptInput · AIChip
 * 10. Feedback          Modal · Drawer · BottomSheet · Toast/ToastProvider · Tooltip · Spinner
 * 11. Table             DataTable
 * 12. Utility           EmptyState · Skeleton · SkeletonCard
 */

import React, {
  type ReactNode, type CSSProperties,
  useState, useRef, useEffect, createContext, useContext,
} from "react";
import { createPortal } from "react-dom";

// ─── 1. PRIMITIVES ────────────────────────────────────────────────────────────

/* Button -------------------------------------------------------------------- */

type ButtonVariant = "primary" | "secondary" | "ghost" | "danger" | "outline" | "success";
type ButtonSize    = "xs" | "sm" | "md" | "lg";

const BTN_VARIANT: Record<ButtonVariant, CSSProperties> = {
  primary:   { background: "#5B8CFF", color: "#fff", border: "none" },
  secondary: { background: "rgba(255,255,255,0.06)", color: "#9AA7B8", border: "1px solid rgba(255,255,255,0.08)" },
  ghost:     { background: "transparent", color: "#9AA7B8", border: "none" },
  danger:    { background: "rgba(234,57,67,0.12)", color: "#EA3943", border: "1px solid rgba(234,57,67,0.25)" },
  outline:   { background: "transparent", color: "#5B8CFF", border: "1px solid rgba(91,140,255,0.35)" },
  success:   { background: "rgba(22,199,132,0.12)", color: "#16C784", border: "1px solid rgba(22,199,132,0.25)" },
};

const BTN_SIZE: Record<ButtonSize, string> = {
  xs: "px-2.5 py-1 text-[10px] rounded-lg gap-1",
  sm: "px-3 py-1.5 text-[11px] rounded-lg gap-1.5",
  md: "px-4 py-2 text-[12px] rounded-xl gap-2",
  lg: "px-5 py-2.5 text-[13px] rounded-xl gap-2.5",
};

export function Button({
  children, variant = "primary", size = "md",
  disabled = false, loading = false, icon, iconRight,
  onClick, className = "", style, type = "button", fullWidth = false,
}: {
  children?: ReactNode; variant?: ButtonVariant; size?: ButtonSize;
  disabled?: boolean; loading?: boolean; icon?: ReactNode; iconRight?: ReactNode;
  onClick?: () => void; className?: string; style?: CSSProperties;
  type?: "button" | "submit" | "reset"; fullWidth?: boolean;
}) {
  return (
    <button type={type} onClick={onClick} disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-medium transition-all cursor-pointer select-none
        disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.97]
        ${BTN_SIZE[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      style={{ ...BTN_VARIANT[variant], ...style }}>
      {loading ? <Spinner size={size === "xs" || size === "sm" ? "sm" : "md"} /> : icon}
      {children}
      {!loading && iconRight}
    </button>
  );
}

/* IconButton ---------------------------------------------------------------- */

export function IconButton({
  icon, label, variant = "ghost", size = "md", onClick, disabled, className = "",
}: {
  icon: ReactNode; label: string; variant?: ButtonVariant; size?: ButtonSize;
  onClick?: () => void; disabled?: boolean; className?: string;
}) {
  const dim = { xs: "w-6 h-6", sm: "w-7 h-7", md: "w-8 h-8", lg: "w-10 h-10" }[size];
  return (
    <button onClick={onClick} disabled={disabled} aria-label={label}
      className={`${dim} flex items-center justify-center rounded-lg transition-all cursor-pointer
        disabled:opacity-40 disabled:cursor-not-allowed active:scale-95 ${className}`}
      style={BTN_VARIANT[variant]}>
      {icon}
    </button>
  );
}

/* Toggle -------------------------------------------------------------------- */

export function Toggle({
  on, onChange, label, size = "md",
}: {
  on: boolean; onChange: (v: boolean) => void; label?: string; size?: "sm" | "md";
}) {
  const w = size === "sm" ? 30 : 36, h = size === "sm" ? 16 : 20, d = size === "sm" ? 12 : 16;
  return (
    <label className="inline-flex items-center gap-2 cursor-pointer select-none">
      {label && <span className="text-[12px] text-text-2">{label}</span>}
      <button onClick={() => onChange(!on)} role="switch" aria-checked={on}
        className="relative rounded-full transition-all focus:outline-none shrink-0"
        style={{ width: w, height: h, background: on ? "#5B8CFF" : "rgba(255,255,255,0.1)" }}>
        <div className="absolute rounded-full bg-white shadow transition-all"
          style={{ width: d, height: d, top: (h - d) / 2, left: on ? w - d - (h - d) / 2 : (h - d) / 2 }} />
      </button>
    </label>
  );
}

/* Input --------------------------------------------------------------------- */

export function Input({
  label, hint, error, placeholder, value, onChange,
  type = "text", disabled, prefix, suffix, size = "md", id,
}: {
  label?: string; hint?: string; error?: string; placeholder?: string;
  value?: string; onChange?: (v: string) => void; type?: string;
  disabled?: boolean; prefix?: ReactNode; suffix?: ReactNode;
  size?: "sm" | "md" | "lg"; id?: string;
}) {
  const pad = { sm: "px-2.5 py-1.5 text-[11px]", md: "px-3 py-2 text-[12px]", lg: "px-3.5 py-2.5 text-[13px]" }[size];
  const inputId = id ?? `input-${Math.random().toString(36).slice(2)}`;
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label htmlFor={inputId} className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">
          {label}
        </label>
      )}
      <div className={`flex items-center gap-2 border border-border rounded-lg transition-colors
        bg-bg-secondary focus-within:border-blue/40 ${disabled ? "opacity-50" : ""}`}>
        {prefix && <span className="pl-3 text-text-3 shrink-0">{prefix}</span>}
        <input id={inputId} type={type} value={value} onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder} disabled={disabled}
          className={`flex-1 bg-transparent font-mono text-text-1 outline-none placeholder:text-text-3 ${pad}
            ${prefix ? "pl-0" : ""} ${suffix ? "pr-0" : ""}`} />
        {suffix && <span className="pr-3 text-text-3 shrink-0">{suffix}</span>}
      </div>
      {error && <p className="text-[10px] text-bear">{error}</p>}
      {hint && !error && <p className="text-[10px] text-text-3">{hint}</p>}
    </div>
  );
}

/* Search -------------------------------------------------------------------- */

export function SearchInput({
  value, onChange, placeholder = "Search…", className = "",
}: {
  value: string; onChange: (v: string) => void; placeholder?: string; className?: string;
}) {
  return (
    <div className={`flex items-center gap-2 bg-bg-secondary border border-border rounded-xl px-3 py-2
      focus-within:border-blue/40 transition-colors ${className}`}>
      <span className="text-text-3 text-[12px] shrink-0">⌕</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder}
        className="flex-1 bg-transparent text-[12px] text-text-1 outline-none placeholder:text-text-3" />
      {value && (
        <button onClick={() => onChange("")}
          className="text-text-3 hover:text-text-2 cursor-pointer shrink-0 text-[12px]">×</button>
      )}
    </div>
  );
}

/* Select -------------------------------------------------------------------- */

export function Select({
  label, value, onChange, options, disabled, size = "md",
}: {
  label?: string; value: string; onChange: (v: string) => void;
  options: (string | { label: string; value: string })[]; disabled?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const pad = { sm: "px-2.5 py-1.5 text-[11px]", md: "px-3 py-2 text-[12px]", lg: "px-3.5 py-2.5 text-[13px]" }[size];
  return (
    <div className="flex flex-col gap-1.5">
      {label && <label className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{label}</label>}
      <select value={value} onChange={(e) => onChange(e.target.value)} disabled={disabled}
        className={`w-full bg-bg-secondary border border-border rounded-lg font-mono text-text-1 outline-none
          focus:border-blue/40 transition-colors disabled:opacity-50 cursor-pointer ${pad}`}>
        {options.map((o) =>
          typeof o === "string"
            ? <option key={o} value={o}>{o}</option>
            : <option key={o.value} value={o.value}>{o.label}</option>
        )}
      </select>
    </div>
  );
}

// ─── 2. BADGES ────────────────────────────────────────────────────────────────

/* Generic Badge ------------------------------------------------------------- */

export function Badge({
  children, color = "#9AA7B8", bg, dot = false, className = "",
}: {
  children: ReactNode; color?: string; bg?: string; dot?: boolean; className?: string;
}) {
  return (
    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[9px] font-semibold leading-none ${className}`}
      style={{ color, background: bg ?? `${color}18`, border: `1px solid ${color}30` }}>
      {dot && <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: color }} />}
      {children}
    </span>
  );
}

/* Signal Badge -------------------------------------------------------------- */

type SignalVariant = "strong-long" | "long" | "weak-long" | "neutral" | "weak-short" | "short" | "strong-short" | "none";

const SIG_MAP: Record<SignalVariant, { label: string; icon: string; color: string; bg: string }> = {
  "strong-long":  { label: "Strong Long",  icon: "▲▲", color: "#16C784", bg: "rgba(22,199,132,0.15)"  },
  "long":         { label: "Long",         icon: "▲",  color: "#16C784", bg: "rgba(22,199,132,0.12)"  },
  "weak-long":    { label: "Weak Long",    icon: "△",  color: "#6DDBB4", bg: "rgba(22,199,132,0.08)"  },
  "neutral":      { label: "Neutral",      icon: "—",  color: "#8B98A9", bg: "rgba(139,152,169,0.1)"  },
  "weak-short":   { label: "Weak Short",   icon: "▽",  color: "#F07A82", bg: "rgba(234,57,67,0.08)"   },
  "short":        { label: "Short",        icon: "▼",  color: "#EA3943", bg: "rgba(234,57,67,0.12)"   },
  "strong-short": { label: "Strong Short", icon: "▼▼", color: "#EA3943", bg: "rgba(234,57,67,0.15)"   },
  "none":         { label: "No Signal",    icon: "○",  color: "#3E4E61", bg: "rgba(62,78,97,0.1)"     },
};

export function SignalBadge({
  variant, size = "sm", showLabel = true,
}: {
  variant: SignalVariant | "LONG" | "SHORT" | "NEUTRAL";
  size?: "sm" | "md" | "lg"; showLabel?: boolean;
}) {
  const v: SignalVariant =
    variant === "LONG" ? "long" :
    variant === "SHORT" ? "short" :
    variant === "NEUTRAL" ? "neutral" :
    variant as SignalVariant;
  const cfg = SIG_MAP[v] ?? SIG_MAP["none"];
  const pad = size === "sm" ? "px-2 py-0.5 text-[9px]" : size === "md" ? "px-2.5 py-1 text-[10px]" : "px-3 py-1.5 text-[11px]";
  return (
    <span className={`inline-flex items-center gap-1 rounded-lg font-semibold ${pad}`}
      style={{ color: cfg.color, background: cfg.bg, border: `1px solid ${cfg.color}30` }}>
      <span className="font-mono text-[8px] leading-none">{cfg.icon}</span>
      {showLabel && cfg.label}
    </span>
  );
}

/* Confidence Badge ---------------------------------------------------------- */

export function ConfidenceBadge({ value, size = "sm" }: { value: number; size?: "sm" | "md" }) {
  const level = value >= 80 ? "high" : value >= 60 ? "medium" : "low";
  const cfg = { high: { color:"#16C784", bg:"rgba(22,199,132,0.1)" }, medium: { color:"#F5A524", bg:"rgba(245,165,36,0.1)" }, low: { color:"#EA3943", bg:"rgba(234,57,67,0.1)" } }[level];
  const pad = size === "sm" ? "px-1.5 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]";
  return (
    <span className={`inline-flex items-center gap-1 rounded-md font-semibold font-mono ${pad}`}
      style={{ color: cfg.color, background: cfg.bg }}>
      {value}%
    </span>
  );
}

/* Risk Badge ---------------------------------------------------------------- */

type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "EXTREME" | "low" | "medium" | "high" | "extreme";

export function RiskBadge({ risk, size = "sm" }: { risk: RiskLevel; size?: "sm" | "md" }) {
  const r = risk.toLowerCase() as "low" | "medium" | "high" | "extreme";
  const cfg = { low: { color:"#16C784", bg:"rgba(22,199,132,0.1)", label:"Low" }, medium: { color:"#F5A524", bg:"rgba(245,165,36,0.1)", label:"Medium" }, high: { color:"#EA3943", bg:"rgba(234,57,67,0.1)", label:"High" }, extreme: { color:"#FF4D00", bg:"rgba(255,77,0,0.12)", label:"Extreme" } }[r];
  const pad = size === "sm" ? "px-2 py-0.5 text-[9px]" : "px-2.5 py-1 text-[10px]";
  return <span className={`inline-flex items-center rounded-md font-semibold ${pad}`} style={{ color: cfg.color, background: cfg.bg }}>{cfg.label}</span>;
}

/* Market Regime Badge ------------------------------------------------------- */

export function MarketRegimeBadge({ regime }: { regime: string }) {
  const r = regime.toLowerCase();
  const cfg = r.includes("bull") ? { color:"#16C784", bg:"rgba(22,199,132,0.1)" } : r.includes("bear") ? { color:"#EA3943", bg:"rgba(234,57,67,0.1)" } : r.includes("rang") ? { color:"#F5A524", bg:"rgba(245,165,36,0.1)" } : { color:"#8B98A9", bg:"rgba(139,152,169,0.1)" };
  return (
    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[9px] font-semibold"
      style={{ color: cfg.color, background: cfg.bg }}>
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ background: cfg.color }} />{regime}
    </span>
  );
}

/* Price Change -------------------------------------------------------------- */

export function PriceChange({ pct, value, size = "sm" }: { pct: number; value?: number; size?: "xs" | "sm" | "md" | "lg" }) {
  const color = pct >= 0 ? "#16C784" : "#EA3943";
  const fs = { xs:"text-[9px]", sm:"text-[11px]", md:"text-[13px]", lg:"text-[16px]" }[size];
  return (
    <span className={`inline-flex items-center gap-1 font-mono font-semibold ${fs}`} style={{ color }}>
      {value !== undefined && <span>{value >= 0 ? "+" : "-"}${Math.abs(value).toLocaleString()}</span>}
      <span className="px-1.5 py-0.5 rounded-md text-[9px]" style={{ background: `${color}18` }}>
        {pct >= 0 ? "+" : ""}{pct.toFixed(2)}%
      </span>
    </span>
  );
}

/* Impact Dot ---------------------------------------------------------------- */

export function ImpactDot({ impact }: { impact: "high" | "medium" | "low" }) {
  const color = { high:"#EA3943", medium:"#F5A524", low:"#16C784" }[impact];
  return (
    <span className="inline-flex items-center gap-1 text-[9px] font-semibold capitalize" style={{ color }}>
      <span className="w-2 h-2 rounded-full shrink-0" style={{ background: color }} />{impact}
    </span>
  );
}

/* Sentiment Tag ------------------------------------------------------------- */

export function SentimentTag({ sentiment }: { sentiment: "bullish" | "bearish" | "neutral" }) {
  const cfg = { bullish: { color:"#16C784", bg:"rgba(22,199,132,0.1)", label:"Bullish" }, bearish: { color:"#EA3943", bg:"rgba(234,57,67,0.1)", label:"Bearish" }, neutral: { color:"#8B98A9", bg:"rgba(139,152,169,0.1)", label:"Neutral" } }[sentiment];
  return <span className="inline-flex px-2 py-0.5 rounded-md text-[9px] font-semibold" style={{ color: cfg.color, background: cfg.bg }}>{cfg.label}</span>;
}

/* Aureon Score -------------------------------------------------------------- */

export function AureonScore({ score }: { score: number }) {
  const color = score >= 75 ? "#16C784" : score >= 55 ? "#F5A524" : "#EA3943";
  const r = 18, circ = 2 * Math.PI * r, dash = (score / 100) * circ;
  return (
    <div className="relative w-10 h-10 shrink-0">
      <svg width={40} height={40} style={{ transform: "rotate(-90deg)" }}>
        <circle cx={20} cy={20} r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth={3} />
        <circle cx={20} cy={20} r={r} fill="none" stroke={color} strokeWidth={3}
          strokeDasharray={`${dash} ${circ - dash}`} strokeLinecap="round" />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-[10px] font-mono font-bold" style={{ color }}>{score}</span>
      </div>
    </div>
  );
}

// ─── 3. NAVIGATION ────────────────────────────────────────────────────────────

/* Tabs ---------------------------------------------------------------------- */

export function Tabs({
  tabs, active, onChange, variant = "underline",
}: {
  tabs: (string | { id: string; label: string; count?: number })[];
  active: string; onChange: (t: string) => void;
  variant?: "underline" | "pill";
}) {
  const items = tabs.map((t) => typeof t === "string" ? { id: t, label: t } : t);
  if (variant === "pill") {
    return (
      <div className="flex gap-1 p-1 bg-bg-secondary border border-border rounded-xl">
        {items.map((t) => (
          <button key={t.id} onClick={() => onChange(t.id)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all cursor-pointer"
            style={active === t.id ? { background:"#0D121B", color:"#F5F7FA", boxShadow:"0 0 0 1px rgba(255,255,255,0.08)" } : { color:"#657286" }}>
            {t.label}
            {t.count !== undefined && (
              <span className="text-[8px] font-mono px-1 rounded"
                style={active === t.id ? { background:"rgba(91,140,255,0.2)", color:"#5B8CFF" } : { background:"rgba(255,255,255,0.06)", color:"#657286" }}>
                {t.count}
              </span>
            )}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div className="flex border-b border-border">
      {items.map((t) => (
        <button key={t.id} onClick={() => onChange(t.id)}
          className="flex items-center gap-1.5 px-4 py-2.5 text-[11px] font-medium transition-all cursor-pointer border-b-2 -mb-px"
          style={active === t.id ? { color:"#5B8CFF", borderColor:"#5B8CFF" } : { color:"#657286", borderColor:"transparent" }}>
          {t.label}
          {t.count !== undefined && (
            <span className="text-[8px] font-mono px-1 rounded" style={{ background:"rgba(255,255,255,0.06)", color:"#657286" }}>{t.count}</span>
          )}
        </button>
      ))}
    </div>
  );
}

/* Segmented Control --------------------------------------------------------- */

export function SegmentedControl({ options, value, onChange, size = "md" }: { options: string[]; value: string; onChange: (v: string) => void; size?: "sm" | "md" }) {
  const pad = size === "sm" ? "px-3 py-1 text-[10px]" : "px-4 py-1.5 text-[11px]";
  return (
    <div className="inline-flex p-1 bg-bg-secondary border border-border rounded-xl gap-0.5">
      {options.map((opt) => (
        <button key={opt} onClick={() => onChange(opt)}
          className={`rounded-lg font-medium transition-all cursor-pointer whitespace-nowrap ${pad}`}
          style={value === opt ? { background:"#0D121B", color:"#F5F7FA", boxShadow:"0 0 0 1px rgba(255,255,255,0.08)" } : { color:"#657286" }}>
          {opt}
        </button>
      ))}
    </div>
  );
}

/* Filter Bar ---------------------------------------------------------------- */

export function FilterBar({ filters, active, onChange, multiSelect = false }: {
  filters: (string | { id: string; label: string; icon?: string })[];
  active: string | string[]; onChange: (v: string | string[]) => void; multiSelect?: boolean;
}) {
  const items = filters.map((f) => typeof f === "string" ? { id: f, label: f } : f);
  const activeArr = Array.isArray(active) ? active : [active];
  function toggle(id: string) {
    if (!multiSelect) { onChange(id); return; }
    onChange(activeArr.includes(id) ? activeArr.filter((x) => x !== id) : [...activeArr, id]);
  }
  return (
    <div className="flex gap-1.5 flex-wrap">
      {items.map((f) => {
        const on = activeArr.includes(f.id);
        return (
          <button key={f.id} onClick={() => toggle(f.id)}
            className="flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-medium border transition-all cursor-pointer"
            style={on ? { background:"rgba(91,140,255,0.12)", borderColor:"rgba(91,140,255,0.3)", color:"#5B8CFF" } : { background:"transparent", borderColor:"rgba(255,255,255,0.07)", color:"#8B98A9" }}>
            {f.icon && <span className="text-[9px]">{f.icon}</span>}{f.label}
          </button>
        );
      })}
    </div>
  );
}

/* Navigation Item ----------------------------------------------------------- */

export function NavigationItem({ icon, label, active = false, badge, collapsed = false, onClick }: {
  icon: ReactNode; label: string; active?: boolean; badge?: string | number; collapsed?: boolean; onClick?: () => void;
}) {
  return (
    <button onClick={onClick} title={collapsed ? label : undefined}
      className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all cursor-pointer group relative border"
      style={active ? { background:"rgba(91,140,255,0.08)", color:"#7BA3FF", borderColor:"rgba(91,140,255,0.2)" } : { borderColor:"transparent", color:"#9AA7B8" }}>
      <span className="shrink-0 w-5 text-center text-[14px]" style={{ color: active ? "#7BA3FF" : "#657286" }}>{icon}</span>
      {!collapsed && <span className="text-[13px] font-medium truncate flex-1">{label}</span>}
      {!collapsed && badge !== undefined && (
        <span className="text-[9px] px-1.5 py-0.5 rounded-full font-mono font-semibold shrink-0" style={{ background:"rgba(91,140,255,0.2)", color:"#7BA3FF" }}>{badge}</span>
      )}
      {collapsed && badge !== undefined && (
        <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 rounded-full text-[8px] font-mono font-bold flex items-center justify-center" style={{ background:"#5B8CFF", color:"#fff" }}>{badge}</span>
      )}
    </button>
  );
}

// ─── 4. LAYOUT ────────────────────────────────────────────────────────────────

export function Panel({ children, className = "", style, padding = true }: { children: ReactNode; className?: string; style?: CSSProperties; padding?: boolean }) {
  return (
    <div className={`bg-bg-elevated border border-border rounded-xl overflow-hidden ${className}`} style={style}>
      {padding ? <div className="p-5">{children}</div> : children}
    </div>
  );
}

export function PanelHeader({ children, className = "", actions }: { children: ReactNode; className?: string; actions?: ReactNode }) {
  return (
    <div className={`px-5 py-3.5 border-b border-border flex items-center justify-between gap-4 ${className}`}>
      <div className="flex-1 min-w-0">{children}</div>
      {actions && <div className="flex items-center gap-2 shrink-0">{actions}</div>}
    </div>
  );
}

export function SectionHeader({ title, sub, children, className = "" }: { title: string; sub?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={`flex items-start justify-between gap-4 mb-4 ${className}`}>
      <div>
        <h2 className="text-[13px] font-semibold text-text-1">{title}</h2>
        {sub && <p className="text-[10px] text-text-3 mt-0.5">{sub}</p>}
      </div>
      {children && <div className="flex items-center gap-2 shrink-0">{children}</div>}
    </div>
  );
}

export function Divider({ vertical = false, label }: { vertical?: boolean; label?: string }) {
  if (vertical) return <div className="w-px self-stretch bg-border" />;
  if (label) return (
    <div className="flex items-center gap-3">
      <div className="flex-1 h-px bg-border" />
      <span className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{label}</span>
      <div className="flex-1 h-px bg-border" />
    </div>
  );
  return <div className="h-px bg-border" />;
}

// ─── 5. DATA DISPLAY ──────────────────────────────────────────────────────────

export function StatCard({ label, value, sub, trend, icon, className = "" }: { label: string; value: ReactNode; sub?: string; trend?: "up" | "down" | "neutral"; icon?: ReactNode; className?: string }) {
  const trendColor = trend === "up" ? "#16C784" : trend === "down" ? "#EA3943" : "#8B98A9";
  return (
    <div className={`bg-bg-elevated border border-border rounded-xl p-4 flex flex-col gap-1.5 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{label}</span>
        {icon && <span className="text-text-3 text-[12px]">{icon}</span>}
      </div>
      <div className="text-[22px] font-mono font-semibold leading-none text-text-1">{value}</div>
      {sub && <div className="text-[10px] font-mono" style={{ color: trend ? trendColor : "#657286" }}>{sub}</div>}
    </div>
  );
}

export function KPI({ label, value, change, sub, size = "md" }: { label: string; value: string; change?: number; sub?: string; size?: "sm" | "md" | "lg" }) {
  const vfs = { sm:"text-[20px]", md:"text-[28px]", lg:"text-[36px]" }[size];
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">{label}</span>
      <span className={`font-mono font-bold text-text-1 leading-none ${vfs}`}>{value}</span>
      <div className="flex items-center gap-2">
        {change !== undefined && <PriceChange pct={change} size="xs" />}
        {sub && <span className="text-[9px] text-text-3">{sub}</span>}
      </div>
    </div>
  );
}

export function ProbabilityBar({ value, direction = "LONG", label, showValue = true }: { value: number; direction?: "LONG" | "SHORT" | "NEUTRAL"; label?: string; showValue?: boolean }) {
  const color = direction === "LONG" ? "#16C784" : direction === "SHORT" ? "#EA3943" : "#8B98A9";
  return (
    <div className="flex flex-col gap-1">
      {label && (
        <div className="flex justify-between text-[8px] uppercase tracking-widest text-text-3 font-semibold">
          <span>{label}</span>
          {showValue && <span style={{ color }} className="font-mono">{value}%</span>}
        </div>
      )}
      <div className="h-1.5 rounded-full overflow-hidden" style={{ background:"rgba(255,255,255,0.07)" }}>
        <div className="h-full rounded-full transition-all" style={{ width:`${value}%`, background:color }} />
      </div>
    </div>
  );
}

// ─── 6. FINANCIAL CARDS ───────────────────────────────────────────────────────

export function MarketCard({ symbol, name, price, pct, signal, score, onClick }: {
  symbol: string; name?: string; price: string; pct: number;
  signal?: "LONG" | "SHORT" | "NEUTRAL"; score?: number; onClick?: () => void;
}) {
  return (
    <button onClick={onClick}
      className="flex flex-col gap-2 p-3.5 bg-bg-elevated border border-border rounded-xl text-left transition-all cursor-pointer hover:border-border-strong"
      style={{ minWidth: 140 }}>
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[12px] font-mono font-semibold text-text-1">{symbol}</div>
          {name && <div className="text-[9px] text-text-3 truncate mt-0.5">{name}</div>}
        </div>
        {signal && <SignalBadge variant={signal} size="sm" showLabel={false} />}
      </div>
      <div className="text-[16px] font-mono font-bold text-text-1 leading-none">{price}</div>
      <div className="flex items-center justify-between">
        <PriceChange pct={pct} size="xs" />
        {score !== undefined && <span className="text-[9px] font-mono text-text-3">{score}</span>}
      </div>
    </button>
  );
}

export function PositionCard({ asset, side, qty, entry, current, pl, plPct, weight, risk }: {
  asset: string; side: "LONG" | "SHORT"; qty: string; entry: string; current: string;
  pl: string; plPct: number; weight: number; risk: RiskLevel;
}) {
  const up = plPct >= 0;
  return (
    <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden">
      <div className="px-4 py-3 flex items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[13px] font-mono font-semibold text-text-1">{asset}</span>
            <SignalBadge variant={side} size="sm" />
          </div>
          <div className="text-[9px] text-text-3">{qty}</div>
        </div>
        <div className="text-right">
          <div className="text-[13px] font-mono font-semibold text-text-1">{current}</div>
          <div className="text-[10px] font-mono" style={{ color: up ? "#16C784" : "#EA3943" }}>
            {pl} ({plPct > 0 ? "+" : ""}{plPct.toFixed(2)}%)
          </div>
        </div>
      </div>
      <div className="flex border-t border-border/40 text-[9px] font-mono">
        {[["Entry", entry], ["Weight", `${weight}%`]].map(([lbl, val]) => (
          <React.Fragment key={lbl}>
            <div className="flex-1 px-4 py-2"><div className="text-text-3 mb-0.5">{lbl}</div><div className="text-text-2">{val}</div></div>
            <div className="w-px bg-border/40" />
          </React.Fragment>
        ))}
        <div className="flex-1 px-4 py-2"><div className="text-text-3 mb-0.5">Risk</div><RiskBadge risk={risk} size="sm" /></div>
      </div>
    </div>
  );
}

export function AlertCard({ name, category, asset, condition, status, lastTriggered, onToggle, onDelete }: {
  name: string; category: string; asset: string; condition: string;
  status: "active" | "paused" | "triggered"; lastTriggered?: string | null;
  onToggle?: () => void; onDelete?: () => void;
}) {
  const s = { active: { color:"#16C784", bg:"rgba(22,199,132,0.1)", label:"Active" }, paused: { color:"#8B98A9", bg:"rgba(139,152,169,0.1)", label:"Paused" }, triggered: { color:"#F5A524", bg:"rgba(245,165,36,0.1)", label:"Triggered" } }[status];
  return (
    <div className="flex items-center gap-3 px-4 py-3.5 bg-bg-elevated border border-border rounded-xl hover:border-border-strong transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span className="text-[12px] font-medium text-text-1">{name}</span>
          <span className="text-[9px] font-semibold px-1.5 py-0.5 rounded-md" style={{ color:s.color, background:s.bg }}>{s.label}</span>
        </div>
        <div className="flex items-center gap-2 text-[9px] text-text-3">
          <span className="font-mono text-blue">{asset}</span>
          <span>·</span>
          <span className="font-mono bg-bg-secondary border border-border px-1.5 py-0.5 rounded">{condition}</span>
          <span>·</span>
          <span style={{ color: lastTriggered ? "#F5A524" : "#657286" }}>{lastTriggered ?? "Never"}</span>
        </div>
      </div>
      <div className="flex gap-1.5 shrink-0">
        {onToggle && <Button variant="ghost" size="xs" onClick={onToggle}>{status === "active" ? "Pause" : "Resume"}</Button>}
        {onDelete && <IconButton icon="×" label="Delete" variant="ghost" size="sm" onClick={onDelete} />}
      </div>
    </div>
  );
}

export function WatchlistRow({ symbol, name, price, pct, signal, prob, score, onClick }: {
  symbol: string; name: string; price: string; pct: number;
  signal: "LONG" | "SHORT" | "NEUTRAL"; prob: number; score: number; onClick?: () => void;
}) {
  return (
    <button onClick={onClick}
      className="w-full flex items-center gap-4 px-4 py-3 border-b border-border/40 last:border-0 hover:bg-bg-secondary/30 transition-colors cursor-pointer text-left">
      <div className="flex-1 min-w-0">
        <div className="text-[12px] font-mono font-semibold text-text-1">{symbol}</div>
        <div className="text-[9px] text-text-3 truncate">{name}</div>
      </div>
      <div className="text-right shrink-0">
        <div className="text-[12px] font-mono font-semibold text-text-1">{price}</div>
        <PriceChange pct={pct} size="xs" />
      </div>
      <SignalBadge variant={signal} size="sm" showLabel={false} />
      <div className="text-[10px] font-mono font-semibold w-10 text-right"
        style={{ color: signal === "LONG" ? "#16C784" : signal === "SHORT" ? "#EA3943" : "#8B98A9" }}>
        {prob}%
      </div>
      <AureonScore score={score} />
    </button>
  );
}

// ─── 7. CONTENT CARDS ─────────────────────────────────────────────────────────

export function NewsCard({ source, age, headline, summary, sentiment, impact, onClick }: {
  source: string; age: string; headline: string; summary?: string;
  sentiment: "bullish" | "bearish" | "neutral"; impact?: "high" | "medium" | "low"; onClick?: () => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="bg-bg-elevated border border-border rounded-xl p-4 hover:border-border-strong transition-colors">
      <div className="flex items-start justify-between gap-3 mb-2">
        <div className="flex items-center gap-2 text-[9px] text-text-3">
          <span className="font-semibold uppercase tracking-wide text-text-2">{source}</span>
          <span>·</span><span>{age}</span>
        </div>
        <div className="flex gap-1.5 shrink-0">
          {impact && <ImpactDot impact={impact} />}
          <SentimentTag sentiment={sentiment} />
        </div>
      </div>
      <p className="text-[12px] text-text-1 leading-relaxed mb-1 cursor-pointer" onClick={() => setExpanded(!expanded)}>{headline}</p>
      {expanded && summary && <p className="text-[10px] text-text-3 leading-relaxed mt-2 pt-2 border-t border-border/40">{summary}</p>}
      {summary && (
        <button onClick={() => setExpanded(!expanded)} className="text-[9px] text-blue hover:text-blue-bright cursor-pointer mt-1">
          {expanded ? "Show less" : "AI Summary ↓"}
        </button>
      )}
    </div>
  );
}

export function EconomicEventCard({ time, name, country, impact, forecast, previous, actual }: {
  time: string; name: string; country: string; impact: "high" | "medium" | "low";
  forecast?: string; previous?: string; actual?: string;
}) {
  return (
    <div className="flex items-center gap-3 px-4 py-3 border-b border-border/40 last:border-0">
      <div className="text-[9px] font-mono text-text-3 w-12 shrink-0">{time}</div>
      <ImpactDot impact={impact} />
      <div className="flex-1 min-w-0">
        <div className="text-[11px] font-medium text-text-1 truncate">{name}</div>
        <div className="text-[9px] text-text-3">{country}</div>
      </div>
      {forecast && <div className="text-right text-[9px] text-text-3 shrink-0">Exp: <span className="text-text-2 font-mono">{forecast}</span></div>}
      {actual && <span className="text-[10px] font-mono font-semibold shrink-0" style={{ color: actual !== forecast ? "#F5A524" : "#8B98A9" }}>{actual}</span>}
    </div>
  );
}

export function AIInsightCard({ title, content, confidence, model, timestamp, actions }: {
  title?: string; content: string; confidence?: number; model?: string; timestamp?: string; actions?: ReactNode;
}) {
  return (
    <div className="rounded-xl border overflow-hidden" style={{ background:"rgba(91,140,255,0.04)", borderColor:"rgba(91,140,255,0.15)" }}>
      <div className="px-4 py-3 border-b flex items-center gap-2.5" style={{ borderColor:"rgba(91,140,255,0.12)" }}>
        <span className="text-[10px] text-blue">✦</span>
        <span className="text-[11px] font-semibold text-text-1">{title ?? "Aureon AI Insight"}</span>
        {model && <span className="ml-auto text-[8px] font-mono text-text-3 px-1.5 py-0.5 rounded border border-border bg-bg-secondary">{model}</span>}
        {confidence !== undefined && <ConfidenceBadge value={confidence} />}
      </div>
      <div className="px-4 py-3">
        <p className="text-[11px] text-text-2 leading-relaxed">{content}</p>
        {(actions || timestamp) && (
          <div className="flex items-center justify-between mt-3 pt-2 border-t border-border/30">
            <div className="flex gap-2">{actions}</div>
            {timestamp && <span className="text-[8px] text-text-3 font-mono">{timestamp}</span>}
          </div>
        )}
        <div className="mt-2 text-[8px] text-text-3 italic">AI output is analytical — not financial advice.</div>
      </div>
    </div>
  );
}

export function ForecastCard({ asset, direction, probability, confidence, target, stop, timeframe, model, regime }: {
  asset: string; direction: "LONG" | "SHORT"; probability: number; confidence: number;
  target?: string; stop?: string; timeframe: string; model?: string; regime?: string;
}) {
  return (
    <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden hover:border-border-strong transition-colors">
      <div className="px-4 py-3 border-b border-border flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 mb-0.5">
            <span className="text-[13px] font-mono font-semibold text-text-1">{asset}</span>
            <span className="text-[9px] font-mono text-text-3 border border-border px-1.5 py-0.5 rounded">{timeframe}</span>
          </div>
          {regime && <MarketRegimeBadge regime={regime} />}
        </div>
        <SignalBadge variant={direction} size="md" />
      </div>
      <div className="px-4 py-3 grid grid-cols-2 gap-3">
        <ProbabilityBar value={probability} direction={direction} label="Probability" />
        <ProbabilityBar value={confidence} direction="NEUTRAL" label="Confidence" />
        {target && <div className="text-[9px]"><div className="text-text-3 mb-0.5">Target</div><div className="font-mono font-semibold text-bull">{target}</div></div>}
        {stop && <div className="text-[9px]"><div className="text-text-3 mb-0.5">Stop Loss</div><div className="font-mono font-semibold text-bear">{stop}</div></div>}
      </div>
      {model && <div className="px-4 pb-3 text-[9px] font-mono text-text-3">{model}</div>}
    </div>
  );
}

// ─── 8. CHART COMPONENTS ──────────────────────────────────────────────────────

export function ChartContainer({ title, sub, toolbar, children, height = 240, className = "" }: {
  title?: string; sub?: string; toolbar?: ReactNode; children: ReactNode; height?: number; className?: string;
}) {
  return (
    <div className={`bg-bg-elevated border border-border rounded-xl overflow-hidden ${className}`}>
      {(title || toolbar) && (
        <div className="px-4 py-3 border-b border-border flex items-center justify-between gap-4">
          {title && <div><div className="text-[12px] font-semibold text-text-1">{title}</div>{sub && <div className="text-[9px] text-text-3 mt-0.5">{sub}</div>}</div>}
          {toolbar}
        </div>
      )}
      <div style={{ height }}>{children}</div>
    </div>
  );
}

type ChartPeriod = "1m" | "5m" | "15m" | "1H" | "4H" | "1D" | "1W" | "1M" | "3M" | "6M" | "1Y" | "All";

export function ChartToolbar({ periods, activePeriod, onPeriod, types, activeType, onType, extra }: {
  periods?: ChartPeriod[]; activePeriod?: ChartPeriod; onPeriod?: (p: ChartPeriod) => void;
  types?: string[]; activeType?: string; onType?: (t: string) => void; extra?: ReactNode;
}) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {types && onType && (
        <div className="flex gap-0.5 p-0.5 bg-bg-secondary border border-border rounded-lg">
          {types.map((t) => (
            <button key={t} onClick={() => onType(t)} className="px-2 py-1 rounded-md text-[9px] font-mono font-medium cursor-pointer transition-all"
              style={activeType === t ? { background:"#5B8CFF", color:"#fff" } : { color:"#657286" }}>{t}</button>
          ))}
        </div>
      )}
      {periods && onPeriod && (
        <div className="flex gap-0.5 p-0.5 bg-bg-secondary border border-border rounded-lg">
          {periods.map((p) => (
            <button key={p} onClick={() => onPeriod(p)} className="px-2 py-1 rounded-md text-[10px] font-mono font-medium cursor-pointer transition-all"
              style={activePeriod === p ? { background:"#5B8CFF", color:"#fff" } : { color:"#657286" }}>{p}</button>
          ))}
        </div>
      )}
      {extra}
    </div>
  );
}

// ─── 9. AI COMPONENTS ─────────────────────────────────────────────────────────

export function AIChatMessage({ role, content, timestamp }: { role: "user" | "ai"; content: string; timestamp?: string }) {
  const isUser = role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div style={{ maxWidth:"82%" }}>
        {!isUser && (
          <div className="flex items-center gap-1.5 mb-1.5">
            <div className="w-5 h-5 rounded-md flex items-center justify-center text-[8px]"
              style={{ background:"linear-gradient(135deg,rgba(91,140,255,0.3),rgba(168,85,247,0.3))", color:"#A78BFA" }}>✦</div>
            <span className="text-[8px] text-text-3 font-semibold uppercase tracking-wide">Aureon AI</span>
          </div>
        )}
        <div className="px-4 py-3 rounded-2xl text-[12px] leading-relaxed"
          style={isUser
            ? { background:"rgba(91,140,255,0.15)", color:"#F5F7FA", borderBottomRightRadius:6, border:"1px solid rgba(91,140,255,0.2)" }
            : { background:"#151D29", color:"#C5D0DE", borderBottomLeftRadius:6, border:"1px solid rgba(255,255,255,0.07)" }}>
          {content}
        </div>
        {timestamp && <div className={`text-[8px] text-text-3 mt-1 ${isUser ? "text-right" : ""}`}>{timestamp}</div>}
      </div>
    </div>
  );
}

export function AIPromptInput({ value, onChange, onSend, loading, placeholder = "Ask Aureon anything…" }: {
  value: string; onChange: (v: string) => void; onSend: () => void; loading?: boolean; placeholder?: string;
}) {
  return (
    <div className="flex gap-2 items-center px-4 py-3 border-t border-border">
      <div className="flex-1 flex items-center gap-2 bg-bg-secondary border border-border rounded-xl px-3 py-2.5 focus-within:border-blue/40 transition-colors">
        <input value={value} onChange={(e) => onChange(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); onSend(); } }}
          placeholder={placeholder} disabled={loading}
          className="flex-1 bg-transparent text-[12px] text-text-1 outline-none placeholder:text-text-3" />
      </div>
      <button onClick={onSend} disabled={!value.trim() || loading}
        className="w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer transition-all shrink-0 disabled:opacity-40"
        style={{ background:"#5B8CFF", color:"white" }}>
        {loading ? <Spinner size="sm" color="#fff" /> : <span className="text-[14px]">↑</span>}
      </button>
    </div>
  );
}

export function AIChip({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button onClick={onClick}
      className="px-3 py-1.5 rounded-full text-[10px] font-medium border whitespace-nowrap cursor-pointer transition-all active:scale-95"
      style={{ background:"rgba(255,255,255,0.03)", borderColor:"rgba(255,255,255,0.09)", color:"#8B98A9" }}>
      {label}
    </button>
  );
}

// ─── 10. FEEDBACK ─────────────────────────────────────────────────────────────

export function Spinner({ size = "md", color = "#5B8CFF" }: { size?: "sm" | "md" | "lg"; color?: string }) {
  const dim = { sm:12, md:16, lg:24 }[size];
  const sw  = { sm:1.5, md:2, lg:2.5 }[size];
  return (
    <svg width={dim} height={dim} viewBox="0 0 24 24" className="animate-spin shrink-0">
      <circle cx={12} cy={12} r={10} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth={sw * 1.5} />
      <circle cx={12} cy={12} r={10} fill="none" stroke={color} strokeWidth={sw * 1.5}
        strokeDasharray={28} strokeDashoffset={8} strokeLinecap="round" />
    </svg>
  );
}

export function Modal({ open, onClose, title, children, size = "md", footer }: {
  open: boolean; onClose: () => void; title?: string; children: ReactNode;
  size?: "sm" | "md" | "lg" | "xl"; footer?: ReactNode;
}) {
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);
  if (!open) return null;
  const w = { sm:400, md:520, lg:680, xl:840 }[size];
  return createPortal(
    <>
      <div className="fixed inset-0 z-50 bg-black/60" style={{ backdropFilter:"blur(4px)" }} onClick={onClose} />
      <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 rounded-2xl border border-border shadow-xl overflow-hidden animate-slide-up"
        style={{ width:w, maxWidth:"calc(100vw - 32px)", maxHeight:"90vh", background:"#151D29" }}>
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <h2 className="text-[14px] font-semibold text-text-1">{title}</h2>
            <button onClick={onClose} className="w-7 h-7 rounded-md flex items-center justify-center text-text-3 hover:text-text-1 hover:bg-bg-secondary transition-all cursor-pointer text-[16px]">×</button>
          </div>
        )}
        <div className="overflow-y-auto" style={{ maxHeight:title ? "calc(90vh - 60px)" : "90vh" }}>{children}</div>
        {footer && <div className="px-5 py-4 border-t border-border">{footer}</div>}
      </div>
    </>,
    document.body
  );
}

export function Drawer({ open, onClose, title, children, side = "right", width = 400 }: {
  open: boolean; onClose: () => void; title?: string; children: ReactNode; side?: "left" | "right"; width?: number;
}) {
  if (!open) return null;
  const edge = side === "right" ? { right:0, top:0, bottom:0 } : { left:0, top:0, bottom:0 };
  const border = side === "right" ? { borderLeft:"1px solid #202A38" } : { borderRight:"1px solid #202A38" };
  return createPortal(
    <>
      <div className="fixed inset-0 z-50 bg-black/50" onClick={onClose} style={{ backdropFilter:"blur(2px)" }} />
      <div className="fixed z-50 flex flex-col overflow-hidden shadow-xl" style={{ ...edge, ...border, width, background:"#0D121B" }}>
        {title && (
          <div className="flex items-center justify-between px-5 py-4 border-b border-border shrink-0">
            <h2 className="text-[14px] font-semibold text-text-1">{title}</h2>
            <button onClick={onClose} className="w-7 h-7 rounded-md flex items-center justify-center text-text-3 hover:text-text-1 cursor-pointer text-[16px]">×</button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto">{children}</div>
      </div>
    </>,
    document.body
  );
}

export function BottomSheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  if (!open) return null;
  return createPortal(
    <>
      <div className="fixed inset-0 z-50 bg-black/60" style={{ backdropFilter:"blur(4px)" }} onClick={onClose} />
      <div className="fixed bottom-0 left-0 right-0 z-50 rounded-t-3xl border-t border-border overflow-hidden animate-sheet-up"
        style={{ background:"rgba(12,18,30,0.98)", paddingBottom:"env(safe-area-inset-bottom)" }}>
        <div className="flex justify-center pt-3 pb-1">
          <div className="w-10 h-1 rounded-full" style={{ background:"rgba(255,255,255,0.15)" }} />
        </div>
        {title && <div className="px-5 py-3 border-b border-border"><h2 className="text-[14px] font-semibold text-text-1">{title}</h2></div>}
        <div className="overflow-y-auto" style={{ maxHeight:"80vh" }}>{children}</div>
      </div>
    </>,
    document.body
  );
}

/* Toast / ToastProvider ----------------------------------------------------- */

type ToastType = "success" | "error" | "warning" | "info";
interface ToastItem { id: number; msg: string; type: ToastType; }

const ToastCtx = createContext<(msg: string, type?: ToastType) => void>(() => {});
export function useToast() { return useContext(ToastCtx); }

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  function push(msg: string, type: ToastType = "success") {
    const id = Date.now();
    setToasts((p) => [...p, { id, msg, type }]);
    setTimeout(() => setToasts((p) => p.filter((t) => t.id !== id)), 2500);
  }
  const cfg: Record<ToastType, { color: string; icon: string }> = {
    success: { color:"#16C784", icon:"✓" },
    error:   { color:"#EA3943", icon:"✕" },
    warning: { color:"#F5A524", icon:"⚠" },
    info:    { color:"#5B8CFF", icon:"●" },
  };
  return (
    <ToastCtx.Provider value={push}>
      {children}
      {toasts.length > 0 && createPortal(
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] flex flex-col items-center gap-2 pointer-events-none">
          {toasts.map((t) => (
            <div key={t.id} className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-border shadow-xl text-[11px] text-text-1 font-medium animate-slide-up"
              style={{ background:"#151D29", minWidth:200 }}>
              <span style={{ color:cfg[t.type].color }}>{cfg[t.type].icon}</span>{t.msg}
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastCtx.Provider>
  );
}

/* Tooltip ------------------------------------------------------------------- */

export function Tooltip({ children, content, side = "top", delay = 400 }: {
  children: ReactNode; content: string; side?: "top" | "bottom" | "left" | "right"; delay?: number;
}) {
  const [show, setShow] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  function enter() { timer.current = setTimeout(() => setShow(true), delay); }
  function leave() { clearTimeout(timer.current); setShow(false); }
  const pos: Record<string, CSSProperties> = {
    top:    { bottom:"calc(100% + 6px)", left:"50%", transform:"translateX(-50%)" },
    bottom: { top:"calc(100% + 6px)",    left:"50%", transform:"translateX(-50%)" },
    left:   { right:"calc(100% + 6px)",  top:"50%",  transform:"translateY(-50%)" },
    right:  { left:"calc(100% + 6px)",   top:"50%",  transform:"translateY(-50%)" },
  };
  return (
    <div className="relative inline-flex" onMouseEnter={enter} onMouseLeave={leave}>
      {children}
      {show && content && (
        <div className="absolute z-50 px-2.5 py-1.5 rounded-lg text-[10px] font-medium text-text-1 shadow-xl whitespace-nowrap pointer-events-none animate-fade-in"
          style={{ background:"#1A2535", border:"1px solid rgba(255,255,255,0.1)", ...pos[side] }}>
          {content}
        </div>
      )}
    </div>
  );
}

// ─── 11. DATA TABLE ───────────────────────────────────────────────────────────

interface ColDef<T> { key: string; header: string; width?: string; render: (row: T, i: number) => ReactNode; sortable?: boolean; }

export function DataTable<T extends Record<string, unknown>>({ columns, rows, onRowClick, keyField = "id", emptyState }: {
  columns: ColDef<T>[]; rows: T[]; onRowClick?: (row: T) => void; keyField?: string; emptyState?: ReactNode;
}) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  function toggleSort(key: string) {
    if (sortKey === key) setSortDir((d) => d === "asc" ? "desc" : "asc");
    else { setSortKey(key); setSortDir("asc"); }
  }
  const sorted = sortKey ? [...rows].sort((a, b) => {
    const cmp = String(a[sortKey]).localeCompare(String(b[sortKey]), undefined, { numeric: true });
    return sortDir === "asc" ? cmp : -cmp;
  }) : rows;
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b border-border">
            {columns.map((col) => (
              <th key={col.key}
                className={`text-left px-4 py-2.5 text-[8px] uppercase tracking-widest text-text-3 font-semibold whitespace-nowrap ${col.sortable ? "cursor-pointer hover:text-text-2" : ""}`}
                style={col.width ? { width:col.width } : {}}
                onClick={() => col.sortable && toggleSort(col.key)}>
                {col.header}{col.sortable && sortKey === col.key && <span className="ml-1">{sortDir === "asc" ? "↑" : "↓"}</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0
            ? <tr><td colSpan={columns.length}>{emptyState}</td></tr>
            : sorted.map((row, i) => (
                <tr key={String(row[keyField] ?? i)}
                  className={`border-b border-border/40 transition-colors ${onRowClick ? "cursor-pointer hover:bg-bg-secondary/20" : ""}`}
                  onClick={() => onRowClick?.(row)}>
                  {columns.map((col) => <td key={col.key} className="px-4 py-3">{col.render(row, i)}</td>)}
                </tr>
              ))
          }
        </tbody>
      </table>
    </div>
  );
}

// ─── 12. UTILITY ──────────────────────────────────────────────────────────────

export function EmptyState({ icon = "◇", title, description, action }: {
  icon?: string; title: string; description?: string; action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center py-16 gap-4 px-8 text-center">
      <div className="w-14 h-14 rounded-2xl border border-border bg-bg-elevated flex items-center justify-center text-[24px] text-text-3">{icon}</div>
      <div>
        <div className="text-[13px] font-semibold text-text-2 mb-1">{title}</div>
        {description && <div className="text-[11px] text-text-3 leading-relaxed max-w-xs">{description}</div>}
      </div>
      {action}
    </div>
  );
}

export function Skeleton({ width, height = 14, rounded = "md", className = "" }: {
  width?: string | number; height?: number; rounded?: "sm" | "md" | "lg" | "full"; className?: string;
}) {
  const r = { sm:"rounded", md:"rounded-lg", lg:"rounded-xl", full:"rounded-full" }[rounded];
  return <div className={`skeleton ${r} ${className}`} style={{ width: width ?? "100%", height }} />;
}

export function SkeletonCard({ rows = 3 }: { rows?: number }) {
  return (
    <div className="bg-bg-elevated border border-border rounded-xl p-4 flex flex-col gap-3">
      <Skeleton height={12} width="60%" />
      <Skeleton height={20} width="40%" />
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} height={10} width={`${70 - i * 15}%`} />)}
    </div>
  );
}
