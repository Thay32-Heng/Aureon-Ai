import { useState } from "react";
import { useIsMobile } from "./hooks/useIsMobile";
import MobileApp from "./MobileApp";
import Sidebar from "./components/Sidebar";
import TopNav from "./components/TopNav";
import MarketTicker from "./components/MarketTicker";
import Dashboard from "./pages/Dashboard";
import MarketDetail from "./pages/MarketDetail";
import Signals from "./pages/Signals";
import AIAnalyst from "./pages/AIAnalyst";
import EconomicCalendar from "./pages/EconomicCalendar";
import MarketNews from "./pages/MarketNews";
import Backtesting from "./pages/Backtesting";
import ModelPerformance from "./pages/ModelPerformance";
import AIModels from "./pages/AIModels";
import WatchlistPage from "./pages/Watchlist";
import Portfolio from "./pages/Portfolio";
import Alerts from "./pages/Alerts";
import Settings from "./pages/Settings";
import DesignSystem from "./pages/DesignSystem";
import Landing from "./pages/Landing";
import StubPage from "./pages/StubPage";

const pageMeta: Record<string, { title: string; description: string; icon: string }> = {
  markets: { title: "Markets", description: "Multi-asset market screener with real-time data, heatmaps, and AI rankings across all asset classes.", icon: "◈" },
  signals: { title: "AI Signals", description: "Live AI-generated trading signals with probability scores, risk metrics, and model consensus.", icon: "◆" },
  "ai-analyst": { title: "AI Analyst", description: "Interactive AI-powered market analyst. Ask questions, get scenario analysis, and explore forecasts.", icon: "✦" },
  news: { title: "News", description: "Real-time financial news with AI sentiment analysis, impact scoring, and market correlations.", icon: "≡" },
  calendar: { title: "Economic Calendar", description: "High-impact economic events, earnings calendars, and central bank schedules with AI impact forecasts.", icon: "◻" },
  watchlist: { title: "Watchlist", description: "Personalized market watchlists with custom alerts, AI scoring, and portfolio tracking.", icon: "☆" },
  backtesting: { title: "Backtesting", description: "Test AI signal strategies against historical data across multiple markets and timeframes.", icon: "↺" },
  performance: { title: "Performance", description: "Track signal accuracy, model performance, and portfolio attribution over time.", icon: "▲" },
  portfolio: { title: "Portfolio", description: "Portfolio management, position tracking, P&L analysis, and risk-adjusted returns.", icon: "⬡" },
  alerts: { title: "Alerts", description: "Custom price alerts, signal notifications, and economic event reminders.", icon: "◇" },
  models: { title: "AI Models", description: "Explore and configure Aureon AI forecasting models, view architecture details and performance metrics.", icon: "⬡" },
  settings: { title: "Settings", description: "Account settings, API keys, notification preferences, and platform customization.", icon: "⊙" },
  "design-system": { title: "Design System", description: "Component library, design tokens, and visual guidelines for Aureon AI.", icon: "◈" },
};

export default function App() {
  const isMobile = useIsMobile();
  const [activePage, setActivePage] = useState("landing");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  if (isMobile) return <MobileApp />;

  // Landing page renders full-screen — no dashboard shell
  if (activePage === "landing") {
    return (
      <div style={{ height: "100%", overflowY: "auto" }}>
        <Landing onEnterApp={() => setActivePage("dashboard")} />
      </div>
    );
  }

  const pageTitle = activePage === "dashboard" ? "Dashboard" : (pageMeta[activePage]?.title ?? activePage);

  return (
    <div className="flex h-full overflow-hidden bg-bg-base">
      <Sidebar
        active={activePage}
        onNavigate={setActivePage}
        collapsed={sidebarCollapsed}
        onToggle={() => setSidebarCollapsed((c) => !c)}
      />
      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <TopNav pageTitle={pageTitle} />
        <MarketTicker />
        {activePage === "dashboard" ? (
          <Dashboard />
        ) : activePage === "markets" ? (
          <MarketDetail />
        ) : activePage === "signals" ? (
          <Signals />
        ) : activePage === "ai-analyst" ? (
          <AIAnalyst />
        ) : activePage === "calendar" ? (
          <EconomicCalendar />
        ) : activePage === "news" ? (
          <MarketNews />
        ) : activePage === "backtesting" ? (
          <Backtesting />
        ) : activePage === "performance" ? (
          <ModelPerformance />
        ) : activePage === "models" ? (
          <AIModels />
        ) : activePage === "watchlist" ? (
          <WatchlistPage />
        ) : activePage === "portfolio" ? (
          <Portfolio />
        ) : activePage === "alerts" ? (
          <Alerts />
        ) : activePage === "settings" ? (
          <Settings />
        ) : activePage === "design-system" ? (
          <DesignSystem />
        ) : (
          <StubPage
            title={pageMeta[activePage]?.title ?? activePage}
            description={pageMeta[activePage]?.description ?? ""}
            icon={pageMeta[activePage]?.icon ?? "⬡"}
          />
        )}
      </div>
    </div>
  );
}
