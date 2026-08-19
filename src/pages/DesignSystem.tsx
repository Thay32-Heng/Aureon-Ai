/**
 * Aureon AI — Design System Showcase
 * Tab-driven: only one section renders at a time.
 */

import { useState } from "react";
import {
  Button, IconButton, Toggle, Input, SearchInput, Select,
  Badge, SignalBadge, ConfidenceBadge, RiskBadge, MarketRegimeBadge,
  PriceChange, ImpactDot, SentimentTag, AureonScore,
  Tabs, SegmentedControl, FilterBar, NavigationItem,
  Panel, PanelHeader, SectionHeader, Divider,
  StatCard, KPI, ProbabilityBar,
  MarketCard, PositionCard, AlertCard, WatchlistRow, ForecastCard,
  NewsCard, EconomicEventCard, AIInsightCard,
  ChartToolbar,
  AIChatMessage, AIPromptInput, AIChip,
  Modal, BottomSheet, ToastProvider, useToast, Tooltip,
  Spinner, EmptyState, Skeleton, SkeletonCard,
  DataTable,
} from "../components/ui";

function Row({ label, children }: { label?: string; children: React.ReactNode }) {
  return (
    <div className="mb-6">
      {label && <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">{label}</p>}
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  );
}

// ─── Individual sections ─────────────────────────────────────────────────────

function TokensSection() {
  return (
    <div>
      <SectionHeader title="Color Palette" sub="Semantic color system for backgrounds, text, and signal states" />
      <div className="grid grid-cols-4 gap-3 mb-6">
        {[
          { name:"bg-base", val:"#080B12" }, { name:"bg-primary", val:"#0D121B" },
          { name:"bg-secondary", val:"#111823" }, { name:"bg-elevated", val:"#151D29" },
          { name:"border", val:"#202A38" }, { name:"border-strong", val:"#2C3A4E" },
          { name:"text-1", val:"#F5F7FA" }, { name:"text-3", val:"#657286" },
        ].map((t) => (
          <div key={t.name} className="flex items-center gap-2.5 p-2.5 bg-bg-elevated border border-border rounded-lg">
            <div className="w-8 h-8 rounded-md shrink-0 border border-border" style={{ background: t.val }} />
            <div>
              <div className="text-[10px] font-mono text-text-2">{t.name}</div>
              <div className="text-[9px] font-mono text-text-3">{t.val}</div>
            </div>
          </div>
        ))}
      </div>
      <Row label="Signal Colors">
        {[["Blue","#5B8CFF"],["Bull","#16C784"],["Bear","#EA3943"],["Warn","#F5A524"],["Extreme","#FF4D00"],["Neutral","#8B98A9"]].map(([n,c]) => (
          <div key={n} className="flex flex-col items-center gap-1.5">
            <div className="w-10 h-10 rounded-lg border border-border" style={{ background: c }} />
            <div className="text-[9px] text-text-2 text-center">{n}</div>
          </div>
        ))}
      </Row>
      <Row label="Chart Palette">
        {["#5B8CFF","#A855F7","#16C784","#F5A524","#EA3943","#22D3EE","#FFD700","#76B900"].map((c,i) => (
          <div key={c} className="flex flex-col items-center gap-1.5">
            <div className="w-8 h-8 rounded-md border border-border" style={{ background: c }} />
            <div className="text-[8px] font-mono text-text-3">chart-{i+1}</div>
          </div>
        ))}
      </Row>
    </div>
  );
}

function TypographySection() {
  return (
    <div className="flex flex-col gap-4 bg-bg-elevated border border-border rounded-xl p-6">
      <div className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">Inter (UI) · JetBrains Mono (Data)</div>
      <div className="text-[32px] font-bold text-text-1 leading-tight">Display — 32px Bold</div>
      <div className="text-[24px] font-semibold text-text-1">Heading 1 — 24px Semibold</div>
      <div className="text-[18px] font-semibold text-text-1">Heading 2 — 18px Semibold</div>
      <div className="text-[14px] font-medium text-text-1">Body Large — 14px Medium</div>
      <div className="text-[12px] text-text-2">Body Default — 12px Regular, secondary color for content text</div>
      <div className="text-[10px] text-text-3">Caption — 10px Regular, muted helper text</div>
      <div className="text-[9px] uppercase tracking-widest font-semibold text-text-3">LABEL — 9px Semibold Uppercase Tracked</div>
      <Divider />
      <div className="text-[32px] font-mono font-bold text-text-1">$112,450.00</div>
      <div className="text-[20px] font-mono font-semibold text-bull">+$2,340.00 (+2.13%)</div>
      <div className="text-[14px] font-mono text-text-2">4H · BTC/USD · Probability: 79%</div>
    </div>
  );
}

function PrimitivesSection() {
  const [toggle1, setToggle1] = useState(true);
  const [toggle2, setToggle2] = useState(false);
  const [inputVal, setInputVal] = useState("");
  const [search, setSearch] = useState("");
  const [selectVal, setSelectVal] = useState("BTC/USD");
  return (
    <div>
      <Row label="Button Variants">
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="success">Success</Button>
        <Button variant="danger">Danger</Button>
        <Button variant="primary" loading>Loading</Button>
        <Button variant="primary" disabled>Disabled</Button>
      </Row>
      <Row label="Button Sizes">
        <Button variant="primary" size="xs">XSmall</Button>
        <Button variant="primary" size="sm">Small</Button>
        <Button variant="primary" size="md">Medium</Button>
        <Button variant="primary" size="lg">Large</Button>
      </Row>
      <Row label="Icon Button">
        <IconButton icon="⊕" label="Add" variant="primary" />
        <IconButton icon="✕" label="Close" variant="danger" />
        <IconButton icon="⋯" label="More" variant="ghost" />
        <IconButton icon="↺" label="Refresh" variant="outline" />
      </Row>
      <Row label="Toggle">
        <Toggle on={toggle1} onChange={setToggle1} label="Enabled" />
        <Toggle on={toggle2} onChange={setToggle2} label="Disabled" />
        <Toggle on={true} onChange={() => {}} label="Small" size="sm" />
      </Row>
      <div className="grid grid-cols-2 gap-4">
        <Input label="Symbol" placeholder="e.g. BTC/USD" value={inputVal} onChange={setInputVal} hint="Enter a market symbol" />
        <Input label="With Error" placeholder="0.00" value="" onChange={() => {}} error="Invalid price value" />
        <SearchInput value={search} onChange={setSearch} placeholder="Search assets…" />
        <Select label="Asset" value={selectVal} onChange={setSelectVal} options={["BTC/USD","ETH/USD","XAU/USD","EUR/USD"]} />
      </div>
    </div>
  );
}

function BadgesSection() {
  return (
    <div>
      <Row label="Signal Badges">
        <SignalBadge variant="strong-long" />
        <SignalBadge variant="long" />
        <SignalBadge variant="weak-long" />
        <SignalBadge variant="neutral" />
        <SignalBadge variant="weak-short" />
        <SignalBadge variant="short" />
        <SignalBadge variant="strong-short" />
        <SignalBadge variant="none" />
      </Row>
      <Row label="Icon-only · Large">
        {(["strong-long","long","neutral","short","strong-short"] as const).map((v) => (
          <SignalBadge key={v} variant={v} size="lg" showLabel={false} />
        ))}
      </Row>
      <Row label="Confidence">
        <ConfidenceBadge value={92} /><ConfidenceBadge value={73} /><ConfidenceBadge value={45} />
        <ConfidenceBadge value={92} size="md" /><ConfidenceBadge value={45} size="md" />
      </Row>
      <Row label="Risk">
        <RiskBadge risk="low" /><RiskBadge risk="medium" /><RiskBadge risk="high" /><RiskBadge risk="extreme" />
        <RiskBadge risk="low" size="md" /><RiskBadge risk="extreme" size="md" />
      </Row>
      <Row label="Regime · Impact · Sentiment">
        <MarketRegimeBadge regime="Bullish Trend" />
        <MarketRegimeBadge regime="Bearish Reversal" />
        <MarketRegimeBadge regime="Ranging" />
        <ImpactDot impact="high" /><ImpactDot impact="medium" /><ImpactDot impact="low" />
        <SentimentTag sentiment="bullish" /><SentimentTag sentiment="bearish" /><SentimentTag sentiment="neutral" />
      </Row>
      <Row label="Price Change · Score">
        <PriceChange pct={1.82} value={2340} size="xs" />
        <PriceChange pct={-0.31} size="sm" />
        <PriceChange pct={5.82} value={49.20} size="md" />
        <PriceChange pct={-2.14} size="lg" />
        <AureonScore score={82} /><AureonScore score={64} /><AureonScore score={41} />
        <Badge color="#A855F7">Custom</Badge>
        <Badge color="#22D3EE" dot>Dot Badge</Badge>
      </Row>
    </div>
  );
}

function NavigationSection() {
  const [tab, setTab] = useState("signals");
  const [seg, setSeg] = useState("1D");
  const [filter, setFilter] = useState("all");
  return (
    <div>
      <Row label="Tabs — Underline">
        <Tabs tabs={[{id:"signals",label:"Signals",count:12},{id:"news",label:"News",count:4},{id:"calendar",label:"Calendar"}]} active={tab} onChange={setTab} />
      </Row>
      <Row label="Tabs — Pill">
        <Tabs tabs={["Overview","Risk","Stress Test"]} active="Overview" onChange={() => {}} variant="pill" />
      </Row>
      <Row label="Segmented">
        <SegmentedControl options={["1H","4H","1D","1W"]} value={seg} onChange={setSeg} />
      </Row>
      <Row label="Filter Bar">
        <FilterBar filters={[{id:"all",label:"All"},{id:"crypto",label:"Crypto"},{id:"forex",label:"Forex"},{id:"stocks",label:"Stocks"}]} active={filter} onChange={(v) => setFilter(v as string)} />
      </Row>
      <div className="mb-4">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Navigation Items</p>
        <div className="flex gap-3">
          <div className="flex flex-col gap-1 w-44 p-2 bg-bg-elevated border border-border rounded-xl">
            <NavigationItem icon="◈" label="Dashboard" active />
            <NavigationItem icon="◆" label="AI Signals" badge={12} />
            <NavigationItem icon="✦" label="AI Analyst" />
          </div>
          <div className="flex flex-col gap-1 w-12 p-2 bg-bg-elevated border border-border rounded-xl">
            <NavigationItem icon="◈" label="Dashboard" active collapsed />
            <NavigationItem icon="◆" label="Signals" badge={5} collapsed />
          </div>
        </div>
      </div>
    </div>
  );
}

function LayoutSection() {
  return (
    <div>
      <div className="grid grid-cols-2 gap-4 mb-6">
        <Panel>
          <SectionHeader title="Panel Default" sub="Standard padded container" />
          <p className="text-[11px] text-text-2">Panel content with default 20px padding.</p>
        </Panel>
        <Panel padding={false}>
          <PanelHeader actions={<Button variant="ghost" size="xs">Action</Button>}>
            <div className="text-[12px] font-semibold text-text-1">Panel — No Padding</div>
          </PanelHeader>
          <div className="p-4">
            <p className="text-[11px] text-text-2">Uses PanelHeader + custom inner padding.</p>
          </div>
        </Panel>
      </div>
      <Row label="Dividers">
        <div className="flex-1 flex flex-col gap-4">
          <Divider />
          <Divider label="or continue with" />
          <div className="flex items-center gap-4" style={{ height: 32 }}>
            <span className="text-[11px] text-text-2">Left</span>
            <Divider vertical />
            <span className="text-[11px] text-text-2">Right</span>
          </div>
        </div>
      </Row>
    </div>
  );
}

function DataSection() {
  return (
    <div>
      <Row label="Stat Cards">
        <StatCard label="Total P/L" value="$7,416" sub="+6.28% today" trend="up" />
        <StatCard label="Win Rate" value="73.2%" sub="−2.1% vs last month" trend="down" />
        <StatCard label="Sharpe" value="2.41" />
      </Row>
      <Row label="KPI">
        <KPI label="Portfolio Value" value="$125,480" change={1.9} sub="today" size="lg" />
        <KPI label="Total Return" value="+25.48%" size="md" />
        <KPI label="Alpha" value="+4.2%" size="sm" />
      </Row>
      <div className="mb-4">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Probability Bars</p>
        <div className="flex flex-col gap-3 max-w-xs">
          <ProbabilityBar value={79} direction="LONG" label="Long Probability" />
          <ProbabilityBar value={65} direction="SHORT" label="Short Probability" />
          <ProbabilityBar value={84} direction="NEUTRAL" label="Model Confidence" />
        </div>
      </div>
    </div>
  );
}

function CardsSection() {
  return (
    <div>
      <Row label="Market Cards">
        <MarketCard symbol="BTC/USD" name="Bitcoin" price="$112,450" pct={1.82} signal="LONG" score={82} />
        <MarketCard symbol="ETH/USD" name="Ethereum" price="$4,120" pct={2.14} signal="LONG" score={74} />
        <MarketCard symbol="EUR/USD" name="Euro/USD" price="1.0712" pct={-0.12} signal="SHORT" score={68} />
      </Row>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Position Card</p>
        <div className="max-w-sm">
          <PositionCard asset="BTC/USD" side="LONG" qty="0.50 BTC" entry="$104,200" current="$112,450"
            pl="+$4,125" plPct={7.9} weight={44.8} risk="medium" />
        </div>
      </div>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Alert Cards</p>
        <div className="flex flex-col gap-2 max-w-xl">
          <AlertCard name="BTC Price Alert" category="price" asset="BTC/USD" condition="> $115,000" status="active" lastTriggered={null} />
          <AlertCard name="EUR/USD Signal" category="signal" asset="EUR/USD" condition="SHORT Signal" status="triggered" lastTriggered="12m ago" />
        </div>
      </div>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Watchlist Rows</p>
        <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden max-w-xl">
          <WatchlistRow symbol="BTC/USD" name="Bitcoin" price="$112,450" pct={1.82} signal="LONG" prob={79} score={82} />
          <WatchlistRow symbol="ETH/USD" name="Ethereum" price="$4,120" pct={2.14} signal="LONG" prob={71} score={74} />
        </div>
      </div>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Forecast Card</p>
        <div className="max-w-sm">
          <ForecastCard asset="BTC/USD" direction="LONG" probability={79} confidence={84}
            target="$118,000" stop="$108,500" timeframe="4H" model="Aureon LSTM v3.2" regime="Bullish Trend" />
        </div>
      </div>
    </div>
  );
}

function ContentCardsSection() {
  return (
    <div>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">News Card</p>
        <div className="max-w-xl">
          <NewsCard source="Reuters" age="12m ago" sentiment="bullish" impact="high"
            headline="Bitcoin surges past $112K as institutional inflows accelerate ahead of ETF rebalancing."
            summary="Institutional demand is picking up sharply as ETF managers rebalance quarterly allocations." />
        </div>
      </div>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Economic Event Cards</p>
        <div className="bg-bg-elevated border border-border rounded-xl overflow-hidden max-w-xl">
          <EconomicEventCard time="14:30" name="US CPI YoY" country="United States" impact="high" forecast="+3.2%" previous="+3.0%" />
          <EconomicEventCard time="16:00" name="Fed Powell Speech" country="United States" impact="high" />
        </div>
      </div>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">AI Insight Card</p>
        <div className="max-w-xl">
          <AIInsightCard title="Portfolio Risk Assessment" confidence={84} model="Aureon LSTM v3.2"
            timestamp="Updated 4m ago"
            content="Estimated portfolio volatility is 18.4% annualized. BTC concentration (44.8%) represents the primary scenario risk ahead of the CPI print. Probability of a >5% drawdown: ~23%."
            actions={<><Button variant="ghost" size="xs">Report</Button><Button variant="outline" size="xs">Stress Test</Button></>}
          />
        </div>
      </div>
    </div>
  );
}

function ChartSection() {
  const [period, setPeriod] = useState("1D");
  const [type, setType] = useState("Line");
  return (
    <div>
      <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Chart Toolbar</p>
      <div className="p-4 bg-bg-elevated border border-border rounded-xl mb-6">
        <ChartToolbar
          periods={["1D","1W","1M","3M","1Y"] as const}
          activePeriod={period as "1D"}
          onPeriod={setPeriod}
          types={["Line","Candle","Bar"]}
          activeType={type}
          onType={setType}
        />
      </div>
      <div className="p-4 bg-bg-elevated border border-border rounded-xl flex items-center justify-center" style={{ height: 120 }}>
        <p className="text-[11px] text-text-3">Chart renders here — use fixed pixel height on ResponsiveContainer</p>
      </div>
    </div>
  );
}

function AISection() {
  const [chatInput, setChatInput] = useState("");
  return (
    <div>
      <div className="mb-5">
        <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold mb-3">Chat Messages</p>
        <div className="flex flex-col gap-3 max-w-lg">
          <AIChatMessage role="user" content="What is the probability of BTC reaching $120,000 by end of month?" timestamp="12:41 PM" />
          <AIChatMessage role="ai" content="Based on current momentum, the estimated probability is 34% in the base scenario. The bull scenario (37% probability) targets $118,500. Key risk: CPI print at 14:30 UTC — modeled impact: −8–12%." timestamp="12:41 PM" />
        </div>
      </div>
      <Row label="AI Chips">
        <AIChip label="BTC price target?" onClick={() => {}} />
        <AIChip label="Risk analysis" onClick={() => {}} />
        <AIChip label="Macro outlook" onClick={() => {}} />
        <AIChip label="Portfolio stress test" onClick={() => {}} />
      </Row>
      <div className="max-w-lg border border-border rounded-xl overflow-hidden bg-bg-elevated">
        <p className="text-[9px] text-text-3 px-4 pt-3">AI Prompt Input</p>
        <AIPromptInput value={chatInput} onChange={setChatInput} onSend={() => setChatInput("")} />
      </div>
    </div>
  );
}

function FeedbackSection() {
  const toast = useToast();
  const [modal, setModal] = useState(false);
  const [sheet, setSheet] = useState(false);
  return (
    <div>
      <Row label="Spinner">
        <Spinner size="sm" /><Spinner size="md" /><Spinner size="lg" />
        <Spinner size="md" color="#16C784" /><Spinner size="md" color="#EA3943" />
      </Row>
      <Row label="Tooltip">
        <Tooltip content="Top tooltip" side="top"><Button variant="secondary" size="sm">Top</Button></Tooltip>
        <Tooltip content="Bottom tooltip" side="bottom"><Button variant="secondary" size="sm">Bottom</Button></Tooltip>
        <Tooltip content="Right tooltip" side="right"><Button variant="secondary" size="sm">Right</Button></Tooltip>
      </Row>
      <Row label="Overlays">
        <Button variant="primary" onClick={() => setModal(true)}>Open Modal</Button>
        <Button variant="secondary" onClick={() => setSheet(true)}>Bottom Sheet</Button>
        <Button variant="success" onClick={() => toast("Signal alert triggered!", "success")}>Toast Success</Button>
        <Button variant="danger" onClick={() => toast("Connection error", "error")}>Toast Error</Button>
        <Button variant="outline" onClick={() => toast("CPI data updated", "info")}>Toast Info</Button>
      </Row>

      <Modal open={modal} onClose={() => setModal(false)} title="Create Alert" size="md"
        footer={<div className="flex justify-end gap-2"><Button variant="ghost" size="sm" onClick={() => setModal(false)}>Cancel</Button><Button variant="primary" size="sm">Create</Button></div>}>
        <div className="p-5 flex flex-col gap-4">
          <Input label="Alert Name" placeholder="e.g. BTC Breakout" value="" onChange={() => {}} />
          <Select label="Asset" value="BTC/USD" onChange={() => {}} options={["BTC/USD","ETH/USD","XAU/USD"]} />
        </div>
      </Modal>

      <BottomSheet open={sheet} onClose={() => setSheet(false)} title="Quick Actions">
        <div className="p-4 flex flex-col gap-2">
          {["Set Alert","Add to Watchlist","Open Chart"].map((a) => (
            <button key={a} onClick={() => setSheet(false)}
              className="w-full px-4 py-3 rounded-xl border border-border text-[12px] font-medium text-text-2 hover:text-text-1 transition-colors text-left cursor-pointer">
              {a}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}

function TableSection() {
  return (
    <Panel padding={false}>
      <PanelHeader>
        <div className="text-[12px] font-semibold text-text-1">Signal Table — Sortable</div>
      </PanelHeader>
      <DataTable
        keyField="id"
        columns={[
          { key:"asset", header:"Asset", sortable:true, render:(r) => <span className="font-mono font-semibold text-text-1 text-[11px]">{r.asset as string}</span> },
          { key:"signal", header:"Signal", render:(r) => <SignalBadge variant={r.signal as "LONG"} size="sm" /> },
          { key:"prob", header:"Probability", sortable:true, render:(r) => <ProbabilityBar value={r.prob as number} direction={r.signal as "LONG"} /> },
          { key:"conf", header:"Confidence", sortable:true, render:(r) => <ConfidenceBadge value={r.conf as number} /> },
          { key:"risk", header:"Risk", render:(r) => <RiskBadge risk={r.risk as "low"} /> },
          { key:"tf", header:"TF", render:(r) => <span className="font-mono text-[10px] text-text-3">{r.tf as string}</span> },
        ]}
        rows={[
          { id:"1", asset:"BTC/USD", signal:"LONG",  prob:79, conf:84, risk:"medium", tf:"4H" },
          { id:"2", asset:"ETH/USD", signal:"LONG",  prob:71, conf:72, risk:"medium", tf:"1D" },
          { id:"3", asset:"XAU/USD", signal:"LONG",  prob:72, conf:71, risk:"low",    tf:"1D" },
          { id:"4", asset:"EUR/USD", signal:"SHORT", prob:65, conf:68, risk:"low",    tf:"4H" },
          { id:"5", asset:"NVDA",    signal:"LONG",  prob:81, conf:80, risk:"high",   tf:"1D" },
        ]}
      />
    </Panel>
  );
}

function UtilitySection() {
  return (
    <div>
      <Row label="Skeleton">
        <div className="flex flex-col gap-2 w-48">
          <Skeleton height={16} width="60%" />
          <Skeleton height={10} width="40%" />
          <Skeleton height={10} width="80%" />
        </div>
      </Row>
      <div className="grid grid-cols-3 gap-3 mb-6">
        <SkeletonCard rows={3} />
        <SkeletonCard rows={2} />
        <SkeletonCard rows={4} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <Panel>
          <EmptyState icon="◇" title="No Signals Found" description="Adjust your filters or timeframe to see active AI signals." action={<Button variant="outline" size="sm">Reset Filters</Button>} />
        </Panel>
        <Panel>
          <EmptyState icon="☆" title="Watchlist Empty" description="Add assets to track prices, signals, and alerts in one place." action={<Button variant="primary" size="sm">Add Assets</Button>} />
        </Panel>
      </div>
    </div>
  );
}

// ─── Nav config ───────────────────────────────────────────────────────────────

const SECTIONS = [
  { id:"tokens",    label:"Tokens",     icon:"◈" },
  { id:"type",      label:"Typography", icon:"A" },
  { id:"prim",      label:"Primitives", icon:"□" },
  { id:"badges",    label:"Badges",     icon:"◉" },
  { id:"nav",       label:"Navigation", icon:"≡" },
  { id:"layout",    label:"Layout",     icon:"⊞" },
  { id:"data",      label:"Data",       icon:"▤" },
  { id:"cards",     label:"Cards",      icon:"⬡" },
  { id:"content",   label:"Content",    icon:"≣" },
  { id:"chart",     label:"Charts",     icon:"▲" },
  { id:"ai",        label:"AI",         icon:"✦" },
  { id:"feedback",  label:"Feedback",   icon:"◇" },
  { id:"table",     label:"Table",      icon:"⊟" },
  { id:"utility",   label:"Utility",    icon:"⊙" },
];

function SectionContent({ id }: { id: string }) {
  switch (id) {
    case "tokens":   return <TokensSection />;
    case "type":     return <TypographySection />;
    case "prim":     return <PrimitivesSection />;
    case "badges":   return <BadgesSection />;
    case "nav":      return <NavigationSection />;
    case "layout":   return <LayoutSection />;
    case "data":     return <DataSection />;
    case "cards":    return <CardsSection />;
    case "content":  return <ContentCardsSection />;
    case "chart":    return <ChartSection />;
    case "ai":       return <AISection />;
    case "feedback": return <FeedbackSection />;
    case "table":    return <TableSection />;
    case "utility":  return <UtilitySection />;
    default:         return null;
  }
}

function InnerShowcase() {
  const [active, setActive] = useState("tokens");
  const sec = SECTIONS.find((s) => s.id === active)!;

  return (
    <div className="flex h-full overflow-hidden">
      {/* Left nav */}
      <div className="w-48 shrink-0 border-r border-border flex flex-col overflow-y-auto no-scrollbar py-4 px-2 gap-0.5">
        <div className="px-2 mb-3">
          <p className="text-[9px] uppercase tracking-widest text-text-3 font-semibold">Design System</p>
          <p className="text-[10px] text-text-2 mt-0.5">v1.0 · Aureon AI</p>
        </div>
        {SECTIONS.map((s) => (
          <button key={s.id} onClick={() => setActive(s.id)}
            className="flex items-center gap-2 px-2 py-1.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer text-left"
            style={active === s.id ? { color:"#7BA3FF", background:"rgba(91,140,255,0.08)" } : { color:"#657286" }}>
            <span className="text-[10px] shrink-0">{s.icon}</span>{s.label}
          </button>
        ))}
      </div>

      {/* Content — only the active section renders */}
      <div className="flex-1 overflow-y-auto p-8">
        <h2 className="text-[20px] font-semibold text-text-1 mb-1">{sec.label}</h2>
        <p className="text-[10px] text-text-3 mb-6 uppercase tracking-widest font-semibold">Aureon AI Design System · {sec.id}</p>
        <SectionContent id={active} />
      </div>
    </div>
  );
}

export default function DesignSystem() {
  return (
    <ToastProvider>
      <InnerShowcase />
    </ToastProvider>
  );
}
