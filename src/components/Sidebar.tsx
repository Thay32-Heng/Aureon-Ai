import type { ReactNode } from "react";

type NavItem = {
  id: string;
  label: string;
  icon: string;
  badge?: string;
};

const navItems: NavItem[] = [
  { id: "landing", label: "Home", icon: "⌂" },
  { id: "dashboard", label: "Dashboard", icon: "⬡" },
  { id: "markets", label: "Markets", icon: "◈" },
  { id: "signals", label: "Signals", icon: "◆", badge: "7" },
  { id: "ai-analyst", label: "AI Analyst", icon: "✦" },
  { id: "news", label: "News", icon: "≡", badge: "12" },
  { id: "calendar", label: "Economic Calendar", icon: "◻" },
  { id: "watchlist", label: "Watchlist", icon: "☆" },
  { id: "backtesting", label: "Backtesting", icon: "↺" },
  { id: "performance", label: "Performance", icon: "▲" },
  { id: "portfolio", label: "Portfolio", icon: "⬡" },
  { id: "alerts", label: "Alerts", icon: "◇", badge: "3" },
  { id: "models", label: "Models", icon: "⬡" },
  { id: "settings", label: "Settings", icon: "⊙" },
  { id: "design-system", label: "Design System", icon: "◉" },
];

interface SidebarProps {
  active: string;
  onNavigate: (id: string) => void;
  collapsed: boolean;
  onToggle: () => void;
}

function NavLink({ item, isActive, collapsed, onClick }: { item: NavItem; isActive: boolean; collapsed: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      title={collapsed ? item.label : undefined}
      className={`
        w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left transition-all duration-150 cursor-pointer group relative
        ${isActive
          ? "bg-blue/10 text-blue-bright border border-blue/20"
          : "text-text-2 hover:text-text-1 hover:bg-bg-elevated border border-transparent"
        }
      `}
    >
      <span className={`text-base shrink-0 w-5 text-center ${isActive ? "text-blue-bright" : "text-text-3 group-hover:text-text-2"}`}>
        {item.icon}
      </span>
      {!collapsed && (
        <span className="text-[13px] font-medium truncate flex-1">{item.label}</span>
      )}
      {!collapsed && item.badge && (
        <span className="text-[9px] bg-blue/20 text-blue-bright px-1.5 py-0.5 rounded-full font-mono font-semibold shrink-0">
          {item.badge}
        </span>
      )}
      {collapsed && item.badge && (
        <span className="absolute top-0.5 right-0.5 w-3.5 h-3.5 bg-blue rounded-full text-[8px] font-mono font-bold text-white flex items-center justify-center">
          {item.badge}
        </span>
      )}
    </button>
  );
}

export default function Sidebar({ active, onNavigate, collapsed, onToggle }: SidebarProps) {
  return (
    <aside
      className="flex flex-col shrink-0 bg-bg-primary border-r border-border transition-all duration-200 overflow-hidden"
      style={{ width: collapsed ? 56 : 220 }}
    >
      {/* Logo */}
      <div className={`flex items-center border-b border-border h-12 px-3 gap-2.5 shrink-0`}>
        <div className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 glow-blue" style={{ background: "linear-gradient(135deg, #5B8CFF 0%, #3A6FFF 100%)" }}>
          <span className="text-white text-xs font-bold">A</span>
        </div>
        {!collapsed && (
          <div className="min-w-0">
            <span className="text-[13px] font-semibold text-text-1 tracking-wide">Aureon</span>
            <span className="text-[13px] font-light text-blue ml-1">AI</span>
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto p-2 flex flex-col gap-0.5">
        {navItems.map((item) => (
          <NavLink
            key={item.id}
            item={item}
            isActive={active === item.id}
            collapsed={collapsed}
            onClick={() => onNavigate(item.id)}
          />
        ))}
      </nav>

      {/* Bottom */}
      <div className="border-t border-border p-2 flex flex-col gap-0.5">
        {/* System status */}
        {!collapsed ? (
          <div className="px-3 py-2 flex items-center gap-2">
            <span className="pulse-dot text-[10px] text-text-3 font-medium">Systems Online</span>
          </div>
        ) : (
          <div className="flex justify-center py-2">
            <span className="w-2 h-2 rounded-full bg-bull animate-pulse" />
          </div>
        )}

        {/* User */}
        <div className={`flex items-center gap-2.5 px-2 py-2 rounded-lg hover:bg-bg-elevated transition-all cursor-pointer group`}>
          <div className="w-7 h-7 rounded-full shrink-0 flex items-center justify-center text-[11px] font-semibold text-white"
            style={{ background: "linear-gradient(135deg, #5B8CFF, #8B5CF6)" }}>
            JD
          </div>
          {!collapsed && (
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-medium text-text-1 truncate">James Dawson</div>
              <div className="text-[10px] text-text-3 truncate">Pro · Quant Tier</div>
            </div>
          )}
        </div>

        {/* Collapse toggle */}
        <button
          onClick={onToggle}
          className="w-full flex items-center justify-center py-1.5 text-text-3 hover:text-text-2 transition-colors cursor-pointer text-sm"
        >
          {collapsed ? "→" : "←"}
        </button>
      </div>
    </aside>
  );
}
