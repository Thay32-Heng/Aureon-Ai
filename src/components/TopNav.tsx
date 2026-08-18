import { useState } from "react";

const sessions = [
  { label: "NYC", status: "open", color: "#16C784" },
  { label: "LON", status: "open", color: "#16C784" },
  { label: "TOK", status: "closed", color: "#657286" },
  { label: "SYD", status: "closed", color: "#657286" },
];

export default function TopNav({ pageTitle }: { pageTitle: string }) {
  const [search, setSearch] = useState("");
  const now = new Date();
  const timeStr = now.toUTCString().slice(17, 22) + " UTC";

  return (
    <header className="h-12 shrink-0 flex items-center gap-4 px-4 bg-bg-primary border-b border-border">
      {/* Page title */}
      <div className="flex items-center gap-2 min-w-[120px]">
        <span className="text-[13px] font-semibold text-text-1">{pageTitle}</span>
      </div>

      {/* Search */}
      <div className="flex-1 max-w-sm relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-text-3 text-xs">⌕</span>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search markets, signals, assets..."
          className="w-full bg-bg-elevated border border-border rounded-lg pl-8 pr-3 py-1.5 text-[12px] text-text-1 placeholder:text-text-3 focus:border-blue/50 focus:bg-bg-secondary transition-all"
        />
        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-text-3 font-mono">⌘K</span>
      </div>

      <div className="flex-1" />

      {/* Market sessions */}
      <div className="flex items-center gap-1">
        {sessions.map((s) => (
          <div key={s.label} className="flex items-center gap-1 px-2 py-1 rounded bg-bg-elevated border border-border">
            <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: s.color }} />
            <span className="text-[10px] font-mono font-medium text-text-2">{s.label}</span>
          </div>
        ))}
      </div>

      {/* Clock */}
      <div className="flex items-center gap-1.5 text-[11px] font-mono text-text-3 border border-border rounded px-2 py-1 bg-bg-elevated">
        <span>⏱</span>
        <span>{timeStr}</span>
      </div>

      {/* Model status */}
      <div className="flex items-center gap-1.5 px-2 py-1 rounded bg-bg-elevated border border-border">
        <span className="w-1.5 h-1.5 rounded-full bg-bull animate-pulse" />
        <span className="text-[10px] font-mono text-text-2">Models Active</span>
      </div>

      {/* Notifications */}
      <button className="relative w-8 h-8 flex items-center justify-center rounded-lg hover:bg-bg-elevated border border-transparent hover:border-border transition-all cursor-pointer text-text-2 hover:text-text-1">
        <span className="text-sm">◇</span>
        <span className="absolute top-1 right-1 w-2 h-2 bg-blue rounded-full border border-bg-primary" />
      </button>

      {/* Avatar */}
      <div className="w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-semibold text-white cursor-pointer"
        style={{ background: "linear-gradient(135deg, #5B8CFF, #8B5CF6)" }}>
        JD
      </div>
    </header>
  );
}
