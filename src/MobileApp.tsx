import { useState } from "react";
import MobileDashboard  from "./pages/mobile/MobileDashboard";
import MobileMarkets    from "./pages/mobile/MobileMarkets";
import MobileSignals    from "./pages/mobile/MobileSignals";
import MobileAIAnalyst  from "./pages/mobile/MobileAIAnalyst";
import MobileWatchlist  from "./pages/mobile/MobileWatchlist";
import MobilePortfolio  from "./pages/mobile/MobilePortfolio";
import MobileAlerts     from "./pages/mobile/MobileAlerts";
import MobileSettings   from "./pages/mobile/MobileSettings";

// ─── Pages available in "More" ────────────────────────────────────────────────

const MORE_PAGES = [
  { id:"watchlist",  label:"Watchlist",    icon:"☆" },
  { id:"portfolio",  label:"Portfolio",    icon:"⬡" },
  { id:"news",       label:"News",         icon:"≡" },
  { id:"calendar",   label:"Calendar",     icon:"◻" },
  { id:"alerts",     label:"Alerts",       icon:"◇" },
  { id:"backtesting",label:"Backtesting",  icon:"↺" },
  { id:"performance",label:"Performance",  icon:"▲" },
  { id:"models",     label:"AI Models",    icon:"◆" },
  { id:"settings",   label:"Settings",     icon:"⊙" },
];

// ─── More bottom sheet ────────────────────────────────────────────────────────

function MoreSheet({ onNavigate, onClose }: { onNavigate: (id: string) => void; onClose: () => void }) {
  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-30 bg-black/50" onClick={onClose} style={{ backdropFilter: "blur(4px)" }} />
      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 z-40 rounded-t-3xl border-t border-border overflow-hidden"
        style={{ background: "rgba(12,18,30,0.98)", backdropFilter: "blur(20px)", paddingBottom: "env(safe-area-inset-bottom)" }}>
        {/* Handle */}
        <div className="flex justify-center pt-3 pb-2">
          <div className="w-10 h-1 rounded-full" style={{ background: "rgba(255,255,255,0.15)" }} />
        </div>
        <div className="px-4 pb-2">
          <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold px-1 mb-3">More</div>
          <div className="grid grid-cols-3 gap-2">
            {MORE_PAGES.map((page) => (
              <button key={page.id} onClick={() => { onNavigate(page.id); onClose(); }}
                className="flex flex-col items-center gap-2 py-3.5 px-2 rounded-2xl border border-border cursor-pointer transition-all active:scale-95"
                style={{ background: "rgba(15,21,32,0.8)" }}>
                <div className="w-10 h-10 rounded-xl flex items-center justify-center text-[16px]"
                  style={{ background: "rgba(91,140,255,0.08)", color: "#5B8CFF" }}>
                  {page.icon}
                </div>
                <span className="text-[10px] font-medium text-text-2">{page.label}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="h-4" />
      </div>
    </>
  );
}

// ─── Bottom navigation ────────────────────────────────────────────────────────

const NAV_TABS = [
  { id:"dashboard", label:"Dashboard", icon:"◈" },
  { id:"markets",   label:"Markets",   icon:"$" },
  { id:"signals",   label:"Signals",   icon:"◆" },
  { id:"ai",        label:"AI",        icon:"✦" },
  { id:"more",      label:"More",      icon:"≡" },
];

function BottomNav({ active, onNavigate }: { active: string; onNavigate: (id: string) => void }) {
  const isMorePage = MORE_PAGES.some((p) => p.id === active);
  return (
    <div className="fixed bottom-0 left-0 right-0 z-20 flex border-t border-border"
      style={{ background: "rgba(10,15,24,0.97)", backdropFilter: "blur(20px)", paddingBottom: "env(safe-area-inset-bottom)" }}>
      {NAV_TABS.map((tab) => {
        const isActive = tab.id === active || (tab.id === "more" && isMorePage);
        return (
          <button key={tab.id} onClick={() => onNavigate(tab.id)}
            className="flex-1 flex flex-col items-center justify-center py-2 gap-0.5 cursor-pointer transition-all"
            style={{ minHeight: 56 }}>
            <div className="flex items-center justify-center w-8 h-8 rounded-xl transition-all"
              style={{ background: isActive ? "rgba(91,140,255,0.12)" : "transparent" }}>
              <span className="text-[14px] leading-none"
                style={{ color: isActive ? "#5B8CFF" : "#4B5A6B" }}>
                {tab.icon}
              </span>
            </div>
            <span className="text-[9px] font-medium" style={{ color: isActive ? "#5B8CFF" : "#4B5A6B" }}>
              {tab.label}
            </span>
          </button>
        );
      })}
    </div>
  );
}

// ─── Page renderer ────────────────────────────────────────────────────────────

const STUB_LABELS: Record<string, string> = {
  news:"Market News", calendar:"Economic Calendar", backtesting:"Backtesting", performance:"Model Performance", models:"AI Models",
};

function StubMobile({ page }: { page: string }) {
  return (
    <div className="flex flex-col items-center justify-center flex-1 gap-3 px-8 text-center" style={{ background: "#080B12" }}>
      <div className="w-14 h-14 rounded-3xl border border-border flex items-center justify-center text-[22px] text-text-3"
        style={{ background: "rgba(15,21,32,0.9)" }}>
        {MORE_PAGES.find((p) => p.id === page)?.icon ?? "⬡"}
      </div>
      <div className="text-[14px] font-semibold text-text-2">{STUB_LABELS[page] ?? page}</div>
      <div className="text-[11px] text-text-3 leading-relaxed">Use the desktop version for the full {STUB_LABELS[page] ?? page} experience — optimized for large screens.</div>
    </div>
  );
}

function renderPage(page: string) {
  switch (page) {
    case "dashboard":  return <MobileDashboard />;
    case "markets":    return <MobileMarkets />;
    case "signals":    return <MobileSignals />;
    case "ai":         return <MobileAIAnalyst />;
    case "watchlist":  return <MobileWatchlist />;
    case "portfolio":  return <MobilePortfolio />;
    case "alerts":     return <MobileAlerts />;
    case "settings":   return <MobileSettings />;
    default:           return <StubMobile page={page} />;
  }
}

// ─── Mobile app root ──────────────────────────────────────────────────────────

export default function MobileApp() {
  const [page,      setPage]      = useState("dashboard");
  const [showMore,  setShowMore]  = useState(false);

  function navigate(id: string) {
    if (id === "more") { setShowMore(true); return; }
    setPage(id);
  }

  return (
    <div className="flex flex-col overflow-hidden"
      style={{ height: "100dvh", background: "#080B12", paddingTop: "env(safe-area-inset-top)" }}>
      {/* Page content — pad bottom for nav */}
      <div className="flex-1 overflow-hidden flex flex-col" style={{ paddingBottom: 56 }}>
        {renderPage(page)}
      </div>

      {/* More sheet */}
      {showMore && (
        <MoreSheet onNavigate={(id) => { setPage(id); }} onClose={() => setShowMore(false)} />
      )}

      {/* Bottom nav */}
      <BottomNav active={page} onNavigate={navigate} />
    </div>
  );
}
